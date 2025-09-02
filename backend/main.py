from fastapi import FastAPI, HTTPException, Depends, Form, File, UploadFile, Request
from fastapi.middleware.cors import CORSMiddleware
from fastapi.security import OAuth2PasswordBearer
from fastapi.responses import JSONResponse
from fastapi.staticfiles import StaticFiles
from create_blog_modal import BlogCreate, BlogOut
from user_models import UserCreate, UserLogin
from auth_utils import hash_password, verify_password, create_access_token, decode_token
from db_function import get_connection
from rag_utils import (
    search_relevant_blogs, 
    get_blog_content_from_db, 
    generate_chatbot_response, 
    upsert_blog_to_pinecone,
    sync_all_blogs_to_pinecone,
    create_pinecone_index
)
from uuid import uuid4
from datetime import datetime
import uvicorn
import os

app = FastAPI()

app.mount("/static", StaticFiles(directory="static"), name="static")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173"],
    allow_credentials=True,
    allow_methods=["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
    allow_headers=["Content-Type", "Authorization"],
)

oauth2_scheme = OAuth2PasswordBearer(tokenUrl="login")

def get_current_user(token: str = Depends(oauth2_scheme)):
    payload = decode_token(token)
    username = payload.get("sub")
    if username is None:
        raise HTTPException(status_code=401, detail="Invalid token")
    return username

@app.post("/signup")
def signup(user: UserCreate):
    conn = get_connection()
    cur = conn.cursor()
    cur.execute("SELECT * FROM users WHERE username = %s;", (user.username,))
    if cur.fetchone():
        raise HTTPException(status_code=400, detail="Username already exists")

    hashed = hash_password(user.password)
    cur.execute("""
        INSERT INTO users (id, username, password_hash)
        VALUES (%s, %s, %s);
    """, (str(uuid4()), user.username, hashed))
    conn.commit()
    cur.close()
    conn.close()
    return {"message": "User created"}

@app.post("/login")
def login(user: UserLogin):
    conn = get_connection()
    cur = conn.cursor()
    cur.execute("SELECT id, password_hash FROM users WHERE username = %s;", (user.username,))
    row = cur.fetchone()
    cur.close()
    conn.close()

    if not row or not verify_password(user.password, row[1]):
        raise HTTPException(status_code=401, detail="Invalid credentials")

    token = create_access_token({"sub": user.username})
    return {"access_token": token, "token_type": "bearer"}

@app.post("/logout")
def logout(username: str = Depends(get_current_user)):
    """Logout endpoint - token invalidation happens on frontend"""
    return {"message": "Successfully logged out"}

@app.post("/blogs", response_model=BlogOut)
def create_blog(
    title: str = Form(...),
    content: str = Form(...),
    image: UploadFile = File(None),
    username: str = Depends(get_current_user)
):
    print(f"User {username} is creating a blog")
    image_url = None

    if image:
        os.makedirs("static/images", exist_ok=True)

        image_filename = f"{uuid4()}_{image.filename}"
        image_path = f"static/images/{image_filename}"

        with open(image_path, "wb") as f:
            f.write(image.file.read())

        image_url = f"/static/images/{image_filename}"

    blog_id = str(uuid4())
    conn = get_connection()
    cur = conn.cursor()
    cur.execute("""
        INSERT INTO blogs (id, title, content, image_url, created_at)
        VALUES (%s, %s, %s, %s, %s)
        RETURNING id, title, content, image_url, created_at, is_deleted;
    """, (blog_id, title, content, image_url, datetime.utcnow()))
    result = cur.fetchone()
    conn.commit()
    cur.close()
    conn.close()
    
    # Auto-sync to Pinecone
    try:
        upsert_blog_to_pinecone(blog_id, title, content)
        print(f"Blog {blog_id} synced to Pinecone")
    except Exception as e:
        print(f"Failed to sync blog to Pinecone: {e}")
    
    return {
        "id": result[0],
        "title": result[1],
        "content": result[2],
        "image_url": result[3],
        "created_at": result[4].isoformat(),
        "is_deleted": result[5]
    }

@app.get("/blogs", response_model=list[BlogOut])
def get_blogs(page: int = 1, limit: int = 5):
    offset = (page - 1) * limit
    conn = get_connection()
    cur = conn.cursor()
    cur.execute("""
        SELECT id, title, content, image_url, created_at, is_deleted
        FROM blogs
        WHERE is_deleted = FALSE
        ORDER BY created_at DESC
        LIMIT %s OFFSET %s;
    """, (limit, offset))
    rows = cur.fetchall()
    cur.close()
    conn.close()
    return [
        {
            "id": row[0],
            "title": row[1],
            "content": row[2],
            "image_url": row[3],
            "created_at": row[4].isoformat(),
            "is_deleted": row[5]
        }
        for row in rows
    ]

@app.get("/blogs/{blog_id}", response_model=BlogOut)
def get_blog(blog_id: str):
    conn = get_connection()
    cur = conn.cursor()
    cur.execute("""
        SELECT id, title, content, image_url, created_at, is_deleted
        FROM blogs
        WHERE id = %s;
    """, (blog_id,))
    row = cur.fetchone()
    cur.close()
    conn.close()
    if not row:
        raise HTTPException(status_code=404, detail="Blog not found")
    return {
        "id": row[0],
        "title": row[1],
        "content": row[2],
        "image_url": row[3],
        "created_at": row[4].isoformat(),
        "is_deleted": row[5]
    }

@app.put("/blogs/{blog_id}", response_model=BlogOut)
def update_blog(blog_id: str, blog: BlogCreate):
    conn = get_connection()
    cur = conn.cursor()
    cur.execute("""
        UPDATE blogs
        SET title = %s, content = %s
        WHERE id = %s
        RETURNING id, title, content, image_url, created_at, is_deleted;
    """, (blog.title, blog.content, blog_id))
    result = cur.fetchone()
    conn.commit()
    cur.close()
    conn.close()
    if not result:
        raise HTTPException(status_code=404, detail="Blog not found")
    return {
        "id": result[0],
        "title": result[1],
        "content": result[2],
        "image_url": result[3],
        "created_at": result[4].isoformat(),
        "is_deleted": result[5]
    }

@app.patch("/blogs/{blog_id}/delete", response_model=BlogOut)
def soft_delete_blog(blog_id: str):
    conn = get_connection()
    cur = conn.cursor()
    cur.execute("""
        UPDATE blogs
        SET is_deleted = TRUE
        WHERE id = %s
        RETURNING id, title, content, image_url, created_at, is_deleted;
    """, (blog_id,))
    result = cur.fetchone()
    conn.commit()
    cur.close()
    conn.close()
    if not result:
        raise HTTPException(status_code=404, detail="Blog not found")
    return {
        "id": result[0],
        "title": result[1],
        "content": result[2],
        "image_url": result[3],
        "created_at": result[4].isoformat(),
        "is_deleted": result[5]
    }

@app.patch("/blogs/{blog_id}/restore", response_model=BlogOut)
def restore_blog(blog_id: str):
    conn = get_connection()
    cur = conn.cursor()
    cur.execute("""
        UPDATE blogs
        SET is_deleted = FALSE
        WHERE id = %s
        RETURNING id, title, content, image_url, created_at, is_deleted;
    """, (blog_id,))
    result = cur.fetchone()
    conn.commit()
    cur.close()
    conn.close()
    if not result:
        raise HTTPException(status_code=404, detail="Blog not found")
    return {
        "id": result[0],
        "title": result[1],
        "content": result[2],
        "image_url": result[3],
        "created_at": result[4].isoformat(),
        "is_deleted": result[5]
    }

# Chatbot endpoints
@app.post("/chatbot/query")
async def chatbot_query(request: Request):
    """Handle chatbot queries using RAG"""
    try:
        print("[DEBUG] Chatbot endpoint called")
        data = await request.json()
        query = data.get("query", "").strip()
        print(f"[DEBUG] Query received: {query}")
        
        if not query:
            raise HTTPException(status_code=400, detail="Query cannot be empty")
        
        
        # Search for relevant blogs
        print("[DEBUG] Searching for relevant blogs...")
        relevant_blogs = search_relevant_blogs(query, top_k=3)
        print(f"[DEBUG] Found {len(relevant_blogs) if relevant_blogs else 0} relevant blogs")
        
        if relevant_blogs:
            # Extract blog content from search results
            context_blogs = []
            for match in relevant_blogs:
                # Use the metadata content directly (now includes full content)
                context_blogs.append({
                    'title': match['metadata']['title'],
                    'content': match['metadata']['content'],
                    'id': match['id']
                })
            
            print("[DEBUG] Generating response with context...")
            # Generate response
            response = generate_chatbot_response(query, context_blogs)
        else:
            print("[DEBUG] Generating response without context...")
            # If no relevant blogs found, still try to generate a helpful response
            response = generate_chatbot_response(query, [])
        
        print(f"[DEBUG] Final response: {response[:100]}...")
        return {"response": response}
    
    except Exception as e:
        print(f"[ERROR] Chatbot query error: {e}")
        import traceback
        traceback.print_exc()
        return {"response": "I'm sorry, I couldn't process your request at the moment. Please try again."}

@app.post("/chatbot/sync")
async def sync_blogs():
    """Sync all blogs to Pinecone (run this once to initialize)"""
    try:
        success = sync_all_blogs_to_pinecone()
        if success:
            return {"message": "Successfully synced blogs to Pinecone"}
        else:
            raise HTTPException(status_code=500, detail="Failed to sync blogs")
    except Exception as e:
        print(f"Sync error: {e}")
        raise HTTPException(status_code=500, detail="Failed to sync blogs")

@app.get("/chatbot/health")
async def chatbot_health():
    """Check if chatbot services are working"""
    try:
        # Try to create/access index
        create_pinecone_index()
        return {"status": "healthy", "message": "Chatbot services are operational"}
    except Exception as e:
        return {"status": "unhealthy", "message": f"Error: {str(e)}"}

if __name__ == "__main__":
    uvicorn.run("main:app", port=8000, reload=True)
