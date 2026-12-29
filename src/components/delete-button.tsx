"use client"

import { useActionState, useState } from "react"
import type { FormState } from "@/lib/form-state"
import { ConfirmDialog } from "@/components/ui/confirm-dialog"

export function DeleteButton({
  action,
  id,
  label = "Delete",
}: {
  action: (formData: FormData) => Promise<void | unknown>
  id: string
  label?: string
}) {
  const [state, formAction, pending] = useActionState<FormState, FormData>(
    async (_prev, formData) => {
      await action(formData)
      return {}
    },
    {} as FormState
  )
  const [open, setOpen] = useState(false)

  const handleConfirm = () => {
    const formData = new FormData()
    formData.append("id", id)
    formAction(formData)
    setOpen(false)
  }

  return (
    <>
      <button
        type="button"
        className="btn btn-danger btn-small"
        onClick={() => setOpen(true)}
        disabled={pending}
      >
        {label}
      </button>
      <ConfirmDialog
        open={open}
        onClose={() => setOpen(false)}
        onConfirm={handleConfirm}
        label={label.toLowerCase()}
        loading={pending}
      />
      {state.error && (
        <div className="mt-2 alert alert-error">{state.error}</div>
      )}
    </>
  )
}
