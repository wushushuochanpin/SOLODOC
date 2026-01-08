import axios from 'axios';
import { TreeNode, FolderDetail, Document } from '@/types';

const api = axios.create({
  baseURL: 'http://127.0.0.1:8000/api',
  timeout: 5000,
});

// 1. 获取全量文件树
export const getFileTree = async (): Promise<TreeNode[]> => {
  const response = await api.get('/tree');
  return response.data;
};

// 2. 获取文件夹详情 (右侧视图用)
export const getFolderDetail = async (folderId: number): Promise<FolderDetail> => {
  const response = await api.get(`/folders/${folderId}`);
  return response.data;
};

// 3. 文档 CRUD
export const getDocument = async (id: number): Promise<Document> => {
  const response = await api.get(`/documents/${id}`);
  return response.data;
};

export const createDocument = async (title: string, folderId?: number) => {
  const response = await api.post('/documents/', { 
    title, 
    content: "",
    folder_id: folderId, // 支持指定文件夹
    owner_id: 1 
  });
  return response.data;
};

export const updateDocument = async (id: number, data: Partial<Document>) => {
  const response = await api.put(`/documents/${id}`, data);
  return response.data;
};

export const deleteDocument = async (id: number) => {
  await api.delete(`/documents/${id}`);
};

// 4. 文件夹 CRUD
export const createFolder = async (title: string, parentId?: number) => {
  const response = await api.post('/folders/', { 
    title, 
    parent_id: parentId, // 支持嵌套
    owner_id: 1 
  });
  return response.data;
};

export const deleteFolder = async (id: number) => {
  await api.delete(`/folders/${id}`);
};

// 5. 图片上传
export const uploadImage = async (file: File): Promise<string> => {
  const formData = new FormData();
  formData.append("file", file);
  
  const response = await api.post("/upload", formData, {
    headers: { "Content-Type": "multipart/form-data" },
  });
  return response.data.url;
};

export default api;