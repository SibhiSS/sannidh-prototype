'use client'
import Image from 'next/image'
import Link from 'next/link'
import {
  ArrowLeft,
  BookOpenText,
  CalendarBlank,
  Car,
  CaretDown,
  CaretRight,
  Check,
  Clock,
  Confetti,
  CookingPot,
  Drop,
  FileText,
  FireSimple,
  Flower,
  Hammer,
  HandHeart,
  Heartbeat,
  House,
  Lightning,
  MagnifyingGlass,
  MapPin,
  Minus,
  MusicNotes,
  PawPrint,
  PersonSimpleWalk,
  Phone,
  Pill,
  Pipe,
  Plant,
  Plus,
  Printer,
  Receipt,
  Scissors,
  ShieldCheck,
  Stethoscope,
  SunHorizon,
  Tag,
  User,
  Wallet,
  X,
} from '@phosphor-icons/react'
import { usePathname, useRouter } from 'next/navigation'
import { useEffect, useRef, useState, type ReactNode } from 'react'
import { APP_NAME } from '@/lib/config'
import { useStore, useT, type Address } from '@/lib/store'
import Welcome from './welcome'

export const btn =
  'flex min-h-12 w-full items-center justify-center rounded-btn bg-primary px-4 py-2 text-center text-base font-bold text-white disabled:bg-line disabled:text-muted simple:min-h-14'
export const btn2 =
  'flex min-h-12 w-full items-center justify-center rounded-btn border-2 border-field bg-bg px-4 py-2 text-center text-base font-bold text-ink simple:min-h-14'
export const input =
  'w-full rounded-btn border-2 border-field bg-bg px-4 py-3 text-base text-ink focus:border-primary focus:outline-none'
// A bordered box (summaries, address cards), and a choice that is selected or not (radio-style buttons).
export const card = 'rounded-card border-2 border-line'
export const option = (on: boolean) =>
  `rounded-card border-2 text-left ${on ? 'border-primary bg-primary-tint text-ink' : 'border-line bg-bg'}`

// One icon set (Phosphor), one weight, everywhere.
const ICONS = {
  back: ArrowLeft,
  close: X,
  right: CaretRight,
  down: CaretDown,
  calendar: CalendarBlank,
  home: House,
  list: Receipt,
  user: User,
  pin: MapPin,
  check: Check,
  phone: Phone,
  shield: ShieldCheck,
  tag: Tag,
  wallet: Wallet,
  search: MagnifyingGlass,
  sunrise: SunHorizon,
  pipe: Pipe,
  lightning: Lightning,
  hammer: Hammer,
  clock: Clock,
  plus: Plus,
  minus: Minus,
  scissors: Scissors,
  massage: HandHeart,
  walk: PersonSimpleWalk,
  cooking: CookingPot,
  paw: PawPrint,
  plant: Plant,
  car: Car,
  file: FileText,
  printer: Printer,
  music: MusicNotes,
  fire: FireSimple,
  book: BookOpenText,
  flower: Flower,
  confetti: Confetti,
  heartbeat: Heartbeat,
  steth: Stethoscope,
  drop: Drop,
  pill: Pill,
}
export type IconName = keyof typeof ICONS
export function Icon({ d, className = 'size-6' }: { d: IconName; className?: string }) {
  const C = ICONS[d]
  return <C className={className} weight="bold" aria-hidden />
}

// Photo cropped to fill its box (credits in public/assets/CREDITS.md).
export function Photo({ src, className = '', sizes = '96px' }: { src: string; className?: string; sizes?: string }) {
  return (
    <span className={`relative block shrink-0 overflow-hidden border-hair border-line bg-bg ${className}`}>
      <Image src={src} alt="" fill sizes={sizes} className="object-cover" />
    </span>
  )
}

// Brand files are cut from the logo artwork (white and orange on black), so they sit on dark backgrounds only.
const BRAND = '/images/brand/'
export function Wordmark({ className = 'h-6 w-auto' }: { className?: string }) {
  return <Image src={BRAND + 'wordmark.webp'} alt={APP_NAME} width={720} height={116} unoptimized className={className} />
}

// Launch splash. Plain CSS keyframes (app/globals.css), so it plays from the server HTML and never replays on client navigation.
function Splash() {
  return (
    <div aria-hidden className="splash fixed inset-0 z-50 grid place-items-center bg-black">
      <div className="splash-logo relative w-[min(76vw,320px)]">
        <Image src={BRAND + 'wordmark-mark.webp'} alt="" width={720} height={116} unoptimized preload className="splash-mark h-auto w-full" />
        <Image src={BRAND + 'wordmark-text.webp'} alt="" width={720} height={116} unoptimized preload className="splash-text absolute inset-0 h-auto w-full" />
      </div>
    </div>
  )
}

// Add button that turns into − n + once added. Same control for packages and grocery items.
export function Stepper({ n, name, onChange, className = '' }: { n: number; name: string; onChange: (n: number) => void; className?: string }) {
  const t = useT()
  const box = `flex h-10 w-28 shrink-0 items-center rounded-btn simple:h-12 ${className}`
  if (n === 0)
    return (
      <button onClick={() => onChange(1)} className={`${box} justify-center gap-1 border-2 border-primary bg-bg text-meta font-extrabold tracking-wide text-primary uppercase`}>
        <Icon d="plus" className="size-4" /> {t('Add')}
      </button>
    )
  return (
    <div className={`${box} justify-between bg-primary text-white`}>
      <button aria-label={t('Less {name}', { name })} onClick={() => onChange(n - 1)} className="grid h-full w-10 place-items-center">
        <Icon d="minus" className="size-5" />
      </button>
      <span className="text-card" aria-live="polite">
        {n}
      </span>
      <button aria-label={t('More {name}', { name })} onClick={() => onChange(n + 1)} className="grid h-full w-10 place-items-center">
        <Icon d="plus" className="size-5" />
      </button>
    </div>
  )
}

const TABS = [
  { href: '/', label: 'Home', icon: 'home' },
  { href: '/orders', label: 'My orders', icon: 'list' },
  { href: '/profile', label: 'Profile', icon: 'user' },
] as const

export function Shell({ children }: { children: ReactNode }) {
  const { ready, joined } = useStore()
  const t = useT()
  const path = usePathname()
  const router = useRouter()
  const taps = useRef<number[]>([])
  // Hidden way in for the team: tap the Profile tab 10 times within 5 seconds.
  const profileTap = (e: { preventDefault: () => void }) => {
    const now = Date.now()
    taps.current = [...taps.current.filter((x) => now - x < 5000), now]
    if (taps.current.length < 10) return
    taps.current = []
    e.preventDefault()
    router.push('/admin')
  }
  // The admin dashboard is a desktop page with its own sign-in: no phone frame, no resident signup.
  if (path.startsWith('/admin')) return <>{children}</>
  const gated = !ready || !joined
  const showNav = !gated && TABS.some((t) => t.href === path)
  return (
    <div className={`mx-auto min-h-dvh max-w-md bg-bg ${showNav ? 'pb-nav' : ''}`}>
      <Splash />
      {ready && !joined && <Welcome />}
      {/* Hidden, not removed: Next needs the page segment rendered. */}
      <div hidden={gated}>{children}</div>
      {showNav && (
        <nav className="fixed inset-x-0 bottom-0 z-30 mx-auto max-w-md border-t-hair border-line bg-bg pb-[env(safe-area-inset-bottom)]">
          <div className="flex h-(--nav-h)">
            {TABS.map((tab) => (
              <Link
                key={tab.href}
                href={tab.href}
                onClick={tab.href === '/profile' ? profileTap : undefined}
                aria-current={path === tab.href ? 'page' : undefined}
                className={`relative flex flex-1 flex-col items-center justify-center gap-1 text-center text-meta leading-tight ${path === tab.href ? 'font-extrabold text-ink' : 'font-semibold text-muted'}`}
              >
                {path === tab.href && <span className="absolute top-0 h-1 w-10 rounded-b-full bg-accent" aria-hidden />}
                <Icon d={tab.icon} className="size-6" />
                {t(tab.label)}
              </Link>
            ))}
          </div>
        </nav>
      )}
    </div>
  )
}

export function SimpleToggle({ dark }: { dark?: boolean }) {
  const { simple, setSimple } = useStore()
  const t = useT()
  return (
    <button
      role="switch"
      aria-checked={simple}
      onClick={() => setSimple(!simple)}
      className={`flex h-11 shrink-0 items-center gap-2 text-meta font-bold simple:h-12 ${dark ? 'text-white' : 'text-ink'}`}
    >
      <span className={`flex h-8 items-center gap-2 rounded-full px-3 simple:h-9 ${dark ? 'bg-white/15' : 'bg-tile'}`}>
        {t('Simple mode')}
        <span className={`relative h-4 w-7 rounded-full transition-colors simple:h-5 simple:w-9 ${simple ? 'bg-accent' : dark ? 'bg-white/35' : 'bg-line'}`}>
          <span
            className={`absolute top-0.5 size-3 rounded-full transition-[left] simple:size-4 ${simple ? 'left-3.5 bg-primary simple:left-4.5' : 'left-0.5 bg-white'}`}
          />
        </span>
      </span>
    </button>
  )
}

// Both names are always shown in their own script, so either reader can find theirs.
export function LanguageToggle() {
  const { lang, update } = useStore()
  return (
    <div role="radiogroup" aria-label="Language / மொழி" className="grid grid-cols-2 gap-2">
      {(['en', 'ta'] as const).map((l) => (
        <button
          key={l}
          role="radio"
          aria-checked={lang === l}
          onClick={() => update({ lang: l })}
          className={`min-h-12 rounded-btn border-2 text-base font-bold ${lang === l ? 'border-primary bg-primary-tint text-primary' : 'border-field'}`}
        >
          {l === 'en' ? 'English' : 'தமிழ்'}
        </button>
      ))}
    </div>
  )
}

export function TabHeader({ title }: { title: string }) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-x-3 px-4 pt-[calc(12px+env(safe-area-inset-top))] pb-3">
      <h1 className="text-display">{title}</h1>
      <SimpleToggle />
    </div>
  )
}

// bar: optional row (category chips) that stays pinned under the title.
export function Screen({ title, children, footer, back = '/', bar }: { title: string; children: ReactNode; footer?: ReactNode; back?: string; bar?: ReactNode }) {
  const router = useRouter()
  const t = useT()
  return (
    <div className="flex min-h-dvh flex-col">
      <header className="sticky top-0 z-10 border-b-hair border-line bg-bg pt-[calc(4px+env(safe-area-inset-top))]">
        <div className="flex items-center gap-1 px-2 pb-1">
        <button
          aria-label={t('Back')}
          onClick={() => (history.length > 1 ? router.back() : router.push(back))}
          className="grid size-12 place-items-center rounded-full active:bg-tile"
        >
          <Icon d="back" />
        </button>
        <h1 className="line-clamp-2 flex-1 text-section">{title}</h1>
        </div>
        {bar}
      </header>
      <main className="flex-1 px-4 py-4">{children}</main>
      {footer && <div className="sticky bottom-0 z-10 border-t-hair border-line bg-bg px-4 pt-3 pb-[calc(12px+env(safe-area-inset-bottom))]">{footer}</div>}
    </div>
  )
}

// Bottom sheet on a native modal <dialog>: Escape, focus trap and an inert page behind come from the browser.
export function Sheet({ open, onClose, title, children }: { open: boolean; onClose: () => void; title: string; children: ReactNode }) {
  const t = useT()
  const ref = useRef<HTMLDialogElement>(null)
  useEffect(() => {
    const d = ref.current
    if (open && d && !d.open) d.showModal()
  }, [open])
  if (!open) return null
  return (
    <dialog
      ref={ref}
      aria-label={title}
      onCancel={(e) => {
        e.preventDefault() // Escape: let the parent close it, so its state stays in step
        onClose()
      }}
      onClick={(e) => e.target === e.currentTarget && onClose()} // tap on the dimmed backdrop
      className="sheet mx-auto mt-auto mb-0 max-h-[85dvh] w-full max-w-md overflow-y-auto rounded-t-[20px] bg-bg p-0 text-ink backdrop:bg-black/50"
    >
      <div className="px-4 pt-3 pb-[calc(24px+env(safe-area-inset-bottom))]">
        <div className="mx-auto mb-2 h-1 w-10 rounded-full bg-line" aria-hidden />
        <div className="mb-4 flex items-center gap-2">
          <h2 className="flex-1 text-section">{title}</h2>
          <button aria-label={t('Close')} onClick={onClose} className="-mr-2 grid size-12 shrink-0 place-items-center rounded-full bg-tile">
            <Icon d="close" />
          </button>
        </div>
        {children}
      </div>
    </dialog>
  )
}

// Small uppercase chip that sits on a tile photo ("60 MINS").
export function Chip({ children }: { children: ReactNode }) {
  return (
    <span className="inline-block rounded-lg bg-accent px-2 py-1 text-chip font-extrabold tracking-wide text-black uppercase">
      {children}
    </span>
  )
}

type TileProps = { label: string; image?: string; icon?: IconName; chip?: string; href?: string; onClick?: () => void; className?: string; cover?: boolean }
// Service tile: pale neutral square with a cut-out photo (or an icon), chip on the photo, label below.
export function Tile({ label, image, icon, chip, href, onClick, className = '', cover }: TileProps) {
  const body = (
    <>
      <span className="relative block aspect-square w-full overflow-hidden rounded-card bg-tile">
        {image && <Image src={image} alt="" fill sizes="(max-width: 448px) 45vw, 200px" className={cover ? 'object-cover' : 'object-contain p-1.5'} />}
        {icon && (
          <span className="absolute inset-0 grid place-items-center text-primary">
            <Icon d={icon} className="size-1/3" />
          </span>
        )}
        {chip && (
          <span className="absolute bottom-1.5 left-1.5 max-w-[calc(100%-12px)] truncate">
            <Chip>{chip}</Chip>
          </span>
        )}
      </span>
      <span className="mt-2 line-clamp-2 text-label font-semibold text-ink">{label}</span>
    </>
  )
  const cls = `flex min-h-12 flex-col text-left active:opacity-70 ${className}`
  return href ? (
    <Link href={href} className={cls}>
      {body}
    </Link>
  ) : (
    <button onClick={onClick} className={cls}>
      {body}
    </button>
  )
}

// Short place name from an address: "Flat 3B, Lakshmi Apartments, ..." -> "Lakshmi Apartments".
export function placeName(a: Address) {
  const part = a.text
    .split(',')
    .map((s) => s.trim())
    .find((s) => /[a-z]{3}/i.test(s) && !/^(flat|no\.?|door|plot|#)\b/i.test(s) && !/^[A-Z]?-?\d/.test(s))
  return part ?? a.label
}

// Person/address switcher. `header` = big line in the black home header; otherwise a compact row.
export function OrderingFor({ header }: { header?: boolean }) {
  const { selected, targets, update, simple } = useStore()
  // Simple mode offers a switch only when there is a second address to switch to.
  const fixed = simple && targets.length < 2
  const [open, setOpen] = useState(false)
  const t = useT()
  if (!selected)
    return (
      <Link href="/profile" className={`block rounded-card border border-dashed p-3 text-center font-bold ${header ? 'border-white/50 text-white' : 'border-line'}`}>
        {t('Add your address to start')}
      </Link>
    )
  const body = header ? (
    <span className="min-w-0 flex-1">
      <span className="block text-meta font-semibold text-white/80">{t('Deliver to')}</span>
      <span className="flex items-center gap-1 text-section text-white">
        <span className="line-clamp-2">
          {t(selected.address.label)} · {placeName(selected.address)}
        </span>
        {!fixed && <Icon d="down" className="size-5 shrink-0" />}
      </span>
    </span>
  ) : (
    <>
      <Icon d="pin" className="size-5 shrink-0 text-primary" />
      <span className="min-w-0 flex-1">
        <span className="block text-meta text-muted">{t('Deliver to')}</span>
        <span className="block truncate text-card">{t(selected.address.label)}</span>
        <span className="block truncate text-meta text-muted">{selected.address.text}</span>
      </span>
      {!fixed && <Icon d="down" className="size-5" />}
    </>
  )
  if (fixed) return <div className="flex min-w-0 items-center gap-3">{body}</div>
  return (
    <>
      <button
        onClick={() => setOpen(true)}
        className={`flex w-full min-w-0 items-center gap-3 rounded-btn text-left ${header ? 'min-h-12' : 'p-2 active:bg-tile'}`}
      >
        {body}
      </button>
      <Sheet open={open} onClose={() => setOpen(false)} title={t('Which address?')}>
        <div className="space-y-2">
          {targets.map((x) => (
            <button
              key={x.address.id}
              onClick={() => {
                update({ selectedId: x.address.id })
                setOpen(false)
              }}
              className={`flex w-full items-center gap-3 p-3 ${option(x.address.id === selected.address.id)}`}
            >
              <Icon d="pin" className="size-5 shrink-0 text-primary" />
              <span className="min-w-0 flex-1">
                <span className="block text-card">{t(x.address.label)}</span>
                <span className="block truncate text-meta text-muted">{x.address.text}</span>
              </span>
            </button>
          ))}
        </div>
        <Link href="/profile" onClick={() => setOpen(false)} className="mt-3 block py-3 text-center font-bold text-primary underline">
          {t('Manage my addresses')}
        </Link>
      </Sheet>
    </>
  )
}
