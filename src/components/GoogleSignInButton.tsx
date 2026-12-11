import { useEffect, useRef } from 'react'
import { useGoogleSignInMutation } from '../hooks/auth/useGoogleSignInMutation'
import type { Role } from '../types/auth'

const CLIENT_ID = import.meta.env.VITE_GOOGLE_CLIENT_ID as string | undefined
const SCRIPT_SRC = 'https://accounts.google.com/gsi/client'

interface GoogleIdApi {
  initialize: (config: { client_id: string; callback: (r: { credential: string }) => void }) => void
  renderButton: (el: HTMLElement, options: Record<string, unknown>) => void
}
declare global {
  interface Window {
    google?: { accounts: { id: GoogleIdApi } }
  }
}

function loadScript(): Promise<void> {
  if (window.google) return Promise.resolve()
  return new Promise((resolve, reject) => {
    const existing = document.querySelector<HTMLScriptElement>(`script[src="${SCRIPT_SRC}"]`)
    const script = existing ?? document.createElement('script')
    script.addEventListener('load', () => resolve(), { once: true })
    script.addEventListener('error', () => reject(new Error('Google script failed')), {
      once: true,
    })
    if (!existing) {
      script.src = SCRIPT_SRC
      script.async = true
      document.head.appendChild(script)
    }
  })
}

/** Google's own button. Renders nothing unless VITE_GOOGLE_CLIENT_ID is set. */
export function GoogleSignInButton({ role }: { role?: Role }) {
  const ref = useRef<HTMLDivElement>(null)
  const mutation = useGoogleSignInMutation()
  const mutate = mutation.mutate
  const roleRef = useRef(role)
  roleRef.current = role

  useEffect(() => {
    if (!CLIENT_ID || !ref.current) return
    const el = ref.current
    let cancelled = false
    loadScript()
      .then(() => {
        if (cancelled || !window.google) return
        window.google.accounts.id.initialize({
          client_id: CLIENT_ID,
          callback: ({ credential }) => mutate({ credential, role: roleRef.current }),
        })
        window.google.accounts.id.renderButton(el, {
          theme: 'outline',
          size: 'large',
          text: 'continue_with',
          width: 320,
        })
      })
      .catch(() => undefined)
    return () => {
      cancelled = true
    }
  }, [mutate])

  if (!CLIENT_ID) return null

  return (
    <div className="flex flex-col items-center gap-4">
      <div className="flex w-full items-center gap-3 text-xs text-muted-foreground">
        <span className="h-px flex-1 bg-border" />
        or
        <span className="h-px flex-1 bg-border" />
      </div>
      <div ref={ref} className="flex min-h-10 justify-center" />
    </div>
  )
}
