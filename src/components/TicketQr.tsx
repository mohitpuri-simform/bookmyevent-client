import QRCode from 'qrcode'
import { useEffect, useState } from 'react'

/** The ticket reference as a QR code, which is what the organiser's scanner reads. */
export function TicketQr({ value, size = 112 }: { value: string; size?: number }) {
  const [src, setSrc] = useState<string | null>(null)

  useEffect(() => {
    let cancelled = false
    QRCode.toDataURL(value, { width: size * 2, margin: 1 })
      .then((url) => {
        if (!cancelled) setSrc(url)
      })
      .catch(() => undefined)
    return () => {
      cancelled = true
    }
  }, [value, size])

  return (
    <div
      className="shrink-0 rounded-lg bg-white p-1.5"
      style={{ width: size + 12, height: size + 12 }}
    >
      {src && <img src={src} width={size} height={size} alt={`QR code for ${value}`} />}
    </div>
  )
}
