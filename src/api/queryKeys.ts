export const queryKeys = {
  auth: {
    me: 'me',
    login: 'login',
    register: 'register',
    logout: 'logout',
    forgotPassword: 'forgot-password',
    resetPassword: 'reset-password',
  },
  profile: {
    update: 'update',
  },
  events: {
    list: 'events-list',
    myEvents: 'events-my',
    myEventDetail: 'events-my-detail',
    detail: 'events-detail',
    create: 'events-create',
    update: 'events-update',
    publish: 'events-publish',
    unpublish: 'events-unpublish',
    cancel: 'events-cancel',
  },
  sections: {
    list: 'sections-list',
    create: 'sections-create',
    update: 'sections-update',
    delete: 'sections-delete',
    reorder: 'sections-reorder',
  },
  holds: {
    hold: 'holds-hold',
    release: 'holds-release',
    mine: 'holds-mine',
  },
  checkIn: {
    lookup: 'check-in-lookup',
    submit: 'check-in-submit',
  },
  coupons: {
    list: 'coupons-list',
    create: 'coupons-create',
    update: 'coupons-update',
    preview: 'coupons-preview',
  },
  checkout: {
    create: 'checkout-create',
    status: 'checkout-status',
  },
  tickets: {
    mine: 'tickets-mine',
    mineDetail: 'tickets-mine-detail',
  },
  bookings: {
    mine: 'bookings-mine',
    mineDetail: 'bookings-mine-detail',
    organiser: 'bookings-organiser',
    cancel: 'bookings-cancel',
    cancellationPreview: 'bookings-cancellation-preview',
  },
  support: {
    createTicket: 'support-create-ticket',
  },
  analytics: {
    organiser: 'analytics-organiser',
  },
  wallet: {
    summary: 'wallet-summary',
    connect: 'wallet-connect',
    withdraw: 'wallet-withdraw',
  },
} as const
