"use client";

import { useEffect, useCallback } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";

export function KeyboardShortcuts() {
  const pathname = usePathname();
  const router = useRouter();

  const navigate = useCallback(
    (href: string) => {
      if (href === pathname) return;
      router.push(href);
    },
    [pathname, router]
  );

  const showHelp = useCallback(() => {
    const shortcuts = [
      { key: "/", desc: "Focus search" },
      { key: "g h", desc: "Go home" },
      { key: "g b", desc: "Go to blog" },
      { key: "n", desc: "New post (admin)" },
      { key: "?", desc: "Show this help" },
    ];
    const msg = "Keyboard shortcuts:\n" + shortcuts.map((s) => `  ${s.key.padEnd(6)} ${s.desc}`).join("\n");
    // eslint-disable-next-line no-alert
    alert(msg);
  }, []);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      // Skip if user is typing in an input/textarea
      if (
        e.target instanceof HTMLInputElement ||
        e.target instanceof HTMLTextAreaElement ||
        (e.target as HTMLElement).isContentEditable
      ) {
        return;
      }

      const key = e.key.toLowerCase();

      if (key === "/") {
        e.preventDefault();
        const searchInput = document.querySelector('input[type="search"]') as HTMLInputElement | null;
        if (searchInput) searchInput.focus();
        return;
      }

      if (key === "?") {
        e.preventDefault();
        showHelp();
        return;
      }

      if (e.key.toLowerCase() === "g" && !e.ctrlKey && !e.metaKey && !e.altKey) {
        // Handle two-key sequences: g h, g b
        const handleGSequence = (sub: KeyboardEvent) => {
          if (sub.key.toLowerCase() === "h") {
            sub.preventDefault();
            navigate("/");
          } else if (sub.key.toLowerCase() === "b") {
            sub.preventDefault();
            navigate("/blog");
          }
          document.removeEventListener("keydown", handleGSequence);
        };
        document.addEventListener("keydown", handleGSequence, { once: true });
        return;
      }

      if (key === "n" && pathname.startsWith("/admin")) {
        e.preventDefault();
        navigate("/admin/posts/new");
      }
    };

    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, [pathname, navigate, showHelp, router]);

  return null;
}
