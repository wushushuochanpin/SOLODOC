"use client";

import { useEffect, useState } from "react";
import { getRootStructure } from "@/lib/api";
import { FileStructure } from "@/types";
import SidebarItem from "./SidebarItem";

export default function Sidebar() {
  const [data, setData] = useState<FileStructure | null>(null);

  useEffect(() => {
    // 加载根目录数据
    getRootStructure().then(setData);
  }, []);

  if (!data) return <div className="p-4 text-sm text-gray-400">加载中...</div>;

  return (
    <div className="w-64 h-screen border-r bg-gray-50 flex flex-col">
      {/* 顶部标题 */}
      <div className="p-4 border-b font-bold text-gray-700 flex justify-between items-center">
        SOLODOC
      </div>

      {/* 文件列表区域 */}
      <div className="flex-1 overflow-auto py-2 px-2">
        {/* 1. 先渲染文件夹 */}
        {data.folders.map((folder) => (
          <SidebarItem 
            key={`folder-${folder.id}`} 
            title={folder.title} 
            type="folder" 
            onClick={() => console.log("点击了文件夹", folder.id)}
          />
        ))}

        {/* 2. 再渲染文档 */}
        {data.documents.map((doc) => (
          <SidebarItem 
            key={`doc-${doc.id}`} 
            title={doc.title} 
            type="file"
            onClick={() => console.log("点击了文档", doc.id)}
          />
        ))}

        {/* 空状态提示 */}
        {data.folders.length === 0 && data.documents.length === 0 && (
          <div className="text-center mt-10 text-xs text-gray-400">
            暂无文件<br/>点击右上角新建
          </div>
        )}
      </div>
    </div>
  );
}