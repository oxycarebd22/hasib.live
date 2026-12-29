"use client"

import { useState, useRef } from "react"
import { Image as ImageIcon, Upload, X } from "lucide-react"
import { cn } from "@/lib/utils"

interface ImageUploadZoneProps {
  value?: string
  onChange: (url: string) => void
  label?: string
}

export function ImageUploadZone({ value, onChange, label = "Cover image" }: ImageUploadZoneProps) {
  const [dragging, setDragging] = useState(false)
  const [uploading, setUploading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const inputRef = useRef<HTMLInputElement>(null)

  const handleFile = async (file: File) => {
    if (!file.type.startsWith("image/")) {
      setError("Only image files are allowed.")
      return
    }
    setError(null)
    setUploading(true)
    try {
      const formData = new FormData()
      formData.append("file", file)
      const res = await fetch("/api/upload", { method: "POST", body: formData })
      if (!res.ok) {
        const data = await res.json().catch(() => ({}))
        throw new Error(data.error ?? "Upload failed")
      }
      const data = await res.json()
      onChange(data.url)
    } catch (err) {
      setError(err instanceof Error ? err.message : "Upload failed")
    } finally {
      setUploading(false)
    }
  }

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault()
    setDragging(false)
    const file = e.dataTransfer.files?.[0]
    if (file) handleFile(file)
  }

  return (
    <div className="space-y-2">
      <div
        onDragOver={(e) => {
          e.preventDefault()
          setDragging(true)
        }}
        onDragLeave={() => setDragging(false)}
        onDrop={handleDrop}
        onClick={() => inputRef.current?.click()}
        className={cn(
          "relative flex flex-col items-center justify-center gap-2 rounded-lg border-2 border-dashed border-border bg-muted/30 p-6 cursor-pointer transition-colors hover:border-accent hover:bg-muted/50",
          dragging && "border-accent bg-accent/10"
        )}
      >
        <input
          ref={inputRef}
          type="file"
          accept="image/*"
          className="hidden"
          onChange={(e) => {
            const file = e.target.files?.[0]
            if (file) handleFile(file)
          }}
        />
        {uploading ? (
          <>
            <Upload className="w-6 h-6 text-muted-foreground animate-pulse" />
            <span className="text-sm text-muted-foreground">Uploading…</span>
          </>
        ) : value ? (
          <>
            <img
              src={value}
              alt="Preview"
              className="max-h-32 rounded-md object-cover"
            />
            <span className="text-xs text-muted-foreground">Click or drop to replace</span>
          </>
        ) : (
          <>
            <ImageIcon className="w-6 h-6 text-muted-foreground" />
            <span className="text-sm text-muted-foreground">
              Drag &amp; drop or click to upload {label.toLowerCase()}
            </span>
            <span className="text-xs text-muted-foreground">PNG, JPG, WEBP, GIF, SVG</span>
          </>
        )}
      </div>
      {error && <p className="text-sm text-destructive">{error}</p>}
      {value && (
        <button
          type="button"
          onClick={() => onChange("")}
          className="btn btn-ghost btn-small flex items-center gap-1"
        >
          <X className="w-3 h-3" />
          Remove
        </button>
      )}
    </div>
  )
}
