import { AlertTriangle, Loader2 } from 'lucide-react'
import { useState, type FormEvent } from 'react'
import { Link, useParams } from 'react-router-dom'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { routes } from '../../constants/routes'
import { useCouponsQuery } from '../../hooks/coupons/useCouponsQuery'
import { useCreateCouponMutation } from '../../hooks/coupons/useCreateCouponMutation'
import { useUpdateCouponMutation } from '../../hooks/coupons/useUpdateCouponMutation'
import { useMyEventQuery } from '../../hooks/events/useMyEventQuery'
import type { Coupon, CouponDiscountType } from '../../types/coupons'

const dollars = (cents: number) => `$${(cents / 100).toFixed(2)}`

function describeDiscount(c: Coupon) {
  return c.discountType === 'PERCENT' ? `${c.value}% off` : `${dollars(c.value)} off`
}

function CouponRow({ coupon, eventId }: { coupon: Coupon; eventId: string }) {
  const update = useUpdateCouponMutation(eventId)
  const exhausted = coupon.usedCount >= coupon.maxUses

  return (
    <li className="flex flex-wrap items-center justify-between gap-3 py-3 first:pt-0 last:pb-0">
      <div className="flex min-w-0 flex-col gap-0.5">
        <div className="flex items-center gap-2">
          <span className="font-mono text-base font-semibold tracking-wide">{coupon.code}</span>
          {!coupon.active && <Badge variant="secondary">Off</Badge>}
          {coupon.active && exhausted && <Badge variant="secondary">Used up</Badge>}
        </div>
        <p className="text-sm text-muted-foreground">
          {describeDiscount(coupon)} · {coupon.usedCount} of {coupon.maxUses} used ·{' '}
          {coupon.perUserLimit} per person
        </p>
      </div>
      <Button
        size="sm"
        variant="outline"
        disabled={update.isPending}
        onClick={() => update.mutate({ couponId: coupon.id, active: !coupon.active })}
      >
        {coupon.active ? 'Turn off' : 'Turn on'}
      </Button>
    </li>
  )
}

export function OrganizerCouponsPage() {
  const { eventId } = useParams<{ eventId: string }>()
  const { data: event, isLoading: isLoadingEvent, isError } = useMyEventQuery(eventId)
  const { data: coupons, isLoading } = useCouponsQuery(eventId)
  const createMutation = useCreateCouponMutation(eventId!)

  const [code, setCode] = useState('')
  const [type, setType] = useState<CouponDiscountType>('PERCENT')
  const [value, setValue] = useState('')
  const [maxUses, setMaxUses] = useState('')
  const [perUser, setPerUser] = useState('1')

  if (isLoadingEvent) {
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

  const amount = Number(value)
  const valid =
    /^[A-Za-z0-9_-]{3,20}$/.test(code.trim()) &&
    Number.isFinite(amount) &&
    (type === 'PERCENT'
      ? Number.isInteger(amount) && amount >= 1 && amount <= 99
      : Math.round(amount * 100) >= 1) &&
    Number.isInteger(Number(maxUses)) &&
    Number(maxUses) >= 1 &&
    Number.isInteger(Number(perUser)) &&
    Number(perUser) >= 1

  function onSubmit(e: FormEvent) {
    e.preventDefault()
    if (!valid) return
    createMutation.mutate(
      {
        code: code.trim(),
        discountType: type,
        value: type === 'PERCENT' ? amount : Math.round(amount * 100),
        maxUses: Number(maxUses),
        perUserLimit: Number(perUser),
      },
      {
        onSuccess: () => {
          setCode('')
          setValue('')
          setMaxUses('')
          setPerUser('1')
        },
      },
    )
  }

  return (
    <div className="mx-auto flex w-full max-w-2xl flex-1 flex-col gap-8 px-6 py-16">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">{event.name} — coupons</h1>
        <p className="text-sm text-muted-foreground">
          Buyers enter a code at checkout. Each paid checkout counts as one use, however many seats
          it has.{' '}
          <Link to={routes.organizer.eventSections(event.id)} className="underline">
            Back to event
          </Link>
        </p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>New coupon</CardTitle>
        </CardHeader>
        <CardContent>
          <form onSubmit={onSubmit} className="grid gap-4 sm:grid-cols-2">
            <div className="flex flex-col gap-1.5">
              <Label htmlFor="coupon-code">Code</Label>
              <Input
                id="coupon-code"
                value={code}
                onChange={(e) => setCode(e.target.value.toUpperCase())}
                placeholder="EARLYBIRD"
                maxLength={20}
                autoComplete="off"
              />
            </div>
            <div className="flex flex-col gap-1.5">
              <Label htmlFor="coupon-type">Discount type</Label>
              <select
                id="coupon-type"
                value={type}
                onChange={(e) => setType(e.target.value as CouponDiscountType)}
                className="h-8 rounded-lg border border-input bg-transparent px-2.5 text-sm"
              >
                <option value="PERCENT">Percentage</option>
                <option value="FIXED">Fixed amount ($)</option>
              </select>
            </div>
            <div className="flex flex-col gap-1.5">
              <Label htmlFor="coupon-value">
                {type === 'PERCENT' ? 'Percent off (1–99)' : 'Dollars off'}
              </Label>
              <Input
                id="coupon-value"
                type="number"
                inputMode="decimal"
                min={type === 'PERCENT' ? 1 : 0.01}
                max={type === 'PERCENT' ? 99 : undefined}
                step={type === 'PERCENT' ? 1 : 0.01}
                value={value}
                onChange={(e) => setValue(e.target.value)}
              />
            </div>
            <div className="flex flex-col gap-1.5">
              <Label htmlFor="coupon-max">Total uses allowed</Label>
              <Input
                id="coupon-max"
                type="number"
                min={1}
                step={1}
                value={maxUses}
                onChange={(e) => setMaxUses(e.target.value)}
              />
            </div>
            <div className="flex flex-col gap-1.5">
              <Label htmlFor="coupon-per-user">Uses per person</Label>
              <Input
                id="coupon-per-user"
                type="number"
                min={1}
                step={1}
                value={perUser}
                onChange={(e) => setPerUser(e.target.value)}
              />
            </div>
            <div className="flex items-end">
              <Button type="submit" disabled={!valid || createMutation.isPending}>
                {createMutation.isPending && <Loader2 className="animate-spin" />}
                Create coupon
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Your coupons</CardTitle>
        </CardHeader>
        <CardContent>
          {isLoading && <Loader2 className="size-5 animate-spin text-muted-foreground" />}
          {coupons && coupons.length === 0 && (
            <p className="text-sm text-muted-foreground">No coupons yet.</p>
          )}
          {coupons && coupons.length > 0 && (
            <ul className="flex flex-col divide-y divide-border">
              {coupons.map((c) => (
                <CouponRow key={c.id} coupon={c} eventId={event.id} />
              ))}
            </ul>
          )}
        </CardContent>
      </Card>
    </div>
  )
}
