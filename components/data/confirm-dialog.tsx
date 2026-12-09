"use client"

import * as React from "react"
import { TriangleAlert } from "lucide-react"

import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"

type ConfirmResult = { error?: string | null } | void

export function ConfirmDialog({
  open,
  onOpenChange,
  title,
  description,
  confirmLabel = "Confirm",
  cancelLabel = "Cancel",
  destructive = false,
  onConfirm,
}: {
  open: boolean
  onOpenChange: (open: boolean) => void
  title: string
  description?: React.ReactNode
  confirmLabel?: string
  cancelLabel?: string
  /** Red confirm button and a warning icon. Use for deletes. */
  destructive?: boolean
  /** Return `{ error }` to keep the dialog open and show the message. */
  onConfirm: () => ConfirmResult | Promise<ConfirmResult>
}) {
  const [pending, startTransition] = React.useTransition()
  const [error, setError] = React.useState<string | null>(null)

  React.useEffect(() => {
    if (open) setError(null)
  }, [open])

  function handleOpenChange(next: boolean) {
    if (pending) return // don't allow closing mid-request
    onOpenChange(next)
  }

  function handleConfirm() {
    setError(null)
    startTransition(async () => {
      try {
        const result = await onConfirm()
        if (result && result.error) {
          setError(result.error)
          return
        }
        onOpenChange(false)
      } catch {
        setError("Something went wrong. Please try again.")
      }
    })
  }

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogContent accent={false} showCloseButton={false} className="md:max-w-sm">
        <div className="flex items-start gap-3">
          {destructive && (
            <span
              aria-hidden="true"
              className="flex h-8 w-8 shrink-0 items-center justify-center rounded-md border border-danger/30 bg-danger-soft text-danger"
            >
              <TriangleAlert className="h-4 w-4" />
            </span>
          )}
          <DialogHeader className="min-w-0 pr-0">
            <DialogTitle>{title}</DialogTitle>
            {description && (
              <DialogDescription className="leading-relaxed">{description}</DialogDescription>
            )}
          </DialogHeader>
        </div>

        {error && (
          <p role="alert" className="text-xs text-danger">
            {error}
          </p>
        )}

        <DialogFooter>
          <Button variant="outline" disabled={pending} onClick={() => onOpenChange(false)}>
            {cancelLabel}
          </Button>
          <Button
            variant={destructive ? "danger" : "default"}
            disabled={pending}
            onClick={handleConfirm}
          >
            {pending ? "Working…" : confirmLabel}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}