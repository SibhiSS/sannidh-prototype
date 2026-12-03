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
import { useState, type ReactNode } from 'react'
import { useStore, useT, type Address } from '@/lib/store'
import Welcome from './welcome'

export const btn =
  'flex min-h-14 w-full items-center justify-center rounded-btn bg-primary px-4 py-2 text-center text-base font-bold text-white disabled:bg-line disabled:text-muted simple:min-h-16 simple:text-lg'
export const btn2 =
  'flex min-h-14 w-full items-center justify-center rounded-btn border-2 border-field bg-bg px-4 py-2 text-center text-base font-bold text-ink simple:min-h-16 simple:text-lg'
export const input =
  'w-full rounded-btn border-2 border-field bg-bg px-4 py-3 text-base text-ink focus:border-primary focus:outline-none'
// Blinkit-style outlined action (ADD / BOOK).
export const addBtn =
  'inline-flex items-center justify-center rounded-btn border border-primary bg-primary-tint px-4 text-meta font-extrabold uppercase tracking-wide text-primary'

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

const TABS = [
  { href: '/', label: 'Home', icon: 'home' },
  { href: '/orders', label: 'My orders', icon: 'list' },
  { href: '/profile', label: 'Profile', icon: 'user' },
] as const

export function Shell({ children }: { children: ReactNode }) {
  const { ready, joined } = useStore()
  const t = useT()
  const path = usePathname()
  // The admin dashboard is a desktop page with its own sign-in: no phone frame, no resident signup.
  if (path.startsWith('/admin')) return <>{children}</>
  const gated = !ready || !joined
  const showNav = !gated && TABS.some((t) => t.href === path)
  return (
    <div className={`mx-auto min-h-dvh max-w-md bg-bg ${showNav ? 'pb-nav' : ''}`}>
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
                aria-current={path === tab.href ? 'page' : undefined}
                className={`flex flex-1 flex-col items-center justify-center gap-1 text-center text-meta leading-tight font-semibold ${path === tab.href ? 'text-primary' : 'text-muted'}`}
              >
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
      className={`flex h-12 shrink-0 items-center gap-2 text-meta font-bold simple:h-14 ${dark ? 'text-white' : 'text-ink'}`}
    >
      <span className={`flex h-8 items-center gap-2 rounded-full px-3 simple:h-11 ${dark ? 'bg-white/15' : 'bg-tile'}`}>
        {t('Simple mode')}
        <span className={`relative h-4 w-7 rounded-full transition-colors simple:h-6 simple:w-10 ${simple ? 'bg-white' : dark ? 'bg-white/35' : 'bg-line'}`}>
          <span
            className={`absolute top-0.5 size-3 rounded-full transition-[left] simple:size-5 ${simple ? 'left-3.5 bg-primary simple:left-4.5' : 'left-0.5 bg-white'}`}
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
          className={`min-h-14 rounded-btn border-2 text-base font-bold ${lang === l ? 'border-primary bg-primary-tint text-primary' : 'border-field'}`}
        >
          {l === 'en' ? 'English' : 'தமிழ்'}
        </button>
      ))}
    </div>
  )
}

export function TabHeader({ title }: { title: string }) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-x-3 px-4 pt-2 pb-2">
      <h1 className="text-display">{title}</h1>
      <SimpleToggle />
    </div>
  )
}

export function Screen({ title, children, footer, back = '/' }: { title: string; children: ReactNode; footer?: ReactNode; back?: string }) {
  const router = useRouter()
  const t = useT()
  return (
    <div className="flex min-h-dvh flex-col">
      <header className="sticky top-0 z-10 flex items-center gap-1 border-b-hair border-line bg-bg px-2 py-1">
        <button
          aria-label={t('Back')}
          onClick={() => (history.length > 1 ? router.back() : router.push(back))}
          className="grid size-12 place-items-center rounded-full active:bg-tile"
        >
          <Icon d="back" />
        </button>
        <h1 className="line-clamp-2 flex-1 text-section">{title}</h1>
      </header>
      <main className="flex-1 px-4 py-4">{children}</main>
      {footer && <div className="sticky bottom-0 z-10 border-t-hair border-line bg-bg px-4 pt-3 pb-[calc(12px+env(safe-area-inset-bottom))]">{footer}</div>}
    </div>
  )
}

export function Sheet({ open, onClose, title, children }: { open: boolean; onClose: () => void; title: string; children: ReactNode }) {
  const t = useT()
  if (!open) return null
  return (
    <div className="fixed inset-0 z-40 mx-auto flex max-w-md flex-col justify-end bg-black/50" onClick={onClose}>
      <button aria-label={t('Close')} onClick={onClose} className="mr-4 mb-3 grid size-12 place-items-center self-end rounded-full bg-bg">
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
      <span className="flex items-center gap-1 text-display text-white">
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
              className={`flex w-full items-center gap-3 rounded-card border p-3 text-left ${x.address.id === selected.address.id ? 'border-primary bg-primary-tint' : 'border-line'}`}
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
