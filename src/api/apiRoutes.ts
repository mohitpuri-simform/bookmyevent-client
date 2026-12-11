export const apiRoutes = {
  auth: {
    register: '/auth/register',
    login: '/auth/login',
    refresh: '/auth/refresh',
    logout: '/auth/logout',
    me: '/auth/me',
    forgotPassword: '/auth/forgot-password',
    resetPassword: '/auth/reset-password',
  },
  profile: '/profile',
  events: {
    list: '/events',
    detail: (eventId: string) => `/events/${eventId}`,
    publish: (eventId: string) => `/events/${eventId}/publish`,
    unpublish: (eventId: string) => `/events/${eventId}/unpublish`,
    sections: (eventId: string) => `/events/${eventId}/sections`,
    section: (eventId: string, sectionId: string) => `/events/${eventId}/sections/${sectionId}`,
    reorderSections: (eventId: string) => `/events/${eventId}/sections/reorder`,
    hold: (eventId: string, seatId: string) => `/events/${eventId}/seats/${seatId}/hold`,
  },
  holds: {
    release: (holdId: string) => `/holds/${holdId}`,
  },
  checkout: {
    create: '/checkout',
    couponPreview: '/checkout/coupon-preview',
    status: (paymentIntentId: string) => `/checkout/${paymentIntentId}/status`,
  },
  me: {
    holds: '/me/holds',
    tickets: '/me/tickets',
    ticket: (ticketId: string) => `/me/tickets/${ticketId}`,
    bookings: '/me/bookings',
    booking: (bookingId: string) => `/me/bookings/${bookingId}`,
    cancelBooking: (bookingId: string) => `/me/bookings/${bookingId}/cancel`,
    cancellationPreview: (bookingId: string) => `/me/bookings/${bookingId}/cancellation-preview`,
  },
  support: {
    tickets: '/support/tickets',
  },
  organiser: {
    events: '/organiser/events',
    eventDetail: (eventId: string) => `/organiser/events/${eventId}`,
    eventBookings: (eventId: string) => `/organiser/events/${eventId}/bookings`,
    cancelEvent: (eventId: string) => `/organiser/events/${eventId}/cancel`,
    checkInTicket: (eventId: string, ticketRef: string) =>
      `/organiser/events/${eventId}/check-in/${encodeURIComponent(ticketRef)}`,
    checkIn: (eventId: string) => `/organiser/events/${eventId}/check-in`,
    coupons: (eventId: string) => `/organiser/events/${eventId}/coupons`,
    coupon: (eventId: string, couponId: string) =>
      `/organiser/events/${eventId}/coupons/${couponId}`,
    analytics: '/organiser/analytics',
    stripeConnect: '/organiser/stripe/connect',
    wallet: '/organiser/wallet',
    walletWithdraw: '/organiser/wallet/withdraw',
  },
} as const
