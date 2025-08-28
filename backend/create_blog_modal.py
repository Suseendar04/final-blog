from pydantic import BaseModel
from typing import Optional

class BlogCreate(BaseModel):
    title: str
    content: str

class BlogOut(BaseModel):
    id: str
    title: str
    content: str
    image_url: Optional[str] = None
    created_at: str
    is_deleted: bool
