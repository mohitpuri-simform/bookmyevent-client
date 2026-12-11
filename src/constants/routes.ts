export const routes = {
  home: '/',
  auth: {
    login: '/login',
    register: '/register',
    forgotPassword: '/forgot-password',
  },
  profile: '/profile',
  events: {
    list: '/events',
    detail: (eventId: string) => `/events/${eventId}`,
  },
  checkout: '/checkout',
  bookings: {
    list: '/bookings',
    detail: (bookingId: string) => `/bookings/${bookingId}`,
  },
  organizer: {
    events: '/organizer/events',
    createEvent: '/organizer/events/new',
    editEvent: (eventId: string) => `/organizer/events/${eventId}/edit`,
    eventSections: (eventId: string) => `/organizer/events/${eventId}/sections`,
    eventBookings: (eventId: string) => `/organizer/events/${eventId}/bookings`,
    eventCheckIn: (eventId: string) => `/organizer/events/${eventId}/check-in`,
    eventCoupons: (eventId: string) => `/organizer/events/${eventId}/coupons`,
    analytics: '/organizer/analytics',
    eventAnalytics: (eventId: string) => `/organizer/analytics?event=${eventId}`,
    wallet: '/organizer/wallet',
  },
} as const
