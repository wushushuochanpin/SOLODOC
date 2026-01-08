"use client";

import { useEffect, useState, useCallback } from "react";
import SidebarItem from "@/components/SidebarItem";
import Editor from "@/components/Editor";
import { 
  getFileTree, getFolderDetail, getDocument, updateDocument, 
  createDocument, createFolder, deleteDocument, deleteFolder 
} from "@/lib/api";
import { TreeNode, Document, Folder } from "@/types";
import { FolderPlus, FilePlus, Folder as FolderIcon, FileText, Clock, Calendar } from "lucide-react";

// 防抖 Hooks
const useDebounce = (callback: Function, delay: number) => {
  const [timer, setTimer] = useState<NodeJS.Timeout | null>(null);
  return useCallback((...args: any[]) => {
    if (timer) clearTimeout(timer);
    const newTimer = setTimeout(() => callback(...args), delay);
    setTimer(newTimer);
  }, [callback, delay, timer]);
};

// 格式化日期
const formatDate = (dateStr?: string) => {
    if (!dateStr) return "刚刚";
    return new Date(dateStr).toLocaleString();
};

export default function Home() {
  const [tree, setTree] = useState<TreeNode[]>([]);
  const [selectedNode, setSelectedNode] = useState<{id: number, type: 'file' | 'folder'} | null>(null);
  const [activeDoc, setActiveDoc] = useState<Document | null>(null);
  const [activeFolderContent, setActiveFolderContent] = useState<{folders: Folder[], documents: Document[]} | null>(null);
  const [saveStatus, setSaveStatus] = useState<"saved" | "saving" | "error">("saved");

  const refreshTree = async () => {
    const data = await getFileTree();
    setTree(data);
  };

  useEffect(() => { refreshTree(); }, []);

  const handleSelect = async (node: TreeNode) => {
    setSelectedNode({ id: node.id, type: node.type });
    if (node.type === 'file') {
        setActiveFolderContent(null);
        setSaveStatus("saved");
        const doc = await getDocument(node.id);
        setActiveDoc(doc);
    } else {
        setActiveDoc(null);
        const detail = await getFolderDetail(node.id);
        setActiveFolderContent({ folders: detail.folders, documents: detail.documents });
    }
  };

  const handleCreateFile = async (parentId?: number) => {
    const title = window.prompt("请输入文档标题", "新文档");
    if (!title) return;
    const newDoc = await createDocument(title, parentId);
    await refreshTree();
    if (selectedNode?.type === 'folder' && selectedNode.id === parentId) {
        const detail = await getFolderDetail(parentId);
        setActiveFolderContent(detail);
    }
  };

  const handleCreateFolder = async (parentId?: number) => {
    const title = window.prompt("请输入文件夹名称");
    if (!title) return;
    await createFolder(title, parentId);
    await refreshTree();
    if (selectedNode?.type === 'folder' && selectedNode.id === parentId) {
        const detail = await getFolderDetail(parentId);
        setActiveFolderContent(detail);
    }
  };

  const handleDelete = async (node: TreeNode) => {
    if (!confirm(`确定要删除 ${node.title} 吗？`)) return;
    if (node.type === 'file') await deleteDocument(node.id);
    else await deleteFolder(node.id);
    if (selectedNode?.id === node.id && selectedNode?.type === node.type) {
        setSelectedNode(null);
        setActiveDoc(null);
        setActiveFolderContent(null);
    }
    await refreshTree();
  };

  const debouncedSave = useDebounce(async (id: number, content: string) => {
    try {
      await updateDocument(id, { content });
      setSaveStatus("saved");
    } catch (e) { setSaveStatus("error"); }
  }, 1000);

  const handleEditorChange = (newHtml: string) => {
    if (!activeDoc) return;
    setSaveStatus("saving");
    debouncedSave(activeDoc.id, newHtml);
  };

  return (
    <div className="flex h-screen overflow-hidden bg-white">
      {/* 左侧侧边栏 */}
      <div className="w-64 h-full border-r bg-gray-50 flex flex-col shrink-0">
        <div className="p-4 border-b flex justify-between items-center bg-white">
          <span className="font-bold text-gray-700">SOLODOC</span>
          <div className="flex gap-1">
            <button onClick={() => handleCreateFolder(undefined)} className="p-1.5 hover:bg-gray-100 rounded text-gray-500" title="新建根目录"><FolderPlus size={18}/></button>
            <button onClick={() => handleCreateFile(undefined)} className="p-1.5 hover:bg-gray-100 rounded text-gray-500" title="新建根文档"><FilePlus size={18}/></button>
          </div>
        </div>
        <div className="flex-1 overflow-auto py-2">
          {tree.map(node => (
            <SidebarItem 
              key={`${node.type}-${node.id}`} 
              node={node} 
              activeId={selectedNode?.id || null}
              activeType={selectedNode?.type || null}
              onSelect={handleSelect}
              onCreateFile={handleCreateFile}
              onCreateFolder={handleCreateFolder}
              onDelete={handleDelete}
            />
          ))}
          {tree.length === 0 && <div className="text-center mt-10 text-xs text-gray-400">暂无文件</div>}
        </div>
      </div>

      {/* 右侧主视图 */}
      <main className="flex-1 flex flex-col h-full overflow-hidden bg-gray-50">
        
        {activeDoc && (
          <>
            {/* 文档头部信息 */}
            <div className="h-16 border-b flex items-center justify-between px-6 bg-white shadow-sm z-20 shrink-0">
              <div>
                  <h1 className="text-lg font-bold truncate text-gray-800 flex items-center gap-2">
                     <FileText size={20} className="text-blue-500"/> {activeDoc.title}
                  </h1>
                  <div className="flex gap-3 text-xs text-gray-400 mt-0.5">
                      <span className="flex items-center gap-1"><Calendar size={10}/> {formatDate(activeDoc.updated_at)}</span>
                      <span className="flex items-center gap-1"><Clock size={10}/> 自动保存</span>
                  </div>
              </div>
              
              <span className={`text-xs px-2.5 py-1 rounded-full font-medium ${
                saveStatus === "saving" ? "text-yellow-700 bg-yellow-100" :
                saveStatus === "saved" ? "text-green-700 bg-green-100" : "text-red-700 bg-red-100"
              }`}>
                {saveStatus === "saving" ? "保存中..." : saveStatus === "saved" ? "已保存" : "保存失败"}
              </span>
            </div>
            
            {/* 编辑器区域 */}
            <div className="flex-1 overflow-hidden">
              <Editor key={activeDoc.id} content={activeDoc.content} onChange={handleEditorChange} />
            </div>
          </>
        )}

        {/* 文件夹视图 */}
        {activeFolderContent && !activeDoc && (
          <div className="flex-1 p-8 overflow-auto">
             <h2 className="text-2xl font-bold mb-6 text-gray-800 flex items-center gap-2">
                <FolderIcon className="text-yellow-500" size={32}/> 当前目录内容
             </h2>
             <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-4">
                {activeFolderContent.folders.map(folder => (
                   <div 
                     key={`f-${folder.id}`}
                     onClick={() => handleSelect({ id: folder.id, title: folder.title, type: 'folder', children: [] })}
                     className="group border bg-white rounded-lg p-4 flex flex-col items-center justify-center gap-3 hover:shadow-md cursor-pointer transition-all aspect-square"
                   >
                      <FolderIcon size={48} className="text-yellow-400 group-hover:scale-110 transition-transform"/>
                      <span className="text-sm font-medium text-gray-700 text-center truncate w-full">{folder.title}</span>
                   </div>
                ))}
                {activeFolderContent.documents.map(doc => (
                   <div 
                     key={`d-${doc.id}`}
                     onClick={() => handleSelect({ id: doc.id, title: doc.title, type: 'file', children: [] })}
                     className="group border bg-white rounded-lg p-4 flex flex-col items-center justify-center gap-3 hover:shadow-md cursor-pointer transition-all aspect-square"
                   >
                      <FileText size={48} className="text-gray-400 group-hover:text-blue-500 group-hover:scale-110 transition-transform"/>
                      <span className="text-sm font-medium text-gray-700 text-center truncate w-full">{doc.title}</span>
                   </div>
                ))}
             </div>
          </div>
        )}

        {!activeDoc && !activeFolderContent && (
           <div className="flex-1 flex flex-col items-center justify-center text-gray-400">
             <div className="text-6xl mb-4">🚀</div>
             <p>请选择一个文档</p>
           </div>
        )}
      </main>
    </div>
  );
}