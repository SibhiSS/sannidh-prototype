'use client'
import Image from 'next/image'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { useEffect, useMemo, useState, type ReactNode } from 'react'
import { APP_NAME, BOOKABLE, CALL_NUMBER, COMING_SOON, GROCERY_ITEMS, REPAIR_TYPES, SERVICES, money, serviceImage, serviceName } from '@/lib/config'
import { useStore, type Order } from '@/lib/store'
import { Avatar, Icon, OrderingFor, Sheet, SimpleToggle, Tile, addBtn, type IconName } from '@/components/ui'

const HINTS = ['plumber', 'vegetables', 'auto ride', 'AC service', 'house cleaning']

// Extra words people might type for each bookable service.
const EXTRA_WORDS: Record<string, string> = {
  cleaning: 'clean maid sweep mop deep',
  laundry: 'wash iron clothes dhobi',
  ac: 'air conditioner cooling technician',
  pest: 'cockroach insects mosquito termite rat',
}

// What the search box can open. Plain keyword match, no backend.
const SHORTCUTS = [
  ...REPAIR_TYPES.map((t) => ({ label: t.name, sub: `Home repairs · ₹${t.visit} visit`, href: `/repairs/${t.key}`, words: `${t.name} ${t.key} repair ${t.issues.join(' ')} plumber electrician carpenter` })),
  { label: 'Groceries & vegetables', sub: 'Delivered by 8 AM', href: '/groceries', words: `groceries vegetables grocery ${GROCERY_ITEMS.map((i) => i.name).join(' ')}` },
  { label: 'Book a ride', sub: 'Auto, Mini, Sedan, SUV', href: '/ride', words: 'ride auto cab taxi car sedan suv mini' },
  ...BOOKABLE.map((b) => ({ label: b.name, sub: `${b.charge.label} ${money(b.charge.amount)}`, href: `/book/${b.key}`, words: `${b.name} ${b.issues.join(' ')} ${EXTRA_WORDS[b.key] ?? ''}` })),
]

function SearchBar() {
  const router = useRouter()
  const [hint, setHint] = useState(0)
  const [q, setQ] = useState('')
  useEffect(() => {
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const t = setInterval(() => setHint((h) => (h + 1) % HINTS.length), 2500)
    return () => clearInterval(t)
  }, [])
  const results = useMemo(() => {
    const words = q.trim().toLowerCase().split(/\s+/).filter(Boolean)
    if (!words.length) return []
    return SHORTCUTS.filter((s) => words.every((w) => s.words.toLowerCase().includes(w)))
  }, [q])

  return (
    <div className="sticky top-0 z-20 bg-bg px-4 pt-2 pb-3 simple:hidden">
      <form
        role="search"
        onSubmit={(e) => {
          e.preventDefault()
          if (results[0]) router.push(results[0].href)
        }}
        className="flex h-12 items-center gap-2 rounded-card border-hair border-line bg-bg px-3"
      >
        <Icon d="search" className="size-5 shrink-0 text-muted" />
        <input
          type="search"
          value={q}
          onChange={(e) => setQ(e.target.value)}
          placeholder={`Search '${HINTS[hint]}'`}
          aria-label="Search services"
          className="h-full min-w-0 flex-1 bg-transparent text-[14px] text-ink placeholder:text-muted focus:outline-none"
        />
      </form>
      {q.trim() && (
        <ul className="absolute inset-x-4 top-full z-20 -mt-1 overflow-hidden rounded-card border-hair border-line bg-bg shadow-hair">
          {results.length === 0 ? (
            <li className="px-4 py-3 text-meta text-muted">No match. Try plumber, milk or auto.</li>
          ) : (
            results.map((r) => (
              <li key={r.href}>
                <Link href={r.href} className="flex min-h-12 flex-col justify-center border-b-hair border-line px-4 py-2 last:border-b-0">
                  <span className="text-card">{r.label}</span>
                  <span className="text-meta text-muted">{r.sub}</span>
                </Link>
              </li>
            ))
          )}
        </ul>
      )}
    </div>
  )
}

// One line from real data: the most recent order that is still on its way.
function ActiveOrder() {
  const { orders } = useStore()
  const o = orders.find((x) => x.status === 'sent' || x.status === 'confirmed')
  if (!o) return null
  return (
    <Link href="/orders" className="mt-3 flex min-h-10 items-center gap-2 rounded-full bg-white/15 px-3 py-1.5 text-meta font-semibold text-white">
      <span className="line-clamp-2 min-w-0 flex-1">
        {o.title} for {o.forName || 'you'} · {o.status === 'sent' ? 'Request sent' : 'Confirmed'}
      </span>
      <Icon d="right" className="size-4 shrink-0" />
    </Link>
  )
}

function Header() {
  return (
    <header className="bg-linear-to-b from-primary from-[90%] to-bg px-4 pt-[calc(8px+env(safe-area-inset-top))] pb-9 text-white">
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <span className="text-[17px] font-extrabold tracking-tight">{APP_NAME}</span>
          <span className="rounded-full bg-white/20 px-2 py-0.5 text-chip font-extrabold tracking-wide uppercase">Demo</span>
        </div>
        <div className="flex items-center">
          <SimpleToggle dark />
          <a href={`tel:${CALL_NUMBER}`} aria-label="Call us" className="grid size-12 place-items-center rounded-full active:bg-white/10">
            <Icon d="phone" className="size-6" />
          </a>
          <Link href="/profile" aria-label="Profile" className="grid size-12 place-items-center rounded-full active:bg-white/10 simple:hidden">
            <Icon d="user" className="size-6" />
          </Link>
        </div>
      </div>
      <div className="mt-1">
        <OrderingFor header />
      </div>
      <ActiveOrder />
    </header>
  )
}

function Section({ title, children, className = '' }: { title: string; children: ReactNode; className?: string }) {
  return (
    <section className={`mt-6 ${className}`}>
      <h2 className="mb-3 px-4 text-section">{title}</h2>
      {children}
    </section>
  )
}

// Second line of a Book again card. Groceries show an item count, visit-style services show
// the request ("Not cooling"), so the card does not repeat the service name twice.
const cardTitle = (o: Order) =>
  o.service === 'groceries' ? `${Object.keys(o.details).filter((k) => k !== 'Delivery').length} items` : (o.details.Request ?? o.title)

const REPAIR_ICON: Record<string, IconName> = { pipe: 'pipe', lightning: 'lightning', hammer: 'hammer' }

export default function Home() {
  const { targets, selected, update, orders } = useStore()
  const [repairs, setRepairs] = useState(false)

  return (
    <>
      <Header />
      <SearchBar />

      <main className="pb-6">
        <section className="px-4 pt-1">
          <h2 className="sr-only">Services</h2>
          <div className="grid grid-cols-4 gap-x-2.5 gap-y-4 simple:grid-cols-2 simple:gap-4">
            {SERVICES.map((s) => (
              <Tile
                key={s.key}
                image={s.image}
                label={s.name}
                chip={s.eta}
                className={s.core ? '' : 'simple:hidden'}
                href={s.href ?? undefined}
                onClick={s.href ? undefined : () => setRepairs(true)}
              />
            ))}
          </div>
        </section>

        <div className="mt-6 hidden px-4 simple:block">
          <a href={`tel:${CALL_NUMBER}`} className="flex h-16 w-full items-center justify-center gap-3 rounded-card bg-primary text-xl font-extrabold text-white">
            <Icon d="phone" className="size-7" /> Call us to book
          </a>
        </div>

        <Link
          href="/repairs/plumbing"
          className="mx-4 mt-4 flex items-center gap-3 rounded-card bg-primary-tint p-4 simple:hidden"
        >
          <span className="grid size-10 shrink-0 place-items-center rounded-full bg-bg text-primary">
            <Icon d="pipe" className="size-5" />
          </span>
          <span className="min-w-0 flex-1">
            <span className="block text-card text-ink">Plumber or electrician at your door</span>
            <span className="block text-meta font-semibold text-primary">Visit from ₹199</span>
          </span>
          <Icon d="right" className="size-5 text-primary" />
        </Link>

        {targets.length > 1 && (
          <Section title="Order for family" className="simple:hidden">
            <div className="no-scrollbar flex gap-4 overflow-x-auto px-4 py-1">
              {targets.map((t) => {
                const on = t.address.id === selected?.address.id
                return (
                  <button
                    key={t.address.id}
                    onClick={() => update({ selectedId: t.address.id })}
                    aria-pressed={on}
                    className="flex w-16 shrink-0 flex-col items-center gap-1.5 text-center"
                  >
                    <span className={`rounded-full p-0.5 ${on ? 'ring-2 ring-primary' : ''}`}>
                      <Avatar name={t.name} />
                    </span>
                    <span className={`w-full truncate text-meta ${on ? 'font-bold text-primary' : 'font-semibold text-ink'}`}>{t.relation ?? 'Me'}</span>
                  </button>
                )
              })}
              <Link href="/family" className="flex w-16 shrink-0 flex-col items-center gap-1.5 text-center">
                <span className="rounded-full p-0.5">
                  <span className="grid size-14 place-items-center rounded-full border border-dashed border-line text-muted">
                    <span className="text-xl leading-none font-bold">+</span>
                  </span>
                </span>
                <span className="text-meta font-semibold text-ink">Add</span>
              </Link>
            </div>
          </Section>
        )}

        {orders.length > 0 && (
          <Section title="Book again" className="simple:hidden">
            <div className="no-scrollbar flex gap-3 overflow-x-auto px-4 pb-1">
              {orders.slice(0, 6).map((o) => (
                <div key={o.id} className="flex w-[148px] shrink-0 flex-col">
                  <Link href={o.href} className="relative block aspect-[4/3] overflow-hidden rounded-card bg-tile">
                    <Image src={serviceImage(o.service)} alt="" fill sizes="148px" className="object-contain p-2" />
                  </Link>
                  <p className="mt-2 truncate text-meta text-muted">{serviceName(o.service)}</p>
                  {/* line-clamp wraps at word boundaries, so text is never cut mid-word */}
                  <p className="line-clamp-2 min-h-[2lh] text-card">{cardTitle(o)}</p>
                  <p className="mt-0.5 line-clamp-2 text-meta text-muted">
                    For {o.forName || 'you'} · {o.address.label}
                  </p>
                  <div className="mt-auto flex justify-end pt-2">
                    <Link href={o.href} className={`${addBtn} h-8`}>
                      Book
                    </Link>
                  </div>
                </div>
              ))}
            </div>
          </Section>
        )}

        <p className="mt-6 px-4 text-[12px] text-muted">Coming soon: {COMING_SOON.join(', ')}</p>
      </main>

      <Sheet open={repairs} onClose={() => setRepairs(false)} title="Home repairs">
        <div className="grid grid-cols-3 gap-3 simple:grid-cols-2">
          {REPAIR_TYPES.map((t) => (
            <Tile key={t.key} icon={REPAIR_ICON[t.icon]} label={t.name} chip={`₹${t.visit} visit`} href={`/repairs/${t.key}`} />
          ))}
        </div>
      </Sheet>
    </>
  )
}
