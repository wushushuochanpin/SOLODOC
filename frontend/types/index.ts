export interface Document {
  id: number;
  title: string;
  content: string;
  folder_id?: number;
  updated_at?: string;
}

export interface Folder {
  id: number;
  title: string;
  parent_id?: number;
}

// 树形节点结构 (递归)
export interface TreeNode {
  id: number;
  title: string;
  type: "folder" | "file";
  parent_id?: number;
  children: TreeNode[]; // 子节点
  content?: string;     // 如果是文件，可能有 content
}

// 文件夹详情视图结构
export interface FolderDetail {
  id: number;
  folders: Folder[];
  documents: Document[];
}