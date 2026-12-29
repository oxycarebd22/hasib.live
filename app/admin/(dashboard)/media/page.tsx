"use client"

import { useState, useRef } from "react"
import Image from "next/image"
import { cn } from "@/lib/utils"

export default function MediaPage() {
  const [uploads, setUploads] = useState<{ url: string; name: string }[]>([])
  const [uploading, setUploading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const fileRef = useRef<HTMLInputElement>(null)

  async function handleUpload(e: React.FormEvent) {
    e.preventDefault()
    if (!fileRef.current?.files?.length) return

    setUploading(true)
    setError(null)

    const formData = new FormData()
    formData.append("file", fileRef.current.files[0])

    try {
      const res = await fetch("/api/upload", { method: "POST", body: formData })
      const data = await res.json()
      if (!res.ok) {
        setError(data.error ?? "Upload failed")
      } else {
        setUploads((prev) => [{ url: data.url, name: data.filename }, ...prev])
        if (fileRef.current) fileRef.current.value = ""
      }
    } catch {
      setError("Upload failed")
    } finally {
      setUploading(false)
    }
  }

  return (
    <div className="admin-page">
      <div className="page-header">
        <div>
          <p className="eyebrow">Media</p>
          <h1>Media Library</h1>
          <p className="muted">Upload images and files for use in posts and projects.</p>
        </div>
      </div>

      <section className="card">
        <h2>Upload new file</h2>
        <form onSubmit={handleUpload} className="form" style={{ marginTop: "1rem" }}>
          {error ? <div className="alert alert-error">{error}</div> : null}
          <div className="field">
            <input
              ref={fileRef}
              type="file"
              accept="image/jpeg,image/png,image/webp,image/gif,image/svg+xml"
              className="input"
            />
          </div>
          <button type="submit" className="btn btn-primary" disabled={uploading}>
            {uploading ? "Uploading…" : "Upload"}
          </button>
        </form>
      </section>

      <section className="card">
        <h2>Recently uploaded</h2>
        {uploads.length === 0 ? (
          <p className="muted" style={{ marginTop: "1rem" }}>
            No files uploaded in this session. Uploaded files are saved to /public/uploads/.
          </p>
        ) : (
          <div className="grid three" style={{ marginTop: "1rem" }}>
            {uploads.map((u) => (
              <div key={u.url} className="card" style={{ padding: "0.5rem" }}>
                <Image src={u.url} alt={u.name} width={300} height={200} style={{ width: "100%", height: "auto", borderRadius: 6 }} />
                <p style={{ fontSize: "0.8rem", marginTop: "0.5rem", wordBreak: "break-all" }}>
                  {u.url}
                </p>
                <button
                  type="button"
                  className="btn btn-ghost btn-small"
                  onClick={() => navigator.clipboard?.writeText(u.url)}
                >
                  Copy URL
                </button>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  )
}
