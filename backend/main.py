from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles # 👈 新增：静态文件服务
from contextlib import asynccontextmanager
from app.database import engine
from app.models import SQLModel
from app.routers import api_router
import os

@asynccontextmanager
async def lifespan(app: FastAPI):
    # 确保上传目录存在
    os.makedirs("uploads", exist_ok=True)
    SQLModel.metadata.create_all(engine)
    print("=== Database & Tables Created ===")
    yield

app = FastAPI(title="SOLODOC API", version="0.1.0", lifespan=lifespan)

origins = [
    "http://localhost:3000",
    "http://127.0.0.1:3000",
]

app.add_middleware(
    CORSMiddleware,
    allow_origins=origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# === 注册路由 ===
app.include_router(api_router, prefix="/api")

# === 挂载静态文件目录 ===
# 意思是：访问 http://localhost:8000/uploads/xxx.png，就去 backend/uploads 文件夹找
app.mount("/uploads", StaticFiles(directory="uploads"), name="uploads")

@app.get("/")
def root():
    return {"message": "Welcome to SOLODOC API", "status": "running"}