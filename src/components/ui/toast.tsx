"use client"

import * as React from "react"
import { cn } from "@/lib/utils"

export interface Toast {
  id: string
  title?: string
  description?: string
  variant?: "default" | "destructive"
  duration?: number
}

interface ToastContextValue {
  toasts: Toast[]
  addToast: (toast: Omit<Toast, "id">) => void
  removeToast: (id: string) => void
}

const ToastContext = React.createContext<ToastContextValue | null>(null)

let toastId = 0

export function useToast() {
  const context = React.useContext(ToastContext)
  if (!context) {
    console.warn("useToast must be used within a ToastProvider")
    return { toast: () => {}, addToast: () => {}, removeToast: () => {} }
  }
  return context
}

export function ToastProvider({
  children,
}: {
  children: React.ReactNode
}) {
  const [toasts, setToasts] = React.useState<Toast[]>([])

  const addToast = (toast: Omit<Toast, "id">) => {
    const id = (++toastId).toString()
    const newToast: Toast = { ...toast, id, duration: toast.duration ?? 5000 }
    setToasts((prev) => [...prev, newToast])
    if (newToast.duration && newToast.duration > 0) {
      setTimeout(() => {
        removeToast(id)
      }, newToast.duration)
    }
  }

  const removeToast = (id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id))
  }

  return (
    <ToastContext.Provider value={{ toasts, addToast, removeToast }}>
      {children}
      <div className="fixed top-5 right-5 z-50 flex flex-col gap-2 pointer-events-none">
        {toasts.map((toast) => (
          <ToastItem key={toast.id} toast={toast} onRemove={removeToast} />
        ))}
      </div>
    </ToastContext.Provider>
  )
}

function ToastItem({
  toast,
  onRemove,
}: {
  toast: Toast
  onRemove: (id: string) => void
}) {
  const [paused, setPaused] = React.useState(false)
  const [remaining, setRemaining] = React.useState<number | undefined>(
    toast.duration
  )

  React.useEffect(() => {
    if (!toast.duration || toast.duration <= 0) return
    if (paused) return

    const start = Date.now()
    let remainingTime = toast.duration
    const interval = setInterval(() => {
      const elapsed = Date.now() - start
      remainingTime = Math.max(0, (toast.duration || 0) - elapsed)
      setRemaining(remainingTime)
      if (remainingTime <= 0) {
        onRemove(toast.id)
        clearInterval(interval)
      }
    }, 50)
    return () => clearInterval(interval)
  }, [toast.duration, toast.id, paused, onRemove])

  return (
    <div
      className={cn(
        "flex items-start gap-3 w-full max-w-sm rounded-xl border border-input bg-background p-4 shadow-lg pointer-events-auto transition-all",
        toast.variant === "destructive"
          ? "border-destructive/50 bg-destructive/10"
          : "border-border"
      )}
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
    >
      <div className="w-8 h-8 rounded-lg flex items-center justify-center shrink-0">
        {toast.variant === "destructive" ? (
          <svg className="w-5 h-5 text-destructive" fill="currentColor" viewBox="0 0 20 20">
            <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7-4a1 1 0 11-2 0 1 1 0 012 0zM9 9a1 1 0 000 2v3a1 1 0 001 1h1a1 1 0 100-2v-3a1 1 0 00-1-1H9z" clipRule="evenodd" />
          </svg>
        ) : (
          <svg className="w-5 h-5 text-primary" fill="currentColor" viewBox="0 0 20 20">
            <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7 4a1 1 0 11-2 0 1 1 0 012 0zm-9-9a1 1 0 00-1 1v4a1 1 0 001 1h2a1 1 0 100-2H3v-1a1 1 0 011-1h4a1 1 0 000-2H3z" clipRule="evenodd" />
          </svg>
        )}
      </div>
      <div className="flex-1">
        {toast.title && (
          <h4 className="font-semibold text-sm">{toast.title}</h4>
        )}
        {toast.description && (
          <p className="text-sm text-muted-foreground mt-0.5">{toast.description}</p>
        )}
      </div>
      <button
        onClick={() => onRemove(toast.id)}
        className="ml-auto shrink-0 rounded-md p-1 text-muted-foreground hover:text-foreground transition-colors"
        aria-label="Dismiss"
      >
        <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
          <path fillRule="evenodd" d="M4.293 4.293a1 1 0 011.414 0L10 8.586l4.293-4.293a1 1 0 111.414 1.414L11.414 10l4.293 4.293a1 1 0 01-1.414 1.414L10 11.414l-4.293 4.293a1 1 0 01-1.414-1.414L8.586 10 4.293 5.707a1 1 0 010-1.414z" clipRule="evenodd" />
        </svg>
      </button>
      {remaining !== undefined && remaining > 0 && (
        <div className="w-full h-1 bg-input rounded-full mt-3 overflow-hidden">
          <div
            className="h-full bg-primary transition-all duration-500 ease-linear"
            style={{ width: `${(remaining / (toast.duration || 1)) * 100}%` }}
          />
        </div>
      )}
    </div>
  )
}
