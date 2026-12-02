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
  UsersThree,
  Wallet,
  X,
} from '@phosphor-icons/react'
import { usePathname, useRouter } from 'next/navigation'
import { useState, type ReactNode } from 'react'
import { useStore, type Address } from '@/lib/store'

export const btn =
  'flex h-14 w-full items-center justify-center rounded-btn bg-primary px-4 text-base font-bold text-white disabled:bg-line disabled:text-muted simple:h-16 simple:text-lg'
export const btn2 =
  'flex h-14 w-full items-center justify-center rounded-btn border-hair border-line bg-bg px-4 text-base font-bold text-ink simple:h-16 simple:text-lg'
export const input =
  'w-full rounded-btn border-hair border-line bg-bg px-4 py-3 text-base text-ink focus:border-primary focus:outline-none'
// Blinkit-style outlined action (ADD / BOOK).
export const addBtn =
  'inline-flex items-center justify-center rounded-btn border border-primary bg-primary-tint px-4 text-[12px] font-extrabold uppercase tracking-wide text-primary'

// One icon set (Phosphor), one weight, everywhere.
const ICONS = {
  back: ArrowLeft,
  close: X,
  right: CaretRight,
  down: CaretDown,
  calendar: CalendarBlank,
  home: House,
  list: Receipt,
  users: UsersThree,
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

const TABS = [
  { href: '/', label: 'Home', icon: 'home' },
  { href: '/orders', label: 'My orders', icon: 'list' },
  { href: '/family', label: 'Family', icon: 'users' },
  { href: '/profile', label: 'Profile', icon: 'user' },
] as const

export function Shell({ children }: { children: ReactNode }) {
  const { simple } = useStore()
  const path = usePathname()
  const showNav = !simple && TABS.some((t) => t.href === path)
  return (
    <div className={`mx-auto min-h-dvh max-w-md bg-bg ${showNav ? 'pb-nav' : ''}`}>
      {children}
      {showNav && (
        <nav className="fixed inset-x-0 bottom-0 z-30 mx-auto max-w-md border-t-hair border-line bg-bg pb-[env(safe-area-inset-bottom)]">
          <div className="flex h-(--nav-h)">
            {TABS.map((t) => (
              <Link
                key={t.href}
                href={t.href}
                aria-current={path === t.href ? 'page' : undefined}
                className={`flex flex-1 flex-col items-center justify-center gap-1 text-[11px] font-semibold ${path === t.href ? 'text-primary' : 'text-muted'}`}
              >
                <Icon d={t.icon} className="size-6" />
                {t.label}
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
  return (
    <button
      role="switch"
      aria-checked={simple}
      onClick={() => setSimple(!simple)}
      className={`flex h-12 shrink-0 items-center gap-2 text-[12px] font-bold simple:h-14 simple:text-base ${dark ? 'text-white' : 'text-ink'}`}
    >
      <span className={`flex h-8 items-center gap-2 rounded-full px-3 simple:h-11 ${dark ? 'bg-white/15' : 'bg-tile'}`}>
        Simple mode
        <span className={`relative h-4 w-7 rounded-full transition-colors simple:h-6 simple:w-10 ${simple ? 'bg-white' : dark ? 'bg-white/35' : 'bg-line'}`}>
          <span
            className={`absolute top-0.5 size-3 rounded-full transition-[left] simple:size-5 ${simple ? 'left-3.5 bg-primary simple:left-4.5' : 'left-0.5 bg-white'}`}
          />
        </span>
      </span>
    </button>
  )
}

export function TabHeader({ title }: { title: string }) {
  return (
    <div className="flex items-center justify-between gap-3 px-4 pt-2 pb-2">
      <h1 className="truncate text-display">{title}</h1>
      <SimpleToggle />
    </div>
  )
}

export function Screen({ title, children, footer, back = '/' }: { title: string; children: ReactNode; footer?: ReactNode; back?: string }) {
  const router = useRouter()
  return (
    <div className="flex min-h-dvh flex-col">
      <header className="sticky top-0 z-10 flex items-center gap-1 border-b-hair border-line bg-bg px-2 py-1">
        <button
          aria-label="Back"
          onClick={() => (history.length > 1 ? router.back() : router.push(back))}
          className="grid size-12 place-items-center rounded-full active:bg-tile"
        >
          <Icon d="back" />
        </button>
        <h1 className="flex-1 truncate text-section">{title}</h1>
      </header>
      <main className="flex-1 px-4 py-4">{children}</main>
      {footer && <div className="sticky bottom-0 z-10 border-t-hair border-line bg-bg px-4 pt-3 pb-[calc(12px+env(safe-area-inset-bottom))]">{footer}</div>}
    </div>
  )
}

export function Sheet({ open, onClose, title, children }: { open: boolean; onClose: () => void; title: string; children: ReactNode }) {
  if (!open) return null
  return (
    <div className="fixed inset-0 z-40 mx-auto flex max-w-md flex-col justify-end bg-black/50" onClick={onClose}>
      <button aria-label="Close" onClick={onClose} className="mr-4 mb-3 grid size-12 place-items-center self-end rounded-full bg-bg">
        <Icon d="close" />
      </button>
      <div
        role="dialog"
        aria-modal="true"
        aria-label={title}
        onClick={(e) => e.stopPropagation()}
        className="max-h-[80dvh] overflow-y-auto rounded-t-[20px] bg-bg px-4 pt-5 pb-[calc(24px+env(safe-area-inset-bottom))]"
      >
        <h2 className="mb-4 text-section">{title}</h2>
        {children}
      </div>
    </div>
  )
}

// Small uppercase chip that sits on a tile photo ("60 MINS").
export function Chip({ children }: { children: ReactNode }) {
  return (
    <span className="inline-block rounded-full bg-bg px-1.5 py-1 text-chip font-extrabold tracking-wide text-primary uppercase shadow-hair">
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
  const cls = `flex min-h-12 flex-col text-left active:opacity-70 simple:min-h-14 ${className}`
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

// Initials in a neutral circle.
export function Avatar({ name, size = 'size-14' }: { name: string; size?: string }) {
  return (
    <span className={`grid shrink-0 place-items-center rounded-full border-hair border-line bg-tile text-lg font-bold text-ink ${size}`}>
      {(name.trim()[0] ?? '?').toUpperCase()}
    </span>
  )
}

export function RadioCard({ checked, onClick, title, sub }: { checked: boolean; onClick: () => void; title: string; sub?: string }) {
  return (
    <button
      role="radio"
      aria-checked={checked}
      onClick={onClick}
      className={`flex w-full items-center gap-3 rounded-card border p-4 text-left ${checked ? 'border-primary bg-primary-tint' : 'border-line'}`}
    >
      <span className="flex-1">
        <span className="block text-base font-bold">{title}</span>
        {sub && <span className="block text-sm text-muted">{sub}</span>}
      </span>
      <span className={`grid size-6 place-items-center rounded-full border-2 ${checked ? 'border-primary' : 'border-line'}`}>
        {checked && <span className="size-3 rounded-full bg-primary" />}
      </span>
    </button>
  )
}

export type When = { later: boolean; date: string; time: string }
export const NOW: When = { later: false, date: '', time: '' }
export const whenText = (w: When) => (w.later ? `${w.date} at ${w.time}` : 'As soon as possible')
export const whenOk = (w: When) => !w.later || Boolean(w.date && w.time)

export function DateTimeFields({ value, onChange }: { value: When; onChange: (w: When) => void }) {
  return (
    <div className="mt-3 grid grid-cols-2 gap-3">
      <label className="block">
        <span className="mb-1 block text-sm font-semibold">Day</span>
        <input type="date" min={new Date().toLocaleDateString('en-CA')} className={input} value={value.date} onChange={(e) => onChange({ ...value, date: e.target.value })} />
      </label>
      <label className="block">
        <span className="mb-1 block text-sm font-semibold">Time</span>
        <input type="time" className={input} value={value.time} onChange={(e) => onChange({ ...value, time: e.target.value })} />
      </label>
    </div>
  )
}

export function WhenPicker({ title, value, onChange }: { title: string; value: When; onChange: (w: When) => void }) {
  return (
    <section className="mt-6">
      <h2 className="mb-3 text-section">{title}</h2>
      <div role="radiogroup" className="space-y-3">
        <RadioCard checked={!value.later} onClick={() => onChange({ ...value, later: false })} title="As soon as possible" />
        <RadioCard checked={value.later} onClick={() => onChange({ ...value, later: true })} title="Schedule for later" sub="Choose a day and time" />
      </div>
      {value.later && <DateTimeFields value={value} onChange={onChange} />}
    </section>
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

// Person/address switcher. `header` = big line in the teal home header; otherwise a compact row.
export function OrderingFor({ header }: { header?: boolean }) {
  const { selected, targets, update, simple } = useStore()
  const [open, setOpen] = useState(false)
  if (!selected)
    return (
      <Link href="/profile" className={`block rounded-card border border-dashed p-3 text-center font-bold ${header ? 'border-white/50 text-white' : 'border-line'}`}>
        Add your address to start
      </Link>
    )
  const who = selected.relation ?? selected.name
  const body = header ? (
    <span className="min-w-0 flex-1">
      <span className="block text-meta font-semibold text-white/80">Ordering for</span>
      <span className="flex items-center gap-1 text-display text-white">
        <span className="truncate">
          {who} · {placeName(selected.address)}
        </span>
        {!simple && <Icon d="down" className="size-5 shrink-0" />}
      </span>
    </span>
  ) : (
    <>
      <Icon d="pin" className="size-5 shrink-0 text-primary" />
      <span className="min-w-0 flex-1">
        <span className="block text-meta text-muted">Ordering for</span>
        <span className="block truncate text-card">
          {selected.name}
          {selected.relation && ` (${selected.relation})`} · {selected.address.label}
        </span>
        <span className="block truncate text-meta text-muted">{selected.address.text}</span>
      </span>
      {!simple && <Icon d="down" className="size-5" />}
    </>
  )
  // Simple mode: orders go to the user's own address; switching happens only in normal mode.
  if (simple) return <div className="flex min-w-0 items-center gap-3">{body}</div>
  return (
    <>
      <button
        onClick={() => setOpen(true)}
        className={`flex w-full min-w-0 items-center gap-3 rounded-btn text-left ${header ? 'min-h-12' : 'p-2 active:bg-tile'}`}
      >
        {body}
      </button>
      <Sheet open={open} onClose={() => setOpen(false)} title="Who is this for?">
        <div className="space-y-2">
          {targets.map((t) => (
            <button
              key={t.address.id}
              onClick={() => {
                update({ selectedId: t.address.id })
                setOpen(false)
              }}
              className={`flex w-full items-center gap-3 rounded-card border p-3 text-left ${t.address.id === selected.address.id ? 'border-primary bg-primary-tint' : 'border-line'}`}
            >
              <Avatar name={t.name} size="size-12" />
              <span className="min-w-0 flex-1">
                <span className="block text-card">
                  {t.name}
                  {t.relation && <span className="font-normal text-muted"> · {t.relation}</span>}
                </span>
                <span className="block truncate text-meta text-muted">{t.address.text}</span>
              </span>
            </button>
          ))}
        </div>
        <Link href="/profile" className="mt-3 block py-3 text-center font-bold text-primary underline">
          Manage my addresses
        </Link>
      </Sheet>
    </>
  )
}
