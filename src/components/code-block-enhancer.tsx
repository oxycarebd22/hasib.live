"use client";

import { useEffect } from "react";
import { Copy, Check } from "lucide-react";

export function CodeBlockEnhancer() {
  useEffect(() => {
    const codeBlocks = document.querySelectorAll("pre code");
    codeBlocks.forEach((code) => {
      if (code.closest(".code-block-enhanced")) return;

      const pre = code.parentElement;
      if (!pre || pre.tagName !== "PRE") return;

      const wrapper = document.createElement("div");
      wrapper.className = "relative group";
      pre.parentNode?.insertBefore(wrapper, pre);
      wrapper.appendChild(pre);

      // Copy button
      const btn = document.createElement("button");
      btn.className =
        "absolute top-2 right-2 z-10 flex items-center gap-1 px-2 py-1 rounded-md text-xs border border-border bg-background hover:bg-muted transition-colors opacity-0 group-hover:opacity-100";
      btn.setAttribute("aria-label", "Copy code");

      const icon = document.createElement("span");
      icon.innerHTML =
        '<svg class="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M8 16H6a2 2 0 01-2-2V6a2 2 0 012-2h8a2 2 0 012 2v2m-6 12h8a2 2 0 002-2v-8a2 2 0 00-2-2h-8a2 2 0 00-2 2v8a2 2 0 002 2z"></svg>';
      btn.appendChild(icon);

      const label = document.createElement("span");
      label.className = "text-muted ml-1";
      label.textContent = "Copy";
      btn.appendChild(label);

      let copied = false;
      btn.onclick = async () => {
        await navigator.clipboard.writeText(code.textContent || "");
        copied = true;
        icon.innerHTML =
          '<svg class="w-3 h-3 text-success" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M5 13l4 4L19 7"></svg>';
        label.textContent = "Copied!";
        label.className = "text-success ml-1";
        setTimeout(() => {
          copied = false;
          icon.innerHTML =
            '<svg class="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M8 16H6a2 2 0 01-2-2V6a2 2 0 012-2h8a2 2 0 012 2v2m-6 12h8a2 2 0 002-2v-8a2 2 0 00-2-2h-8a2 2 0 00-2 2v8a2 2 0 002 2z"></svg>';
          label.textContent = "Copy";
          label.className = "text-muted ml-1";
        }, 2000);
      };

      wrapper.appendChild(btn);
      pre.classList.add("code-block-enhanced");
    });
  }, []);

  return null;
}
