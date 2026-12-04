'use client'
import { createContext, useCallback, useContext, useEffect, useRef, useState, type ReactNode } from 'react'
import { applyRates, type Charge } from './config'
import { db, savePerson, timeout, type Person } from './db'
import { translate, type Lang } from './i18n'

export type Address = { id: string; label: string; text: string }
export type Target = { name: string; address: Address }
export type Status = 'sent' | 'confirmed' | 'done' | 'cancelled'
export type Draft = { service: string; title: string; href: string; details: Record<string, string>; bill?: Charge[] }
// saved: the order has reached the database, so the team can see it.
export type Order = Draft & { id: string; forName: string; address: Address; status: Status; createdAt: string; saved: boolean }

export type Data = {
  joined: boolean
  unsent: Person | null // signup that has not reached the database yet
  name: string
  phone: string
  addresses: Address[]
  selectedId: string | null
  orders: Order[]
  simple: boolean // larger text, on unless the resident switches it off
  lang: Lang
}
const EMPTY: Data = { joined: false, unsent: null, name: '', phone: '', addresses: [], selectedId: null, orders: [], simple: true, lang: 'en' }
const KEY = 'sannidh-pilot-v1'
const RATES_KEY = 'sannidh-rates' // last rates from the admin dashboard, so prices are right offline too

type Who = { name: string; phone: string }

/** True once the order is in the database. Safe to repeat: the same id is only stored once. */
export async function saveOrder(o: Order, who: Who) {
  if (!db) return false
  try {
    const { error } = await db.from('orders').insert({
      id: o.id,
      resident_name: who.name,
      phone: who.phone,
      address_label: o.address.label,
      address_text: o.address.text,
      service: o.service,
      title: o.title,
      details: o.details,
      bill: o.bill ?? [],
    }).abortSignal(timeout())
    return !error || error.code === '23505'
  } catch {
    return false
  }
}

type Store = Data & {
  ready: boolean
  targets: Target[]
  selected: Target | null
  setSimple: (v: boolean) => void
  draft: (Draft & { id: string }) | null
  setDraft: (d: Draft | null) => void
  update: (p: Partial<Data>) => void
  addOrder: (o: Order) => void
  sync: () => Promise<void>
  cancel: (o: Order) => Promise<boolean>
  repeat: Order | null // past order that a booking screen should copy (Book again)
  setRepeat: (o: Order | null) => void
}
const Ctx = createContext<Store | null>(null)

export function StoreProvider({ children }: { children: ReactNode }) {
  const [data, setData] = useState<Data>(EMPTY)
  const [ready, setReady] = useState(false)
  const [draft, setDraftState] = useState<Store['draft']>(null)
  const [repeat, setRepeat] = useState<Order | null>(null)
  const [, setRatesLoaded] = useState(0) // bumped when fresh rates arrive, so every screen re-renders with them
  // The id belongs to the draft, not the Confirm screen: Next keeps screens alive between visits.
  const setDraft = useCallback((d: Draft | null) => setDraftState(d && { ...d, id: newId() }), [])

  useEffect(() => {
    try {
      const saved = localStorage.getItem(KEY)
      // Read after mount, not in useState's initializer: pages are prerendered, so that would break hydration.
      // eslint-disable-next-line react-hooks/set-state-in-effect
      if (saved) setData({ ...EMPTY, ...JSON.parse(saved) })
      applyRates(JSON.parse(localStorage.getItem(RATES_KEY) ?? '{}'))
    } catch {}
    setReady(true)
    db?.from('prices').select('id, price').abortSignal(timeout()).then(({ data: rows }) => {
      if (!rows) return
      const rates = Object.fromEntries(rows.map((r) => [r.id, r.price]))
      applyRates(rates)
      try {
        localStorage.setItem(RATES_KEY, JSON.stringify(rates))
      } catch {}
      setRatesLoaded((n) => n + 1)
    })
  }, [])
  // Simple mode is a set of CSS tokens keyed on <html data-simple> (app/globals.css).
  useEffect(() => {
    document.documentElement.toggleAttribute('data-simple', data.simple)
    document.documentElement.lang = data.lang
  }, [data.simple, data.lang])
  useEffect(() => {
    if (!ready) return
    try {
      localStorage.setItem(KEY, JSON.stringify(data))
    } catch {}
  }, [data, ready])

  const update = (p: Partial<Data>) => setData((d) => ({ ...d, ...p }))
  const setSimple = (simple: boolean) => update({ simple })
  const addOrder = (o: Order) => setData((d) => ({ ...d, orders: [o, ...d.orders.filter((x) => x.id !== o.id)] }))

  // Re-sends a signup or orders that did not reach the database, then picks up status changes made by the team.
  const busy = useRef(false)
  const sync = async () => {
    if (!db || busy.current) return
    busy.current = true
    try {
      if (data.unsent && (await savePerson(data.unsent))) setData((d) => ({ ...d, unsent: null }))
      if (!data.orders.length) return
      const sent = new Set<string>()
      for (const o of data.orders) if (!o.saved && (await saveOrder(o, data))) sent.add(o.id)
      const status = new Map<string, Status>()
      try {
        const { data: rows } = await db.rpc('order_statuses', { ids: data.orders.slice(0, 100).map((o) => o.id) }).abortSignal(timeout())
        for (const r of (rows ?? []) as { id: string; status: Status }[]) status.set(r.id, r.status)
      } catch {}
      setData((d) => ({
        ...d,
        orders: d.orders.map((o) => ({ ...o, saved: o.saved || sent.has(o.id) || status.has(o.id), status: status.get(o.id) ?? o.status })),
      }))
    } finally {
      busy.current = false
    }
  }
  const latest = useRef(sync)
  useEffect(() => {
    latest.current = sync
  })
  // On every screen: when the app opens or comes back to the front, when the signal returns, and every 30 s.
  useEffect(() => {
    if (!ready) return // saved data is not loaded yet
    const run = () => {
      if (!document.hidden) latest.current()
    }
    run()
    const t = setInterval(run, 30000)
    window.addEventListener('online', run)
    document.addEventListener('visibilitychange', run)
    return () => {
      clearInterval(t)
      window.removeEventListener('online', run)
      document.removeEventListener('visibilitychange', run)
    }
  }, [ready])

  // True only when the team can see the request as cancelled. An unsent one is sent first, so the record is kept.
  const cancel = async (o: Order) => {
    const d = db
    if (!d || (!o.saved && !(await saveOrder(o, data)))) return false
    const call = () => d.rpc('cancel_order', { order_id: o.id }).abortSignal(timeout())
    try {
      let { data: status, error } = await call()
      // No row: the database lost it (test orders cleared), though the phone saved it. Store it again, then cancel.
      if (!error && !status && (await saveOrder(o, data))) ({ data: status, error } = await call())
      if (error || !status) return false
      setData((d) => ({ ...d, orders: d.orders.map((x) => (x.id === o.id ? { ...x, saved: true, status: status as Status } : x)) }))
      return status === 'cancelled'
    } catch {
      return false
    }
  }

  const targets: Target[] = data.addresses.map((a) => ({ name: data.name, address: a }))
  const selected = targets.find((t) => t.address.id === data.selectedId) ?? targets[0] ?? null
  return (
    <Ctx.Provider value={{ ...data, ready, targets, selected, setSimple, draft, setDraft, update, addOrder, sync, cancel, repeat, setRepeat }}>
      {children}
    </Ctx.Provider>
  )
}

export function useStore() {
  const s = useContext(Ctx)
  if (!s) throw new Error('useStore must be used inside StoreProvider')
  return s
}

/** Resident screens show text through this. Stored requests stay in English for the team. */
export function useT() {
  const { lang } = useStore()
  return useCallback((s: string, vars?: Record<string, string | number>) => translate(lang, s, vars), [lang])
}

/** Fills a booking screen from a past order once, when "Book again" opened it. */
export function useRepeat(href: string, apply: (o: Order) => void) {
  const { repeat, setRepeat } = useStore()
  useEffect(() => {
    if (repeat?.href !== href) return
    apply(repeat)
    setRepeat(null)
  })
}

// Unguessable, because knowing an order id reveals its status. Not crypto.randomUUID: it is missing on plain-http LAN testing.
export const newId = () => Array.from(crypto.getRandomValues(new Uint8Array(12)), (b) => b.toString(16).padStart(2, '0')).join('')

export const orderText = (o: Order, who: Who) =>
  [
    `New request: ${o.title}`,
    `From: ${who.name}, ${who.phone}`,
    `Address: ${o.address.label}, ${o.address.text}`,
    ...Object.entries(o.details).map(([k, v]) => `${k}: ${v}`),
    ...(o.bill?.length ? [`Total: ₹${o.bill.reduce((n, c) => n + c.amount, 0)}`] : []),
    `Ref: ${o.id}`,
  ].join('\n')
