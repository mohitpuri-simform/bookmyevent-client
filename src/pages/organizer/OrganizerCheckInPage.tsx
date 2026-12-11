import { AlertTriangle, Camera, CheckCircle2, Loader2, Minus, Plus, ScanLine } from 'lucide-react'
import { useEffect, useRef, useState, type FormEvent } from 'react'
import { Link, useParams } from 'react-router-dom'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { canScanQr, QrScanner } from '../../components/QrScanner'
import { routes } from '../../constants/routes'
import { useCheckInLookup, useCheckInSeats } from '../../hooks/checkin/useCheckIn'
import { useMyEventQuery } from '../../hooks/events/useMyEventQuery'
import { hasEventEnded } from '../../lib/eventTime'
import type { CheckInSeat, CheckInTicket } from '../../types/checkin'

function SeatStatus({ seat }: { seat: CheckInSeat }) {
  if (seat.status === 'CANCELLED') return <Badge variant="secondary">Cancelled</Badge>
  if (seat.checkedInAt) {
    return (
      <Badge variant="secondary">
        Checked in {new Date(seat.checkedInAt).toLocaleTimeString([], { timeStyle: 'short' })}
      </Badge>
    )
  }
  return <Badge>Valid</Badge>
}

export function OrganizerCheckInPage() {
  const { eventId } = useParams<{ eventId: string }>()
  const { data: event, isLoading, isError } = useMyEventQuery(eventId)
  const lookup = useCheckInLookup(eventId!)
  const checkIn = useCheckInSeats(eventId!)

  const [ref, setRef] = useState('')
  const [ticket, setTicket] = useState<CheckInTicket | null>(null)
  const [scanning, setScanning] = useState(false)
  const [count, setCount] = useState(1)
  const inputRef = useRef<HTMLInputElement>(null)

  useEffect(() => {
    inputRef.current?.focus()
  }, [ticket])

  if (isLoading) {
    return (
      <div className="flex flex-1 items-center justify-center py-24">
        <Loader2 className="size-6 animate-spin text-muted-foreground" />
      </div>
    )
  }

  if (isError || !event) {
    return (
      <div className="flex flex-1 flex-col items-center justify-center gap-3 py-24 text-center">
        <AlertTriangle className="size-8 text-muted-foreground" />
        <p className="text-sm text-muted-foreground">
          This event doesn't exist, or isn't one of yours.
        </p>
      </div>
    )
  }

  const closed = event.status !== 'PUBLISHED' || hasEventEnded(event)

  function find(value: string) {
    const code = value.trim().toUpperCase()
    if (!code) return
    setRef(code)
    setScanning(false)
    lookup.mutate(code, {
      onSuccess: (t) => {
        setTicket(t)
        setCount(1)
      },
      onError: () => setTicket(null),
    })
  }

  function onSubmit(e: FormEvent) {
    e.preventDefault()
    find(ref)
  }

  function admit(people: number) {
    if (!ticket) return
    checkIn.mutate(
      { ticketRef: ticket.ticketRef, count: people },
      {
        onSuccess: (t) => {
          setTicket(t)
          setCount(1)
        },
        // The ticket may have changed under us (another scanner): show what's true now.
        onError: () => lookup.mutate(ticket.ticketRef, { onSuccess: setTicket }),
      },
    )
  }

  const left = ticket?.remainingSeats ?? 0
  const people = Math.min(Math.max(count, 1), Math.max(left, 1))
  const lastResults = ticket?.results ?? []
  const wasAlreadyUsed =
    lastResults.length > 0 && lastResults.every((r) => r.outcome === 'ALREADY_CHECKED_IN')

  return (
    <div className="mx-auto flex w-full max-w-xl flex-1 flex-col gap-6 px-6 py-16">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">{event.name} — check-in</h1>
        <p className="text-sm text-muted-foreground">
          Scan a ticket's QR code or type its reference.{' '}
          <Link to={routes.organizer.eventBookings(event.id)} className="underline">
            View bookings
          </Link>
        </p>
      </div>

      {closed && (
        <p className="rounded-lg border border-border p-3 text-sm text-muted-foreground">
          Check-in is only open for a published event that hasn't ended.
        </p>
      )}

      <Card>
        <CardContent className="flex flex-col gap-4">
          <form onSubmit={onSubmit} className="flex gap-2">
            <Input
              ref={inputRef}
              value={ref}
              onChange={(e) => setRef(e.target.value.toUpperCase())}
              placeholder="TKT-XXXXXXXX"
              aria-label="Ticket reference"
              autoComplete="off"
              spellCheck={false}
              className="font-mono"
            />
            <Button type="submit" disabled={!ref.trim() || lookup.isPending}>
              {lookup.isPending ? <Loader2 className="animate-spin" /> : <ScanLine />}
              Find
            </Button>
            {canScanQr && (
              <Button
                type="button"
                variant="outline"
                onClick={() => setScanning((s) => !s)}
                aria-pressed={scanning}
              >
                <Camera />
                {scanning ? 'Stop' : 'Scan'}
              </Button>
            )}
          </form>
          {scanning && <QrScanner onScan={find} />}
        </CardContent>
      </Card>

      {ticket && (
        <Card>
          <CardHeader>
            <CardTitle className="flex flex-wrap items-baseline justify-between gap-2">
              <span className="font-mono">{ticket.ticketRef}</span>
              <span className="text-sm font-normal text-muted-foreground">{ticket.buyerName}</span>
            </CardTitle>
          </CardHeader>
          <CardContent className="flex flex-col gap-4">
            {left === 0 && ticket.totalSeats > 0 && lastResults.length === 0 && (
              <p className="flex items-center gap-2 text-sm font-medium text-destructive">
                <AlertTriangle className="size-4" aria-hidden />
                Every seat on this ticket has already been used.
              </p>
            )}
            {wasAlreadyUsed && (
              <p className="flex items-center gap-2 text-sm font-medium text-destructive">
                <AlertTriangle className="size-4" aria-hidden />
                This ticket was already used.
              </p>
            )}
            {lastResults.some((r) => r.outcome === 'CHECKED_IN') && (
              <p className="flex items-center gap-2 text-sm font-medium">
                <CheckCircle2 className="size-4 text-primary" aria-hidden />
                Checked in {lastResults.filter((r) => r.outcome === 'CHECKED_IN').length} of{' '}
                {lastResults.length} seat{lastResults.length === 1 ? '' : 's'}.
              </p>
            )}

            <p className="text-sm">
              <span className="text-2xl font-semibold">{ticket.enteredSeats}</span> of{' '}
              {ticket.totalSeats} {ticket.totalSeats === 1 ? 'person' : 'people'} entered
              {left > 0 && <span className="text-muted-foreground"> · {left} left</span>}
            </p>

            {left > 0 && !closed && (
              <div className="flex flex-col gap-3 rounded-lg border border-border p-3">
                <div className="flex items-center justify-between gap-3">
                  <span className="text-sm font-medium">People entering now</span>
                  <div className="flex items-center gap-2">
                    <Button
                      type="button"
                      size="icon"
                      variant="outline"
                      aria-label="One fewer"
                      disabled={people <= 1}
                      onClick={() => setCount(people - 1)}
                    >
                      <Minus />
                    </Button>
                    <span className="w-8 text-center text-lg font-semibold tabular-nums">
                      {people}
                    </span>
                    <Button
                      type="button"
                      size="icon"
                      variant="outline"
                      aria-label="One more"
                      disabled={people >= left}
                      onClick={() => setCount(people + 1)}
                    >
                      <Plus />
                    </Button>
                  </div>
                </div>
                <Button disabled={checkIn.isPending} onClick={() => admit(people)}>
                  {checkIn.isPending && <Loader2 className="animate-spin" />}
                  Admit {people} {people === 1 ? 'person' : 'people'}
                </Button>
              </div>
            )}

            <ul className="flex flex-col divide-y divide-border">
              {ticket.seats.map((seat) => (
                <li
                  key={seat.bookingId}
                  className="flex items-center justify-between gap-3 py-2 first:pt-0 last:pb-0"
                >
                  <span className="text-sm">{seat.label}</span>
                  <SeatStatus seat={seat} />
                </li>
              ))}
            </ul>
          </CardContent>
        </Card>
      )}
    </div>
  )
}
