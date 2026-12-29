"use client";

import { useState } from "react";
import { Copy, Check } from "lucide-react";

export function CodeBlock({ children, language }: { children: string; language?: string }) {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    await navigator.clipboard.writeText(children);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="relative group">
      <div className="absolute top-0 right-0 z-10 flex gap-1 p-2 opacity-0 group-hover:opacity-100 transition-opacity">
        <button
          onClick={handleCopy}
          className="flex items-center gap-1 px-2 py-1 rounded-md text-xs border border-border bg-background hover:bg-muted transition-colors"
          aria-label="Copy code"
        >
          {copied ? <Check className="w-3 h-3 text-success" /> : <Copy className="w-3 h-3" />}
          <span className="text-muted">{copied ? "Copied!" : "Copy"}</span>
        </button>
      </div>
      <pre className="relative" style={{ overflowX: "auto" }}>
        <code
          className={`language-${language ?? ""}`}
          style={{ whiteSpace: "pre-wrap", wordBreak: "break-word" }}
        >
          {children}
        </code>
      </pre>
    </div>
  );
}
