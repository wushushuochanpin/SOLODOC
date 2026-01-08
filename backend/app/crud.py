from sqlmodel import Session, select
from app.models import Document, Folder
from typing import List, Dict, Any

# === 基础 CRUD 操作 ===
def create_document(session: Session, doc: Document):
    session.add(doc)
    session.commit()
    session.refresh(doc)
    return doc

def get_document(session: Session, doc_id: int):
    return session.get(Document, doc_id)

def update_document(session: Session, doc_id: int, data: dict):
    doc = session.get(Document, doc_id)
    if not doc:
        return None
    for key, value in data.items():
        setattr(doc, key, value)
    session.add(doc)
    session.commit()
    session.refresh(doc)
    return doc

def delete_document_logic(session: Session, doc_id: int):
    doc = session.get(Document, doc_id)
    if doc:
        doc.is_deleted = True
        session.add(doc)
        session.commit()
        return True
    return False

def create_folder(session: Session, folder: Folder):
    session.add(folder)
    session.commit()
    session.refresh(folder)
    return folder

def delete_folder_logic(session: Session, folder_id: int):
    folder = session.get(Folder, folder_id)
    if folder:
        # 简单处理：硬删除文件夹，实际项目应递归删除子内容或软删除
        session.delete(folder) 
        session.commit()
        return True
    return False

# === 核心：构建树形结构 ===
def build_tree(folders: List[Folder], docs: List[Document], parent_id: int | None = None) -> List[Dict[str, Any]]:
    tree = []
    
    # 1. 找当前层级的文件夹
    current_folders = [f for f in folders if f.parent_id == parent_id]
    for folder in current_folders:
        node = {
            "id": folder.id,
            "title": folder.title,
            "type": "folder",
            "parent_id": folder.parent_id,
            # 递归找子节点
            "children": build_tree(folders, docs, folder.id)
        }
        tree.append(node)
    
    # 2. 找当前层级的文件
    current_docs = [d for d in docs if d.folder_id == parent_id]
    for doc in current_docs:
        node = {
            "id": doc.id,
            "title": doc.title,
            "type": "file",
            "parent_id": doc.folder_id,
            "content": doc.content, # 列表页可能不需要 content，但为了方便先带着
            "children": [] # 文件没有子节点
        }
        tree.append(node)
        
    return tree

def get_full_tree(session: Session):
    # 查出所有未删除的文件夹
    folders = session.exec(select(Folder)).all()
    # 查出所有未删除的文档
    docs = session.exec(select(Document).where(Document.is_deleted == False)).all()
    
    # 从根节点 (parent_id=None) 开始构建
    return build_tree(folders, docs, None)

# 获取指定文件夹下的内容（用于右侧详情视图）
def get_folder_contents(session: Session, folder_id: int):
    # 查子文件夹
    sub_folders = session.exec(select(Folder).where(Folder.parent_id == folder_id)).all()
    # 查子文档
    sub_docs = session.exec(select(Document).where(Document.folder_id == folder_id, Document.is_deleted == False)).all()
    
    return {
        "id": folder_id,
        "folders": sub_folders,
        "documents": sub_docs
    }