from sqlmodel import SQLModel, create_engine, Session
from dotenv import load_dotenv
import os
from pathlib import Path

# 1. 定位 .env
BASE_DIR = Path(__file__).resolve().parent.parent
ENV_PATH = BASE_DIR / ".env"

# 2. 尝试加载
if ENV_PATH.exists():
    load_dotenv(dotenv_path=ENV_PATH, override=True)
    print(f"✅ 成功找到配置文件: {ENV_PATH}")
else:
    print(f"⚠️ 警告: 找不到配置文件 {ENV_PATH}，将使用默认设置")

# 3. 获取配置 (带兜底默认值)
# 如果 .env 没读到，就直接使用后面这个字符串，保证程序不崩
DATABASE_URL = os.getenv("DATABASE_URL", "sqlite:///./solodoc.db")

# 4. 创建引擎
engine = create_engine(DATABASE_URL, connect_args={"check_same_thread": False})

def get_session():
    with Session(engine) as session:
        yield session