"use client"

import { useEditor, EditorContent } from "@tiptap/react"
import StarterKit from "@tiptap/starter-kit"
import { useCallback } from "react"
import { cn } from "@/lib/utils"

type RichTextEditorProps = {
  value: string
  onChange: (value: string) => void
  placeholder?: string
}

export function RichTextEditor({ value, onChange, placeholder }: RichTextEditorProps) {
  const editor = useEditor({
    extensions: [StarterKit],
    content: value,
    immediatelyRender: false,
    onUpdate: ({ editor }) => {
      onChange(editor.getHTML())
    },
    editorProps: {
      attributes: {
        class: "rte-content",
      },
    },
  })

  const setBold = useCallback(() => editor?.chain().focus().toggleBold().run(), [editor])
  const setItalic = useCallback(() => editor?.chain().focus().toggleItalic().run(), [editor])
  const setHeading = useCallback(
    (level: 1 | 2 | 3) => editor?.chain().focus().toggleHeading({ level }).run(),
    [editor],
  )
  const setBulletList = useCallback(() => editor?.chain().focus().toggleBulletList().run(), [editor])
  const setOrderedList = useCallback(() => editor?.chain().focus().toggleOrderedList().run(), [editor])
  const setCodeBlock = useCallback(() => editor?.chain().focus().toggleCodeBlock().run(), [editor])

  if (!editor) return null

  return (
    <div className="rte-wrapper">
      <div className="rte-toolbar">
        <button type="button" onClick={setBold} className={cn("rte-btn", editor.isActive("bold") && "active")}>
          B
        </button>
        <button type="button" onClick={setItalic} className={cn("rte-btn", editor.isActive("italic") && "active")}>
          I
        </button>
        <button type="button" onClick={() => setHeading(1)} className={cn("rte-btn", editor.isActive("heading", { level: 1 }) && "active")}>
          H1
        </button>
        <button type="button" onClick={() => setHeading(2)} className={cn("rte-btn", editor.isActive("heading", { level: 2 }) && "active")}>
          H2
        </button>
        <button type="button" onClick={setBulletList} className={cn("rte-btn", editor.isActive("bulletList") && "active")}>
          •
        </button>
        <button type="button" onClick={setOrderedList} className={cn("rte-btn", editor.isActive("orderedList") && "active")}>
          1.
        </button>
        <button type="button" onClick={setCodeBlock} className={cn("rte-btn", editor.isActive("codeBlock") && "active")}>
          {"</>"}
        </button>
      </div>
      <EditorContent editor={editor} />
      <input type="hidden" name="content" value={value} />
    </div>
  )
}
