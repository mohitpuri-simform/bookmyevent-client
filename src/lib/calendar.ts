/**
 * "Add to calendar" for an event. Events are scheduled by day (the backend
 * stores them at 00:00 UTC), so this makes an all-day entry. All-day end dates
 * are exclusive in both Google Calendar and iCalendar, hence the extra day.
 */
export interface CalendarEvent {
  id: string
  name: string
  date: string
  endDate: string
  location: string
  description?: string
}

const compact = (iso: string) => iso.slice(0, 10).replaceAll('-', '')

function dayAfter(iso: string): string {
  const d = new Date(iso)
  d.setUTCDate(d.getUTCDate() + 1)
  return compact(d.toISOString())
}

export function googleCalendarUrl(e: CalendarEvent): string {
  const params = new URLSearchParams({
    action: 'TEMPLATE',
    text: e.name,
    dates: `${compact(e.date)}/${dayAfter(e.endDate)}`,
    location: e.location,
    details: e.description ?? '',
  })
  return `https://calendar.google.com/calendar/render?${params.toString()}`
}

const escapeIcs = (s: string) =>
  s.replace(/\\/g, '\\\\').replace(/\n/g, '\\n').replace(/,/g, '\\,').replace(/;/g, '\;')

/** An .ics file, which Apple Calendar, Outlook and Google Calendar all import. */
export function buildIcs(e: CalendarEvent): string {
  const stamp = new Date().toISOString().replace(/[-:]/g, '').slice(0, 15) + 'Z'
  return [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//BookMyEvent//Tickets//EN',
    'BEGIN:VEVENT',
    `UID:${e.id}@bookmyevent`,
    `DTSTAMP:${stamp}`,
    `DTSTART;VALUE=DATE:${compact(e.date)}`,
    `DTEND;VALUE=DATE:${dayAfter(e.endDate)}`,
    `SUMMARY:${escapeIcs(e.name)}`,
    `LOCATION:${escapeIcs(e.location)}`,
    ...(e.description ? [`DESCRIPTION:${escapeIcs(e.description)}`] : []),
    'END:VEVENT',
    'END:VCALENDAR',
  ].join('\r\n')
}

export function downloadIcs(e: CalendarEvent): void {
  const url = URL.createObjectURL(new Blob([buildIcs(e)], { type: 'text/calendar' }))
  const a = document.createElement('a')
  a.href = url
  a.download = `${e.name.replace(/[^a-z0-9]+/gi, '-').toLowerCase()}.ics`
  a.click()
  URL.revokeObjectURL(url)
}
