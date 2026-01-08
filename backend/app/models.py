from typing import Optional
from sqlmodel import Field, SQLModel
from datetime import datetime

# === 基础模型 (包含共有字段) ===
class BaseTable(SQLModel):
    id: Optional[int] = Field(default=None, primary_key=True)
    created_at: datetime = Field(default_factory=datetime.utcnow)
    updated_at: datetime = Field(default_factory=datetime.utcnow)

# === 1. 用户表 ===
class User(BaseTable, table=True):
    email: str = Field(unique=True, index=True)
    hashed_password: str # 存加密后的密码，绝不存明文
    is_active: bool = Field(default=True)

# === 2. 文件夹表 ===
class Folder(BaseTable, table=True):
    title: str
    parent_id: Optional[int] = Field(default=None, foreign_key="folder.id") # 支持无限层级
    owner_id: int = Field(foreign_key="user.id")

# === 3. 文档表 ===
class Document(BaseTable, table=True):
    title: str
    content: str = Field(default="") # 存 HTML 或 Markdown 源码
    folder_id: Optional[int] = Field(default=None, foreign_key="folder.id")
    owner_id: int = Field(foreign_key="user.id")
    is_deleted: bool = Field(default=False) # 软删除标记