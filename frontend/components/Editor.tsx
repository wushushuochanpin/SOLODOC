"use client";

import { useEditor, EditorContent, ReactNodeViewRenderer } from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";
import Placeholder from "@tiptap/extension-placeholder";
import BubbleMenuExtension from "@tiptap/extension-bubble-menu";

// === 样式插件 ===
import { TextStyle } from "@tiptap/extension-text-style";
import { Color } from "@tiptap/extension-color";
import { FontFamily } from "@tiptap/extension-font-family";
import { FontSize, ResizableImage, LineHeight } from "./extensions"; // 引入 LineHeight

// === 表格 & 代码 ===
import { Table } from "@tiptap/extension-table";
import { TableRow } from "@tiptap/extension-table-row";
import { TableCell } from "@tiptap/extension-table-cell";
import { TableHeader } from "@tiptap/extension-table-header";
import { CodeBlockLowlight } from "@tiptap/extension-code-block-lowlight";
import { common, createLowlight } from "lowlight";

// === 组件 ===
import CodeBlockComponent from "./CodeBlockComponent";
import Toolbar from "./Toolbar";
import TableOfContents from "./TableOfContents";
import { uploadImage } from "@/lib/api";
import { useState } from "react";
import clsx from "clsx";

const lowlight = createLowlight(common);

interface EditorProps {
  content?: string;
  onChange?: (html: string) => void;
  readOnly?: boolean;
}

export default function Editor({ content = "", onChange, readOnly = false }: EditorProps) {
  // A4 视图模式状态
  const [isPageView, setIsPageView] = useState(true);

  const editor = useEditor({
    editable: !readOnly,
    immediatelyRender: false,
    extensions: [
      StarterKit.configure({ codeBlock: false }), // 禁用默认代码块
      Placeholder.configure({ placeholder: "输入内容，支持 / 快捷指令..." }),
      BubbleMenuExtension,
      
      // 样式
      TextStyle, Color, FontFamily, FontSize, LineHeight,
      
      // 图片
      ResizableImage.configure({ inline: false, allowBase64: false }),
      
      // 表格
      Table.configure({ resizable: true }),
      TableRow, TableHeader, TableCell,

      // 高级代码块
      CodeBlockLowlight.extend({
        addNodeView() { return ReactNodeViewRenderer(CodeBlockComponent); },
      }).configure({ lowlight }),
    ],
    content: content,
    editorProps: {
      attributes: {
        // 动态切换 Class，实现 A4/全屏切换
        class: "prose prose-sm sm:prose-base lg:prose-lg focus:outline-none max-w-none",
      },
      handlePaste: (view, event) => {
        const items = event.clipboardData?.items;
        if (!items) return false;
        for (const item of items) {
          if (item.type.indexOf("image") === 0) {
            const file = item.getAsFile();
            if (file) {
              uploadImage(file).then((url) => editor?.chain().setImage({ src: url }).run());
              return true; 
            }
          }
        }
        return false;
      },
      handleDrop: (view, event, slice, moved) => {
        if (!moved && event.dataTransfer && event.dataTransfer.files[0]) {
          const file = event.dataTransfer.files[0];
          if (file.type.startsWith("image/")) {
            uploadImage(file).then((url) => editor?.chain().setImage({ src: url }).run());
            return true;
          }
        }
        return false;
      }
    },
    onUpdate: ({ editor }) => {
      onChange?.(editor.getHTML());
    },
  });

  if (!editor) return null;

  return (
    <div className="flex flex-col h-full bg-gray-50 relative">
      
      {/* 1. 顶部工具栏 */}
      <Toolbar 
         editor={editor} 
         isPageView={isPageView} 
         onToggleView={() => setIsPageView(!isPageView)} 
         addImage={() => {
            const url = window.prompt('图片URL');
            if (url) editor.chain().focus().setImage({ src: url }).run();
         }}
      />

      {/* 2. 主体区域 (编辑器 + 目录) */}
      <div className="flex-1 overflow-auto flex justify-center relative">
        
        {/* 编辑器容器 */}
        <div 
           className={clsx(
              "transition-all duration-300", 
              isPageView ? "editor-view-page" : "editor-view-fluid w-full"
           )}
           onClick={() => editor.chain().focus().run()}
        >
           <EditorContent editor={editor} />
        </div>

        {/* 右侧悬浮目录 (仅在 A4 模式且屏幕够宽时显示) */}
        {isPageView && (
           <div className="fixed right-8 top-32 w-48 hidden 2xl:block">
              <TableOfContents editor={editor} />
           </div>
        )}

      </div>
    </div>
  );
}