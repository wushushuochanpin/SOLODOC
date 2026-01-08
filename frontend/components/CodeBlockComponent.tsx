import { NodeViewContent, NodeViewWrapper } from "@tiptap/react";
import React from "react";
import { Copy, Check, ChevronDown, ChevronRight, Terminal } from "lucide-react";
import clsx from "clsx";

interface CodeBlockProps {
  node: {
    attrs: {
      language: string;
    };
  };
  updateAttributes: (attrs: any) => void;
  extension: any;
}

export default function CodeBlockComponent({
  node: {
    attrs: { language: defaultLanguage },
  },
  updateAttributes,
  extension,
}: CodeBlockProps) {
  const [isCopied, setIsCopied] = React.useState(false);
  const [isCollapsed, setIsCollapsed] = React.useState(false);

  // 复制功能
  const handleCopy = () => {
    // 获取代码内容（通过 DOM 操作，因为 NodeViewContent 里的文本很难直接拿到）
    const code = document.querySelector(`.code-block-container-${extension.uid} code`)?.textContent;
    if (code) {
      navigator.clipboard.writeText(code);
      setIsCopied(true);
      setTimeout(() => setIsCopied(false), 2000);
    }
  };

  return (
    <NodeViewWrapper className="code-block-react-component my-4 relative group">
      {/* 1. 顶部标题栏 (Mac 风格) */}
      <div className="flex items-center justify-between px-3 py-2 bg-[#282c34] rounded-t-lg border-b border-gray-700 select-none">
        <div className="flex items-center gap-2">
          {/* 折叠按钮 */}
          <button 
            onClick={() => setIsCollapsed(!isCollapsed)}
            className="text-gray-400 hover:text-white transition-colors"
          >
            {isCollapsed ? <ChevronRight size={14} /> : <ChevronDown size={14} />}
          </button>
          
          {/* 语言标签 */}
          <div className="flex items-center gap-1.5 text-xs text-gray-300 font-mono">
            <Terminal size={12} />
            <span>{defaultLanguage || "plaintext"}</span>
          </div>
        </div>

        {/* 复制按钮 */}
        <button
          onClick={handleCopy}
          className="flex items-center gap-1 text-xs text-gray-400 hover:text-white transition-colors"
        >
          {isCopied ? (
            <>
              <Check size={12} className="text-green-400" />
              <span className="text-green-400">已复制</span>
            </>
          ) : (
            <>
              <Copy size={12} />
              <span>复制</span>
            </>
          )}
        </button>
      </div>

      {/* 2. 代码内容区 */}
      <pre
        className={clsx(
          "bg-[#282c34] text-gray-200 p-0 m-0 rounded-b-lg overflow-x-auto transition-all duration-300 ease-in-out font-mono text-sm",
          isCollapsed ? "h-0 opacity-0 overflow-hidden py-0" : "opacity-100 p-4"
        )}
      >
        {/* 这是 Tiptap 渲染代码真正的地方 */}
        <NodeViewContent as="code" className={`language-${defaultLanguage}`} />
      </pre>
    </NodeViewWrapper>
  );
}