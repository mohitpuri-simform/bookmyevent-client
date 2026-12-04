export type CouponDiscountType = 'PERCENT' | 'FIXED'

export interface Coupon {
  id: string
  eventId: string
  code: string
  discountType: CouponDiscountType
  /** PERCENT: 1-99. FIXED: cents off the whole purchase. */
  value: number
  maxUses: number
  perUserLimit: number
  active: boolean
  /** Redeemed uses plus checkouts currently in flight. */
  usedCount: number
  createdAt: string
}

export interface CouponPreview {
  code: string
  discountCents: number
  subtotalCents: number
  totalCents: number
}
