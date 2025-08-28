from db_function import get_connection

def create_table():
    conn = get_connection()
    cur = conn.cursor()

    cur.execute("""
        CREATE TABLE IF NOT EXISTS blogs (
            id UUID PRIMARY KEY,
            title TEXT NOT NULL,
            content TEXT NOT NULL,
            created_at TIMESTAMP NOT NULL,
            is_deleted BOOLEAN DEFAULT FALSE
        );
    """)

    cur.execute("""
        SELECT column_name
        FROM information_schema.columns
        WHERE table_name = 'blogs' AND column_name = 'image_url';
    """)
    exists = cur.fetchone()

    if not exists:
        print("Adding image_url column to blogs table...")
        cur.execute("ALTER TABLE blogs ADD COLUMN image_url TEXT;")
        conn.commit()
    else:
        print("image_url column already exists.")

    cur.close()
    conn.close()

if __name__ == "__main__":
    create_table()
