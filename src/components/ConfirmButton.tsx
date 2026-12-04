import { Loader2 } from 'lucide-react'
import { useState, type ReactNode } from 'react'
import { Button } from '@/components/ui/button'

interface ConfirmButtonProps {
  /** Idle trigger label, e.g. "Cancel booking". */
  children: ReactNode
  /** Question shown once the trigger is clicked. */
  prompt: string
  confirmLabel: string
  keepLabel?: string
  isPending: boolean
  onConfirm: () => void
  size?: 'sm' | 'default'
}

/**
 * Two-step destructive action: the first click only asks; nothing is sent until
 * the user confirms. Inline rather than a browser `confirm()` so it can't be
 * blocked and reads the same on mobile.
 */
export function ConfirmButton({
  children,
  prompt,
  confirmLabel,
  keepLabel = 'Keep it',
  isPending,
  onConfirm,
  size = 'default',
}: ConfirmButtonProps) {
  const [asking, setAsking] = useState(false)

  if (!asking) {
    return (
      <Button variant="outline" size={size} onClick={() => setAsking(true)}>
        {children}
      </Button>
    )
  }

  return (
    <div
      role="alertdialog"
      className="flex flex-col gap-3 rounded-lg border border-destructive/30 bg-destructive/5 p-3 text-sm"
    >
      <p>{prompt}</p>
      <div className="flex gap-2">
        <Button
          variant="destructive"
          size="sm"
          disabled={isPending}
          onClick={() => {
            onConfirm()
          }}
        >
          {isPending && <Loader2 className="animate-spin" />}
          {confirmLabel}
        </Button>
        <Button variant="ghost" size="sm" disabled={isPending} onClick={() => setAsking(false)}>
          {keepLabel}
        </Button>
      </div>
    </div>
  )
}
