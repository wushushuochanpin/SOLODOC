import { Editor } from "@tiptap/react";
import { useEffect, useState } from "react";
import clsx from "clsx";

interface TocProps {
  editor: Editor | null;
}

export default function TableOfContents({ editor }: TocProps) {
  const [headings, setHeadings] = useState<{ level: number; text: string; id: string }[]>([]);

  useEffect(() => {
    if (!editor) return;

    // 每次文档更新，重新提取标题
    const updateToc = () => {
      const items: any[] = [];
      editor.state.doc.descendants((node, pos) => {
        if (node.type.name === "heading") {
          // 生成唯一ID，方便跳转
          const id = `heading-${pos}`;
          // 这里的逻辑稍微简单化，实际 Tiptap 跳转需要配合 ID 插件
          // 但我们可以用简单的 scrollTo 模拟
          items.push({
            level: node.attrs.level,
            text: node.textContent,
            id,
            pos
          });
        }
      });
      setHeadings(items);
    };

    updateToc();
    editor.on("update", updateToc);
    return () => { editor.off("update", updateToc); };
  }, [editor]);

  if (headings.length === 0) return null;

  const handleJump = (pos: number) => {
     // 核心跳转逻辑
     editor?.chain().focus().setTextSelection(pos).run();
     // 滚动到光标位置
     const dom = editor?.view.domAtPos(pos).node as HTMLElement;
     dom?.scrollIntoView({ behavior: 'smooth', block: 'center' });
  };

  return (
    <div className="w-48 hidden xl:block pl-4 border-l ml-4 h-[calc(100vh-200px)] overflow-auto sticky top-20">
      <div className="text-xs font-bold text-gray-400 mb-2 uppercase tracking-wider">目录</div>
      <div className="flex flex-col gap-1">
        {headings.map((item, index) => (
          <button
            key={index}
            onClick={() => handleJump(item.pos)}
            className={clsx(
              "text-left text-sm hover:text-blue-600 transition-colors truncate",
              item.level === 1 ? "font-bold text-gray-800" : "text-gray-500",
              item.level === 2 && "pl-2",
              item.level === 3 && "pl-4"
            )}
          >
            {item.text}
          </button>
        ))}
      </div>
    </div>
  );
}