'use client'
import Image from 'next/image'
import Link from 'next/link'
import {
  ArrowLeft,
  CalendarDays,
  Check,
  ChevronDown,
  ChevronRight,
  House,
  MapPin,
  Phone,
  ReceiptText,
  ShieldCheck,
  Tag,
  UserRound,
  UsersRound,
  Wallet,
  X,
} from 'lucide-react'
import { usePathname, useRouter } from 'next/navigation'
import { useState, type ReactNode } from 'react'
import { useStore } from '@/lib/store'

export const btn =
  'flex h-14 w-full items-center justify-center rounded-xl bg-brand px-4 text-lg font-semibold text-white disabled:bg-zinc-300 disabled:text-zinc-500'
export const btn2 =
  'flex h-14 w-full items-center justify-center rounded-xl border-2 border-zinc-300 px-4 text-lg font-semibold'
export const input =
  'w-full rounded-xl border-2 border-zinc-300 px-4 py-3 text-base focus:border-brand focus:outline-none'

const ICONS = {
  back: ArrowLeft,
  close: X,
  right: ChevronRight,
  down: ChevronDown,
  calendar: CalendarDays,
  home: House,
  list: ReceiptText,
  users: UsersRound,
  user: UserRound,
  pin: MapPin,
  check: Check,
  phone: Phone,
  shield: ShieldCheck,
  tag: Tag,
  wallet: Wallet,
}
export function Icon({ d, className = 'size-6' }: { d: keyof typeof ICONS; className?: string }) {
  const C = ICONS[d]
  return <C className={className} strokeWidth={2} aria-hidden />
}

// 3D illustration or photo from /public/assets (credits in public/assets/CREDITS.md).
export function Art({ src, size, className = '' }: { src: string; size: number; className?: string }) {
  // unoptimized: the 256px PNGs are already small; skipping the resizer makes them appear instantly.
  return <Image src={src} alt="" width={size} height={size} unoptimized className={className} />
}

// Real photo, cropped to fill its box (credits in public/assets/CREDITS.md).
export function Photo({ src, className = '', sizes = '96px' }: { src: string; className?: string; sizes?: string }) {
  return (
    <span className={`relative block shrink-0 overflow-hidden border border-zinc-100 bg-white ${className}`}>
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
    <div className={`mx-auto min-h-dvh max-w-md bg-white ${simple ? 'text-lg' : ''} ${showNav ? 'pb-20' : ''}`}>
      {children}
      {showNav && (
        <nav className="fixed inset-x-0 bottom-0 z-20 mx-auto flex max-w-md border-t border-zinc-200 bg-white">
          {TABS.map((t) => (
            <Link
              key={t.href}
              href={t.href}
              aria-current={path === t.href ? 'page' : undefined}
              className={`flex h-16 flex-1 flex-col items-center justify-center gap-0.5 text-xs font-medium ${path === t.href ? 'text-brand' : 'text-zinc-500'}`}
            >
              <Icon d={t.icon} />
              {t.label}
            </Link>
          ))}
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
      className={`flex h-12 shrink-0 items-center gap-2 rounded-full border-2 px-3 text-base font-semibold ${dark ? 'border-white/40 text-white' : 'border-zinc-200'}`}
    >
      Simple mode
      <span className={`relative h-6 w-10 rounded-full transition-colors ${simple ? 'bg-amber-400' : dark ? 'bg-white/30' : 'bg-zinc-300'}`}>
        <span className={`absolute top-0.5 size-5 rounded-full bg-white transition-all ${simple ? 'left-[18px]' : 'left-0.5'}`} />
      </span>
    </button>
  )
}

export function TabHeader({ title }: { title: string }) {
  return (
    <div className="flex items-center justify-between gap-3 px-4 py-3">
      <h1 className="truncate text-2xl font-bold">{title}</h1>
      <SimpleToggle />
    </div>
  )
}

export function Screen({ title, children, footer, back = '/' }: { title: string; children: ReactNode; footer?: ReactNode; back?: string }) {
  const router = useRouter()
  return (
    <div className="flex min-h-dvh flex-col">
      <header className="sticky top-0 z-10 flex items-center gap-1 border-b border-zinc-100 bg-white px-2 py-2">
        <button
          aria-label="Back"
          onClick={() => (history.length > 1 ? router.back() : router.push(back))}
          className="grid size-12 place-items-center rounded-full active:bg-zinc-100"
        >
          <Icon d="back" />
        </button>
        <h1 className="flex-1 truncate text-xl font-semibold">{title}</h1>
      </header>
      <main className="flex-1 px-4 py-5">{children}</main>
      {footer && <div className="sticky bottom-0 border-t border-zinc-100 bg-white px-4 py-3">{footer}</div>}
    </div>
  )
}

export function Sheet({ open, onClose, title, children }: { open: boolean; onClose: () => void; title: string; children: ReactNode }) {
  if (!open) return null
  return (
    <div className="fixed inset-0 z-30 mx-auto flex max-w-md flex-col justify-end bg-black/50" onClick={onClose}>
      <button aria-label="Close" onClick={onClose} className="mr-4 mb-3 grid size-12 place-items-center self-end rounded-full bg-white">
        <Icon d="close" />
      </button>
      <div
        role="dialog"
        aria-modal="true"
        aria-label={title}
        onClick={(e) => e.stopPropagation()}
        className="max-h-[80dvh] overflow-y-auto rounded-t-3xl bg-white px-4 pt-6 pb-8"
      >
        <h2 className="mb-5 text-2xl font-bold">{title}</h2>
        {children}
      </div>
    </div>
  )
}

type TileProps = { icon: string; label: string; href?: string; onClick?: () => void; disabled?: boolean; big?: boolean; badge?: string; bg?: string }
export function Tile({ icon, label, href, onClick, disabled, big, badge, bg = 'bg-zinc-100' }: TileProps) {
  if (big) {
    const cls = `flex h-24 w-full items-center gap-4 rounded-2xl px-5 text-left text-2xl font-bold active:opacity-80 ${bg}`
    const body = (
      <>
        <Art src={icon} size={64} />
        {label}
      </>
    )
    return href ? <Link href={href} className={cls}>{body}</Link> : <button onClick={onClick} className={cls}>{body}</button>
  }
  const body = (
    <>
      <span className={`relative grid aspect-square w-full place-items-center rounded-2xl ${disabled ? 'bg-zinc-100' : bg}`}>
        <Art src={icon} size={64} className={`w-3/5 ${disabled ? 'opacity-50 grayscale' : ''}`} />
        {(badge || disabled) && (
          <span
            className={`absolute -bottom-2 rounded-md border bg-white px-1.5 text-[11px] font-bold whitespace-nowrap ${disabled ? 'border-zinc-200 text-zinc-500' : 'border-emerald-200 text-emerald-800'}`}
          >
            {disabled ? 'Soon' : badge}
          </span>
        )}
      </span>
      <span className={`mt-3 line-clamp-2 text-center text-sm leading-tight ${disabled ? 'text-zinc-500' : 'font-medium'}`}>{label}</span>
    </>
  )
  const cls = 'flex flex-col items-center active:opacity-70'
  if (disabled) return <div className="flex flex-col items-center" aria-disabled>{body}</div>
  return href ? <Link href={href} className={cls}>{body}</Link> : <button onClick={onClick} className={cls}>{body}</button>
}

const AVATAR_BG = ['bg-teal-700', 'bg-violet-700', 'bg-rose-700', 'bg-amber-700', 'bg-sky-700']
export function Avatar({ name, size = 'size-16' }: { name: string; size?: string }) {
  const bg = AVATAR_BG[[...name].reduce((n, c) => n + c.charCodeAt(0), 0) % AVATAR_BG.length]
  return (
    <span className={`grid shrink-0 place-items-center rounded-full text-2xl font-semibold text-white ${size} ${bg}`}>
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
      className={`flex w-full items-center gap-3 rounded-2xl border-2 p-4 text-left ${checked ? 'border-brand bg-brand-light/40' : 'border-zinc-200'}`}
    >
      <span className="flex-1">
        <span className="block text-lg font-semibold">{title}</span>
        {sub && <span className="block text-zinc-600">{sub}</span>}
      </span>
      <span className={`grid size-6 place-items-center rounded-full border-2 ${checked ? 'border-brand' : 'border-zinc-400'}`}>
        {checked && <span className="size-3 rounded-full bg-brand" />}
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
        <span className="mb-1 block font-medium">Day</span>
        <input type="date" min={new Date().toLocaleDateString('en-CA')} className={input} value={value.date} onChange={(e) => onChange({ ...value, date: e.target.value })} />
      </label>
      <label className="block">
        <span className="mb-1 block font-medium">Time</span>
        <input type="time" className={input} value={value.time} onChange={(e) => onChange({ ...value, time: e.target.value })} />
      </label>
    </div>
  )
}

export function WhenPicker({ title, value, onChange }: { title: string; value: When; onChange: (w: When) => void }) {
  return (
    <section className="mt-6">
      <h2 className="mb-3 text-lg font-semibold">{title}</h2>
      <div role="radiogroup" className="space-y-3">
        <RadioCard checked={!value.later} onClick={() => onChange({ ...value, later: false })} title="As soon as possible" />
        <RadioCard checked={value.later} onClick={() => onChange({ ...value, later: true })} title="Schedule for later" sub="Choose a day and time" />
      </div>
      {value.later && <DateTimeFields value={value} onChange={onChange} />}
    </section>
  )
}

export function OrderingFor({ dark }: { dark?: boolean }) {
  const { selected, targets, update, simple } = useStore()
  const [open, setOpen] = useState(false)
  if (!selected)
    return (
      <Link href="/profile" className="block rounded-xl border-2 border-dashed border-current/30 p-4 text-center font-semibold">
        Add your address to start
      </Link>
    )
  const body = (
    <>
      <Icon d="pin" className="size-6 shrink-0" />
      <span className="min-w-0 flex-1">
        <span className="block text-sm opacity-75">Ordering for</span>
        <span className="block truncate font-semibold">
          {selected.name}
          {selected.relation && ` (${selected.relation})`} · {selected.address.label}
        </span>
        <span className="block truncate text-sm opacity-75">{selected.address.text}</span>
      </span>
      {!simple && <Icon d="down" />}
    </>
  )
  // Simple mode: orders go to the user's own address; switching happens only in normal mode.
  if (simple) return <div className="flex items-center gap-3 p-2">{body}</div>
  return (
    <>
      <button onClick={() => setOpen(true)} className={`flex w-full items-center gap-3 rounded-xl p-2 text-left ${dark ? 'active:bg-white/10' : 'active:bg-zinc-100'}`}>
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
              className={`flex w-full items-center gap-3 rounded-xl border-2 p-3 text-left ${t.address.id === selected.address.id ? 'border-brand bg-brand-light/40' : 'border-zinc-200'}`}
            >
              <Avatar name={t.name} size="size-12" />
              <span className="min-w-0 flex-1">
                <span className="block font-semibold">
                  {t.name}
                  {t.relation && <span className="font-normal text-zinc-500"> · {t.relation}</span>}
                </span>
                <span className="block truncate text-sm text-zinc-600">{t.address.text}</span>
              </span>
            </button>
          ))}
        </div>
        <Link href="/profile" className="mt-3 block py-3 text-center font-semibold text-brand underline">
          Manage my addresses
        </Link>
      </Sheet>
    </>
  )
}
