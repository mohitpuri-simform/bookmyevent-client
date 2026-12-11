import jsQR from 'jsqr'
import { useEffect, useRef, useState } from 'react'

interface BarcodeDetectorLike {
  detect: (source: CanvasImageSource) => Promise<{ rawValue: string }[]>
}
declare global {
  interface Window {
    BarcodeDetector?: new (options: { formats: string[] }) => BarcodeDetectorLike
  }
}

/** Needs a camera API and a secure page (https or localhost). */
export const canScanQr = typeof navigator !== 'undefined' && !!navigator.mediaDevices?.getUserMedia

/**
 * Reads QR codes from the camera. Uses the browser's BarcodeDetector where it
 * exists and falls back to decoding frames in JavaScript (jsQR), so it works in
 * desktop Chrome on Linux and in Firefox too.
 */
export function QrScanner({ onScan }: { onScan: (value: string) => void }) {
  const videoRef = useRef<HTMLVideoElement>(null)
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const onScanRef = useRef(onScan)
  onScanRef.current = onScan
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    let stream: MediaStream | undefined
    let timer: number | undefined
    let stopped = false

    async function start() {
      try {
        stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'environment' } })
        if (stopped || !videoRef.current) return
        const video = videoRef.current
        video.srcObject = stream
        await video.play()

        const native = window.BarcodeDetector
          ? new window.BarcodeDetector({ formats: ['qr_code'] })
          : null
        const canvas = canvasRef.current!
        const ctx = canvas.getContext('2d', { willReadFrequently: true })!

        async function read(): Promise<string | null> {
          if (native) {
            const [code] = await native.detect(video).catch(() => [])
            return code?.rawValue ?? null
          }
          if (!video.videoWidth) return null
          canvas.width = video.videoWidth
          canvas.height = video.videoHeight
          ctx.drawImage(video, 0, 0)
          const frame = ctx.getImageData(0, 0, canvas.width, canvas.height)
          return jsQR(frame.data, frame.width, frame.height)?.data ?? null
        }

        let last = ''
        timer = window.setInterval(async () => {
          const value = await read()
          // The same code held in view counts once: one scan, one lookup.
          if (value && value !== last) {
            last = value
            onScanRef.current(value)
          }
          if (!value) last = ''
        }, 300)
      } catch {
        setError("Couldn't open the camera. Allow camera access for this site and try again.")
      }
    }
    void start()

    return () => {
      stopped = true
      window.clearInterval(timer)
      stream?.getTracks().forEach((t) => t.stop())
    }
  }, [])

  if (error) return <p className="text-sm text-destructive">{error}</p>
  return (
    <>
      <video
        ref={videoRef}
        muted
        playsInline
        className="aspect-video w-full rounded-lg bg-muted object-cover"
      />
      <canvas ref={canvasRef} className="hidden" />
    </>
  )
}
