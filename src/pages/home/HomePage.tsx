import { CalendarCheck, ShieldCheck, Ticket } from 'lucide-react'
import { Link } from 'react-router-dom'
import { Button } from '@/components/ui/button'
import { routes } from '../../constants/routes'

const HIGHLIGHTS = [
  {
    icon: Ticket,
    title: 'Seats held for you',
    description:
      'Pick a seat and it is reserved while you check out. Nobody else can take it from under you.',
  },
  {
    icon: ShieldCheck,
    title: 'Checkout through Stripe',
    description: 'Card details go straight to Stripe and never touch our servers.',
  },
  {
    icon: CalendarCheck,
    title: 'Every ticket in one place',
    description:
      'Buy several seats at once and get one ticket. Cancel any single seat later if plans change.',
  },
]

export function HomePage() {
  return (
    <div className="flex flex-1 flex-col">
      <section className="mx-auto flex w-full max-w-5xl flex-1 flex-col justify-center gap-8 px-6 pt-24 pb-20 sm:pt-32">
        <h1 className="max-w-3xl text-4xl font-semibold sm:text-6xl">
          Find the night out, then take the seat you want.
        </h1>
        <p className="max-w-xl text-lg text-muted-foreground">
          Browse events, hold your favourite seat on the map, and pay securely. Your ticket is
          waiting in your account the moment payment clears.
        </p>
        <div className="flex flex-wrap items-center gap-3">
          <Button size="lg" asChild>
            <Link to={routes.events.list}>Browse events</Link>
          </Button>
          <Button size="lg" variant="ghost" asChild>
            <Link to={routes.auth.register}>Create an account</Link>
          </Button>
        </div>
      </section>

      <section className="border-t border-border">
        <dl className="mx-auto grid w-full max-w-5xl gap-x-12 gap-y-10 px-6 py-14 sm:grid-cols-3">
          {HIGHLIGHTS.map(({ icon: Icon, title, description }) => (
            <div key={title} className="flex flex-col gap-2">
              <dt className="flex items-center gap-2 font-heading text-base font-semibold">
                <Icon className="size-4 text-primary" aria-hidden />
                {title}
              </dt>
              <dd className="max-w-[34ch] text-sm text-muted-foreground">{description}</dd>
            </div>
          ))}
        </dl>
      </section>
    </div>
  )
}
