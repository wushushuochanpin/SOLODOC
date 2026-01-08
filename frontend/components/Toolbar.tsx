import { Editor } from "@tiptap/react";
import { 
  Bold, Italic, Strikethrough, Code, List, ListOrdered, 
  Image as ImageIcon, Table as TableIcon, Trash2, 
  AlignLeft, AlignCenter, AlignRight, FileText, Monitor
} from "lucide-react";
import clsx from "clsx";

interface ToolbarProps {
  editor: Editor | null;
  isPageView: boolean;
  onToggleView: () => void;
  addImage: () => void;
}

export default function Toolbar({ editor, isPageView, onToggleView, addImage }: ToolbarProps) {
  if (!editor) return null;

  const btnClass = (isActive: boolean) =>
    clsx("p-1.5 rounded hover:bg-gray-200 transition-colors text-gray-600", isActive ? "bg-gray-200 text-black" : "");

  return (
    <div className="flex flex-wrap items-center gap-2 border-b p-2 bg-gray-50 sticky top-0 z-30 shadow-sm">
      
      {/* 1. 基础排版 */}
      <div className="flex gap-1 border-r pr-2">
        <button onClick={() => editor.chain().focus().toggleBold().run()} className={btnClass(editor.isActive("bold"))} title="加粗"><Bold size={18}/></button>
        <button onClick={() => editor.chain().focus().toggleItalic().run()} className={btnClass(editor.isActive("italic"))} title="斜体"><Italic size={18}/></button>
        <button onClick={() => editor.chain().focus().toggleStrike().run()} className={btnClass(editor.isActive("strike"))} title="删除线"><Strikethrough size={18}/></button>
        <button onClick={() => editor.chain().focus().toggleCodeBlock().run()} className={btnClass(editor.isActive("codeBlock"))} title="代码块"><Code size={18}/></button>
      </div>

      {/* 2. 标题与字体 */}
      <div className="flex gap-2 border-r pr-2">
        <select 
          className="h-8 border rounded px-1 text-sm bg-white w-24"
          onChange={(e) => {
            const val = e.target.value;
            if (val === 'p') editor.chain().focus().setParagraph().run();
            else editor.chain().focus().toggleHeading({ level: parseInt(val) as any }).run();
          }}
          value={editor.isActive('heading', { level: 1 }) ? '1' : editor.isActive('heading', { level: 2 }) ? '2' : editor.isActive('heading', { level: 3 }) ? '3' : 'p'} 
        >
          <option value="p">正文</option>
          <option value="1">标题 1</option>
          <option value="2">标题 2</option>
          <option value="3">标题 3</option>
        </select>

        <select className="h-8 border rounded px-1 text-sm bg-white w-20" onChange={(e) => editor.chain().focus().setFontSize(e.target.value).run()} value={editor.getAttributes("textStyle").fontSize || ""}>
          <option value="" disabled>字号</option>
          <option value="14px">14</option>
          <option value="16px">16</option>
          <option value="18px">18</option>
          <option value="24px">24</option>
        </select>
      </div>

      {/* 3. 行距 (新增) */}
      <div className="border-r pr-2">
         <select className="h-8 border rounded px-1 text-sm bg-white" onChange={(e) => editor.chain().focus().setLineHeight(e.target.value).run()} defaultValue="1.75">
            <option value="1.0">行距 1.0</option>
            <option value="1.5">行距 1.5</option>
            <option value="1.75">行距 1.75</option>
            <option value="2.0">行距 2.0</option>
         </select>
      </div>

      {/* 4. 颜色 */}
      <div className="flex items-center gap-1 border-r pr-2">
         <input type="color" className="w-6 h-6 p-0 border-0 rounded cursor-pointer" onInput={(e) => editor.chain().focus().setColor((e.target as HTMLInputElement).value).run()} value={editor.getAttributes("textStyle").color || "#000000"} />
      </div>

      {/* 5. 列表 */}
      <div className="flex gap-1 border-r pr-2">
        <button onClick={() => editor.chain().focus().toggleBulletList().run()} className={btnClass(editor.isActive("bulletList"))}><List size={18}/></button>
        <button onClick={() => editor.chain().focus().toggleOrderedList().run()} className={btnClass(editor.isActive("orderedList"))}><ListOrdered size={18}/></button>
      </div>

      {/* 6. 插入对象 */}
      <div className="flex gap-1 border-r pr-2">
        <button onClick={() => editor.chain().focus().insertTable({ rows: 3, cols: 3, withHeaderRow: true }).run()} className={btnClass(false)} title="表格"><TableIcon size={18}/></button>
        {editor.isActive('table') && <button onClick={() => editor.chain().focus().deleteTable().run()} className="text-red-500 hover:bg-red-50 p-1.5 rounded"><Trash2 size={18}/></button>}
        <button onClick={addImage} className={btnClass(false)} title="图片"><ImageIcon size={18}/></button>
      </div>

      {/* 7. 视图切换 (A4/全屏) */}
      <div className="ml-auto flex gap-1 bg-gray-100 p-0.5 rounded">
         <button onClick={onToggleView} className={clsx("p-1 rounded text-xs flex items-center gap-1", isPageView ? "bg-white shadow text-blue-600" : "text-gray-500 hover:text-gray-700")} title="页面视图">
            <FileText size={14}/> A4
         </button>
         <button onClick={onToggleView} className={clsx("p-1 rounded text-xs flex items-center gap-1", !isPageView ? "bg-white shadow text-blue-600" : "text-gray-500 hover:text-gray-700")} title="全屏视图">
            <Monitor size={14}/> 全屏
         </button>
      </div>
    </div>
  );
}