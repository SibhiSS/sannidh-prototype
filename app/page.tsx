'use client'
import Image from 'next/image'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { useMemo, useState, type ReactNode } from 'react'
import { BOOKABLE, CALL_NUMBER, COMING_SOON, GROCERY_ITEMS, REPAIR_TYPES, SERVICES, money, serviceImage, serviceName, startingPrice } from '@/lib/config'
import { useStore, useT, type Order } from '@/lib/store'
import Feedback from '@/components/feedback'
import { Chip, Icon, OrderingFor, Sheet, SimpleToggle, Tile, Wordmark, type IconName } from '@/components/ui'

// Extra words people might type for each bookable service.
const EXTRA_WORDS: Record<string, string> = {
  cleaning: 'clean maid sweep mop deep',
  laundry: 'wash iron clothes dhobi',
  ac: 'air conditioner cooling technician',
  pest: 'cockroach insects mosquito termite rat',
  health: 'doctor nurse physio physiotherapy bp sugar blood test vitals checkup medicine pharmacy',
}

// What the search box can open. Plain keyword match, no backend. A function, so prices are the current rates.
const shortcuts = () => [
  ...REPAIR_TYPES.map((r) => ({ label: r.name, sub: 'Home repairs · {p} visit', price: money(r.visit), href: `/repairs/${r.key}`, words: `${r.name} ${r.key} repair ${r.issues.join(' ')} plumber electrician carpenter` })),
  { label: 'Groceries & vegetables', sub: 'Delivered by 8 AM', price: '', href: '/groceries', words: `groceries vegetables grocery ${GROCERY_ITEMS.map((i) => i.name).join(' ')}` },
  { label: 'Book a ride', sub: 'Auto, Mini, Sedan, SUV', price: '', href: '/ride', words: 'ride auto cab taxi car sedan suv mini' },
  ...BOOKABLE.map((b) => ({ label: b.name, sub: 'From {p}', price: money(startingPrice(b)), href: `/book/${b.key}`, words: `${b.name} ${b.options.map((o) => o.name + ' ' + o.packs.map((p) => p.name).join(' ')).join(' ')} ${EXTRA_WORDS[b.key] ?? ''}` })),
  ...COMING_SOON.flatMap((g) => g.items.map((i) => ({ label: i.name, sub: 'Coming soon', price: '', href: '', words: i.name }))),
]

function SearchBar() {
  const router = useRouter()
  const t = useT()
  const [q, setQ] = useState('')
  const results = useMemo(() => {
    const words = q.trim().toLowerCase().split(/\s+/).filter(Boolean)
    if (!words.length) return []
    // English words and the on-screen (possibly Tamil) name both match.
    return shortcuts().filter((s) => words.every((w) => `${s.words} ${t(s.label)}`.toLowerCase().includes(w)))
  }, [q, t])

  return (
    <div className="relative mt-3 simple:hidden">
      <form
        role="search"
        onSubmit={(e) => {
          e.preventDefault()
          const first = results.find((r) => r.href)
          if (first) router.push(first.href)
        }}
        className="flex h-12 items-center gap-3 rounded-full bg-white px-4 text-ink focus-within:ring-4 focus-within:ring-accent"
      >
        <Icon d="search" className="size-5 shrink-0" />
        <input
          type="search"
          value={q}
          onChange={(e) => setQ(e.target.value)}
          placeholder={t('Search, like plumber')}
          aria-label={t('Search services')}
          className="h-full min-w-0 flex-1 bg-transparent text-base text-ink placeholder:text-muted focus:outline-none"
        />
      </form>
      {q.trim() && (
        <ul className="absolute inset-x-0 top-full z-30 mt-2 max-h-[60dvh] overflow-y-auto rounded-card bg-bg text-ink shadow-xl">
          {results.length === 0 ? (
            <li className="px-4 py-3 text-meta text-muted">{t('No match. Try plumber, milk or auto.')}</li>
          ) : (
            results.map((r) => (
              <li key={r.label}>
                {r.href ? (
                  <Link href={r.href} className="flex min-h-12 flex-col justify-center border-b-hair border-line px-4 py-2 active:bg-tile">
                    <span className="text-card">{t(r.label)}</span>
                    <span className="text-meta text-muted">{t(r.sub, { p: r.price })}</span>
                  </Link>
                ) : (
                  <div className="flex min-h-12 flex-col justify-center border-b-hair border-line px-4 py-2">
                    <span className="text-card text-muted">{t(r.label)}</span>
                    <span className="text-meta text-muted">{t(r.sub)}</span>
                  </div>
                )}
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
  const t = useT()
  const o = orders.find((x) => x.status === 'sent' || x.status === 'confirmed')
  if (!o) return null
  return (
    <Link href="/orders" className="mt-3 flex min-h-12 items-center gap-3 rounded-card bg-white/10 px-4 py-2 text-meta font-semibold text-white">
      <span className="relative flex size-3 shrink-0" aria-hidden>
        <span className="absolute inset-0 animate-ping rounded-full bg-accent motion-reduce:hidden" />
        <span className="relative size-3 rounded-full bg-accent" />
      </span>
      <span className="line-clamp-2 min-w-0 flex-1">
        {t(o.title)} · {t(!o.saved ? 'Not sent yet' : o.status === 'sent' ? 'Request sent' : 'Confirmed')}
      </span>
      <Icon d="right" className="size-4 shrink-0" />
    </Link>
  )
}

// Black band: the logo artwork is cut for dark backgrounds.
function Header() {
  const t = useT()
  return (
    <header className="relative z-20 rounded-b-[28px] bg-black px-4 pt-[calc(10px+env(safe-area-inset-top))] pb-5 text-white">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <Wordmark className="h-5 w-auto simple:h-6" />
        <div className="flex items-center">
          <SimpleToggle dark />
          <a href={`tel:${CALL_NUMBER}`} aria-label={t('Call us')} className="grid size-12 place-items-center rounded-full active:bg-white/10">
            <Icon d="phone" className="size-6" />
          </a>
        </div>
      </div>
      <div className="mt-2">
        <OrderingFor header />
      </div>
      <SearchBar />
      <ActiveOrder />
    </header>
  )
}

// Large tile for the two daily services: name top-left, cut-out photo bottom-right.
function BigTile({ label, image, chip, href }: { label: string; image: string; chip?: string; href: string }) {
  return (
    <Link href={href} className="relative flex h-36 flex-col items-start overflow-hidden rounded-card bg-tile p-3 active:opacity-80 simple:h-44">
      <span className="relative z-[1] text-card leading-tight">{label}</span>
      {chip && <span className="relative z-[1] mt-2"><Chip>{chip}</Chip></span>}
      <span className="absolute -right-3 -bottom-3 size-28 simple:size-32">
        <Image src={image} alt="" fill sizes="144px" className="object-contain" />
      </span>
    </Link>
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

// Second line of a Book again card. Groceries show an item count; package services show the first
// package ("Kitchen deep clean +1 more"); repairs show the problem. It never repeats the service name.
const cardTitle = (o: Order, t: ReturnType<typeof useT>) => {
  if (o.service === 'groceries') return t('{n} items', { n: Object.keys(o.details).filter((k) => k !== 'Delivery').length })
  if (o.service !== 'repairs' && o.details.Request) return o.details.Request
  if (BOOKABLE.some((b) => b.key === o.service) && o.bill?.length) {
    const first = o.bill[0].label.replace(/ × \d+$/, '')
    return o.bill.length > 1 ? `${t(first)} +${o.bill.length - 1}` : t(first)
  }
  return t(o.title)
}

// Groceries and rides are the daily ones, so they get the big tiles.
const isBig = (k: string) => k === 'groceries' || k === 'ride'
const BIG = SERVICES.filter((s) => isBig(s.key))
const SMALL = SERVICES.filter((s) => !isBig(s.key))

const SOON_ICON: Record<string, IconName> = {
  scissors: 'scissors', massage: 'massage', walk: 'walk', cooking: 'cooking', paw: 'paw', plant: 'plant', car: 'car', file: 'file', printer: 'printer',
  music: 'music', fire: 'fire', book: 'book', flower: 'flower', confetti: 'confetti', heartbeat: 'heartbeat', steth: 'steth', drop: 'drop', pill: 'pill',
}


export default function Home() {
  const { orders, setRepeat } = useStore()
  const t = useT()
  const [repairs, setRepairs] = useState(false)

  return (
    <>
      <Header />

      <main className="pb-6">
        {/* Above the tiles, so it is on the first screen without scrolling. */}
        <div className="hidden px-4 pt-5 simple:block">
          <a href={`tel:${CALL_NUMBER}`} className="flex min-h-14 w-full items-center justify-center gap-3 rounded-card bg-accent px-4 text-section text-black">
            <Icon d="phone" className="size-6" /> {t('Call us to book')}
          </a>
        </div>

        <section className="px-4 pt-5">
          <h2 className="mb-3 text-section">{t('Services')}</h2>
          <div className="grid grid-cols-2 gap-3">
            {BIG.map((s) => (
              <BigTile key={s.key} label={t(s.name)} image={s.image} chip={'eta' in s ? t(s.eta) : undefined} href={s.href!} />
            ))}
          </div>
          <div className="mt-4 grid grid-cols-3 gap-x-3 gap-y-4">
            {SMALL.map((s) => (
              <Tile key={s.key} image={s.image} label={t(s.name)} href={s.href ?? undefined} onClick={s.href ? undefined : () => setRepairs(true)} />
            ))}
          </div>
        </section>

        <Link href="/repairs/plumbing" className="mx-4 mt-6 flex min-h-32 overflow-hidden rounded-card bg-accent text-black active:opacity-90 simple:hidden">
          <span className="flex flex-1 flex-col items-start justify-center p-4">
            <span className="text-section">{t('Plumber or electrician at your door')}</span>
            <span className="mt-1 text-meta font-semibold">{t('Visit from {p}', { p: money(Math.min(...REPAIR_TYPES.map((r) => r.visit))) })}</span>
            <span className="mt-3 inline-flex h-9 items-center gap-1 rounded-full bg-black px-4 text-meta font-bold text-white">
              {t('Book')} <Icon d="right" className="size-4" />
            </span>
          </span>
          <span className="relative w-[38%] shrink-0">
            <Image src="/images/options/repair-plumbing.webp" alt="" fill sizes="160px" className="object-cover" />
          </span>
        </Link>

        {orders.length > 0 && (
          <Section title={t('Book again')} className="simple:hidden">
            <div className="no-scrollbar flex gap-3 overflow-x-auto px-4 pb-1">
              {orders.slice(0, 6).map((o) => (
                <Link
                  key={o.id}
                  href={o.href}
                  onClick={() => setRepeat(o)}
                  className="flex w-60 shrink-0 flex-col rounded-card border-2 border-line p-3 active:bg-tile"
                >
                  <span className="flex items-center gap-3">
                    <span className="relative size-14 shrink-0 overflow-hidden rounded-btn bg-tile">
                      <Image src={serviceImage(o.service)} alt="" fill sizes="64px" className="object-contain p-1" />
                    </span>
                    <span className="min-w-0">
                      <span className="block truncate text-meta text-muted">{t(serviceName(o.service))}</span>
                      {/* line-clamp wraps at word boundaries, so text is never cut mid-word */}
                      <span className="line-clamp-2 text-card">{cardTitle(o, t)}</span>
                      <span className="block truncate text-meta text-muted">{t(o.address.label)}</span>
                    </span>
                  </span>
                  <span className="mt-3 flex h-10 items-center justify-center rounded-btn bg-primary text-meta font-bold text-white">{t('Book')}</span>
                </Link>
              ))}
            </div>
          </Section>
        )}

        <div className="mt-6 px-4">
          <Feedback />
        </div>

        <section className="mt-8 px-4 simple:hidden">
          <h2 className="text-section">{t('Coming soon')}</h2>
          <p className="mt-1 mb-4 text-meta text-muted">{t('More services are on the way. These cannot be booked yet.')}</p>
          <div className="space-y-5">
            {COMING_SOON.map((g) => (
              <div key={g.group}>
                <h3 className="mb-2 text-meta font-bold text-ink">{t(g.group)}</h3>
                <ul className="grid grid-cols-3 gap-x-3 gap-y-3">
                  {g.items.map((i) => (
                    <li key={i.name} className="flex flex-col items-center text-center">
                      <span className="grid h-14 w-full place-items-center rounded-card bg-tile text-muted">
                        <Icon d={SOON_ICON[i.icon]} className="size-6" />
                      </span>
                      <span className="mt-1.5 line-clamp-3 text-meta text-muted">{t(i.name)}</span>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </section>
      </main>

      <Sheet open={repairs} onClose={() => setRepairs(false)} title={t('Home repairs')}>
        <div className="grid grid-cols-3 gap-3">
          {REPAIR_TYPES.map((r) => (
            <Tile key={r.key} cover image={r.image} label={t(r.name)} chip={t('{p} visit', { p: money(r.visit) })} href={`/repairs/${r.key}`} />
          ))}
        </div>
      </Sheet>
    </>
  )
}
