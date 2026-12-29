"use client"

import { useState } from "react"
import { Trash2 } from "lucide-react"
import {
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogClose,
} from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"

interface ConfirmDialogProps {
  open: boolean
  onClose: () => void
  onConfirm: () => void
  title?: string
  description?: string
  label?: string
  loading?: boolean
}

export function ConfirmDialog({
  open,
  onClose,
  onConfirm,
  title = "Confirm action",
  description,
  label = "item",
  loading = false,
}: ConfirmDialogProps) {
  return (
    <DialogContent open={open} onOpenChange={onClose}>
      <DialogHeader>
        <DialogTitle>{title}</DialogTitle>
        <DialogDescription>
          {description ?? `Are you sure you want to delete this ${label}? This cannot be undone.`}
        </DialogDescription>
      </DialogHeader>
      <DialogClose onClick={onClose} />
      <div className="flex items-center justify-end gap-2 pt-4">
        <Button
          variant="outline"
          onClick={onClose}
          disabled={loading}
        >
          Cancel
        </Button>
        <Button
          variant="destructive"
          onClick={() => {
            onConfirm()
            onClose()
          }}
          disabled={loading}
        >
          {loading ? <Trash2 className="w-4 h-4 animate-spin" /> : <Trash2 className="w-4 h-4" />}
          Delete
        </Button>
      </div>
    </DialogContent>
  )
}
