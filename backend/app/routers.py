from fastapi import APIRouter, Depends, HTTPException, UploadFile, File, Request
from sqlmodel import Session
from app.database import get_session
from app.models import Document, Folder
from app import crud
import shutil
import uuid
import os

api_router = APIRouter()

# === 1. 获取全量文件树 (Sidebar用) ===
@api_router.get("/tree")
def get_file_tree(session: Session = Depends(get_session)):
    return crud.get_full_tree(session)

# === 2. 获取文件夹详情 (右侧视图用) ===
@api_router.get("/folders/{folder_id}")
def get_folder_detail(folder_id: int, session: Session = Depends(get_session)):
    return crud.get_folder_contents(session, folder_id)

# === 3. 文档 CRUD ===
@api_router.post("/documents/")
def create_doc(doc: Document, session: Session = Depends(get_session)):
    doc.owner_id = 1 
    return crud.create_document(session, doc)

@api_router.get("/documents/{doc_id}")
def read_doc(doc_id: int, session: Session = Depends(get_session)):
    doc = crud.get_document(session, doc_id)
    if not doc:
        raise HTTPException(status_code=404, detail="Document not found")
    return doc

@api_router.put("/documents/{doc_id}")
def update_doc(doc_id: int, doc_data: dict, session: Session = Depends(get_session)):
    updated_doc = crud.update_document(session, doc_id, doc_data)
    if not updated_doc:
        raise HTTPException(status_code=404, detail="Document not found")
    return updated_doc

@api_router.delete("/documents/{doc_id}")
def delete_document(doc_id: int, session: Session = Depends(get_session)):
    success = crud.delete_document_logic(session, doc_id)
    if not success:
        raise HTTPException(status_code=404, detail="Document not found")
    return {"ok": True}

# === 4. 文件夹 CRUD ===
@api_router.post("/folders/")
def create_folder(folder: Folder, session: Session = Depends(get_session)):
    folder.owner_id = 1
    return crud.create_folder(session, folder)

@api_router.delete("/folders/{folder_id}")
def delete_folder(folder_id: int, session: Session = Depends(get_session)):
    success = crud.delete_folder_logic(session, folder_id)
    if not success:
        raise HTTPException(status_code=404, detail="Folder not found")
    return {"ok": True}

# === 5. 图片上传 ===
@api_router.post("/upload")
async def upload_image(request: Request, file: UploadFile = File(...)):
    os.makedirs("uploads", exist_ok=True)
    file_extension = file.filename.split(".")[-1]
    unique_filename = f"{uuid.uuid4()}.{file_extension}"
    file_location = f"uploads/{unique_filename}"
    
    with open(file_location, "wb") as buffer:
        shutil.copyfileobj(file.file, buffer)
        
    base_url = str(request.base_url).rstrip("/")
    return {"url": f"{base_url}/uploads/{unique_filename}"}