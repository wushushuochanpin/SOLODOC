import { useState } from "react";
import { Folder, FileText, ChevronRight, ChevronDown, Trash2, FolderPlus, FilePlus } from "lucide-react";
import { clsx } from "clsx";
import { TreeNode } from "@/types";

interface SidebarItemProps {
  node: TreeNode;
  depth?: number; // 缩进深度
  activeId: number | null; // 当前选中的ID（可能是文件也可能是文件夹）
  activeType: "file" | "folder" | null;
  onSelect: (node: TreeNode) => void;
  onCreateFolder: (parentId: number) => void;
  onCreateFile: (parentId: number) => void;
  onDelete: (node: TreeNode) => void;
}

export default function SidebarItem({ 
  node, depth = 0, activeId, activeType, onSelect, onCreateFolder, onCreateFile, onDelete 
}: SidebarItemProps) {
  const [isOpen, setIsOpen] = useState(false);

  const handleClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (node.type === "folder") {
      setIsOpen(!isOpen); // 文件夹点击切换展开/收起
    }
    onSelect(node); // 通知父组件选中了谁
  };

  const handleCreate = (e: React.MouseEvent, type: 'file' | 'folder') => {
    e.stopPropagation();
    if (type === 'file') onCreateFile(node.id);
    else onCreateFolder(node.id);
    setIsOpen(true); // 新建后自动展开
  };

  const handleDelete = (e: React.MouseEvent) => {
    e.stopPropagation();
    onDelete(node);
  };

  const isActive = activeId === node.id && activeType === node.type;

  return (
    <div>
      {/* 节点本身 */}
      <div
        onClick={handleClick}
        style={{ paddingLeft: `${depth * 12 + 12}px` }} // 递归缩进
        className={clsx(
          "group flex items-center gap-2 py-1.5 cursor-pointer text-sm select-none transition-colors pr-2",
          isActive ? "bg-blue-100 text-blue-700 font-medium" : "hover:bg-gray-100 text-gray-700"
        )}
      >
        {/* 展开箭头 */}
        <span className={clsx("text-gray-400 w-4", node.type === "file" && "opacity-0")}>
          {node.children.length > 0 && (
            isOpen ? <ChevronDown size={14} /> : <ChevronRight size={14} />
          )}
        </span>

        {/* 图标 */}
        {node.type === "folder" ? (
          <Folder size={16} className={clsx("shrink-0", isOpen ? "text-blue-500" : "text-gray-400")} />
        ) : (
          <FileText size={16} className="text-gray-400 shrink-0" />
        )}
        
        <span className="truncate flex-1">{node.title}</span>

        {/* 文件夹操作按钮 (悬浮显示) */}
        {node.type === "folder" && (
          <div className="hidden group-hover:flex items-center gap-1">
             <button onClick={(e) => handleCreate(e, 'folder')} className="p-0.5 hover:bg-gray-200 rounded text-gray-500" title="新建子文件夹"><FolderPlus size={12}/></button>
             <button onClick={(e) => handleCreate(e, 'file')} className="p-0.5 hover:bg-gray-200 rounded text-gray-500" title="新建子文件"><FilePlus size={12}/></button>
          </div>
        )}

        {/* 删除按钮 */}
        <button 
          onClick={handleDelete}
          className="hidden group-hover:block p-1 hover:bg-red-100 hover:text-red-500 rounded"
          title="删除"
        >
          <Trash2 size={12} />
        </button>
      </div>

      {/* 递归渲染子节点 */}
      {node.type === "folder" && isOpen && (
        <div>
          {node.children.map((child) => (
            <SidebarItem
              key={`${child.type}-${child.id}`}
              node={child}
              depth={depth + 1}
              activeId={activeId}
              activeType={activeType}
              onSelect={onSelect}
              onCreateFolder={onCreateFolder}
              onCreateFile={onCreateFile}
              onDelete={onDelete}
            />
          ))}
          {node.children.length === 0 && (
             <div style={{ paddingLeft: `${(depth + 1) * 12 + 28}px` }} className="py-1 text-xs text-gray-400 italic">空文件夹</div>
          )}
        </div>
      )}
    </div>
  );
}