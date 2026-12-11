import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { money } from '../../lib/analyticsFormat'
import type { CouponBreakdown } from '../../types/analytics'

export function CouponsCard({
  coupons,
  showEvent,
}: {
  coupons: CouponBreakdown[]
  showEvent: boolean
}) {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Promo codes</CardTitle>
        <p className="text-xs text-muted-foreground">Paid redemptions · all time</p>
      </CardHeader>
      <CardContent>
        {coupons.length === 0 ? (
          <p className="py-6 text-sm text-muted-foreground">No promo codes yet.</p>
        ) : (
          <ul className="flex flex-col gap-3">
            {coupons.map((coupon) => (
              <li key={coupon.couponId} className="flex items-center gap-3">
                <div className="min-w-0 flex-1">
                  <p className="text-sm font-medium">
                    <span className="font-mono">{coupon.code}</span>
                    <span className="ml-2 text-xs font-normal text-muted-foreground">
                      {coupon.discountType === 'PERCENT'
                        ? `${coupon.value}% off`
                        : `${money(coupon.value)} off`}
                    </span>
                  </p>
                  {showEvent && (
                    <p className="truncate text-xs text-muted-foreground">{coupon.eventName}</p>
                  )}
                </div>
                <div className="text-right text-sm">
                  <p className="font-medium tabular-nums">
                    {coupon.used} / {coupon.maxUses} used
                  </p>
                  <p className="text-xs text-muted-foreground tabular-nums">
                    {money(coupon.discountCents)} off
                  </p>
                </div>
              </li>
            ))}
          </ul>
        )}
      </CardContent>
    </Card>
  )
}
