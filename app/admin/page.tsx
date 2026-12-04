'use client'
import type { Session } from '@supabase/supabase-js'
import { useCallback, useEffect, useState } from 'react'
import { APP_NAME, RATES, applyRates, builtInRate, money, serviceName, type Charge } from '@/lib/config'
import { db } from '@/lib/db'
import { toCsv } from '@/lib/format'
import type { Status } from '@/lib/store'
import { btn, input } from '@/components/ui'

type OrderRow = {
  id: string
  resident_name: string
  phone: string
  address_label: string
  address_text: string
  service: string
  title: string
  details: Record<string, string>
  bill: Charge[]
  status: Status
  created_at: string
}
type Participant = { id: string; name: string; phone: string; address: string; consented_at: string }
type Note = { id: string; name: string; phone: string; message: string; created_at: string }
type Loaded = { orders: OrderRow[]; people: Participant[]; notes: Note[] }

const STATUS: Record<Status, string> = { sent: 'New', confirmed: 'Confirmed', done: 'Done', cancelled: 'Cancelled' }
const when = (iso: string) => new Date(iso).toLocaleString('en-IN', { day: 'numeric', month: 'short', hour: 'numeric', minute: '2-digit' })
const total = (o: OrderRow) => o.bill.reduce((n, c) => n + c.amount, 0)
const card = 'rounded-card border-2 border-line bg-white p-4'
const small = 'inline-flex h-11 items-center rounded-btn border-2 border-field bg-white px-3 font-semibold'

function download(name: string, rows: Record<string, unknown>[]) {
  // The BOM makes Excel read Tamil and ₹ correctly.
  const url = URL.createObjectURL(new Blob(['﻿' + toCsv(rows)], { type: 'text/csv;charset=utf-8' }))
  const a = Object.assign(document.createElement('a'), { href: url, download: `${name}.csv` })
  a.click()
  URL.revokeObjectURL(url)
}

function Contact({ phone }: { phone: string }) {
  return (
    <span className="flex gap-2">
      <a className={small} href={`tel:+91${phone}`}>Call {phone}</a>
      <a className={small} href={`https://wa.me/91${phone}`} target="_blank" rel="noreferrer">WhatsApp</a>
    </span>
  )
}

export default function Admin() {
  const [session, setSession] = useState<Session | null>()
  useEffect(() => {
    if (!db) return
    const { data } = db.auth.onAuthStateChange((_event, s) => setSession(s))
    return () => data.subscription.unsubscribe()
  }, [])

  return (
    <main className="mx-auto max-w-4xl p-4">
      <h1 className="mb-4 text-2xl font-bold">{APP_NAME} admin</h1>
      {!db ? <p>The database is not configured yet.</p> : session === undefined ? <p>Loading…</p> : session ? <Dashboard userId={session.user.id} /> : <SignIn />}
    </main>
  )
}

function SignIn() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const submit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')
    const { error } = await db!.auth.signInWithPassword({ email, password })
    if (error) setError(error.message)
  }
  return (
    <form onSubmit={submit} className={`${card} max-w-sm space-y-3`}>
      <input className={input} type="email" autoComplete="username" aria-label="Email" placeholder="Email" required value={email} onChange={(e) => setEmail(e.target.value)} />
      <input className={input} type="password" autoComplete="current-password" aria-label="Password" placeholder="Password" required value={password} onChange={(e) => setPassword(e.target.value)} />
      <button className={btn} type="submit">Sign in</button>
      {error && <p role="alert" className="text-red-700">{error}</p>}
    </form>
  )
}

function Dashboard({ userId }: { userId: string }) {
  const [admin, setAdmin] = useState<boolean>()
  const [data, setData] = useState<Loaded>()
  const [error, setError] = useState('')
  const [filter, setFilter] = useState<Status | 'all'>('all')
  const [view, setView] = useState<'requests' | 'rates'>('requests')

  const load = useCallback(async () => {
    const me = await db!.from('admins').select('user_id').eq('user_id', userId)
    if (me.error) return setError(me.error.message)
    setAdmin(me.data.length > 0)
    if (!me.data.length) return
    // shortcut: newest 1000 rows each (the API's default cap); add paging if the pilot outgrows it.
    const [o, p, n] = await Promise.all([
      db!.from('orders').select('*').order('created_at', { ascending: false }),
      db!.from('participants').select('*').order('consented_at', { ascending: false }),
      db!.from('feedback').select('*').order('created_at', { ascending: false }),
    ])
    const failed = o.error ?? p.error ?? n.error
    if (failed) return setError(failed.message)
    setError('')
    setData({ orders: o.data as OrderRow[], people: p.data as Participant[], notes: n.data as Note[] })
  }, [userId])

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- state is set after the network reply
    load()
    const t = setInterval(load, 30000)
    return () => clearInterval(t)
  }, [load])

  const setStatus = async (id: string, status: Status) => {
    const r = await db!.from('orders').update({ status }).eq('id', id).select('id')
    if (r.error || !r.data.length) return setError(r.error?.message ?? 'Status was not changed.')
    await load()
  }
  const signOut = <button className={small} onClick={() => db!.auth.signOut()}>Sign out</button>

  if (admin === false)
    return (
      <div className={`${card} space-y-3`}>
        <p>This account is not an admin. Its user id is <code className="break-all">{userId}</code>.</p>
        {signOut}
      </div>
    )
  if (!data) return <p role="status">{error || 'Loading…'}</p>

  const { orders, people, notes } = data
  const perPhone = new Map<string, number>()
  for (const o of orders) perPhone.set(o.phone, (perPhone.get(o.phone) ?? 0) + 1)
  const stats: [string, number][] = [
    ['Residents joined', new Set(people.map((p) => p.phone)).size],
    ['Residents who booked', perPhone.size],
    ['Booked more than once', [...perPhone.values()].filter((n) => n > 1).length],
    ['Requests', orders.length],
    ['New, waiting for you', orders.filter((o) => o.status === 'sent').length],
    ['Feedback', notes.length],
  ]
  const byService = [...new Set(orders.map((o) => o.service))].map((s) => `${serviceName(s)}: ${orders.filter((o) => o.service === s).length}`)
  const shown = orders.filter((o) => filter === 'all' || o.status === filter)

  const tabs = (
    <div role="tablist" className="flex gap-2">
      {(['requests', 'rates'] as const).map((v) => (
        <button key={v} role="tab" aria-selected={view === v} onClick={() => setView(v)} className={`${small} ${view === v ? 'border-ink! bg-ink! text-white' : ''}`}>
          {v === 'requests' ? 'Requests and residents' : 'Rates'}
        </button>
      ))}
    </div>
  )
  if (view === 'rates')
    return (
      <div className="space-y-6">
        {tabs}
        <Rates />
      </div>
    )

  return (
    <div className="space-y-8">
      {tabs}
      <div className="flex flex-wrap gap-2">
        <button className={small} onClick={load}>Refresh</button>
        <button className={small} onClick={() => download('requests', orders.map((o) => ({ ...o, details: Object.entries(o.details).map(([k, v]) => `${k}: ${v}`).join('; '), bill: total(o) })))}>Requests CSV</button>
        <button className={small} onClick={() => download('residents', people)}>Residents CSV</button>
        <button className={small} onClick={() => download('feedback', notes)}>Feedback CSV</button>
        {signOut}
      </div>
      {error && <p role="alert" className="rounded-xl bg-red-50 p-3 text-red-800">{error}</p>}

      <section>
        <dl className="grid grid-cols-2 gap-3 sm:grid-cols-3">
          {stats.map(([k, v]) => (
            <div key={k} className={card}>
              <dt className="text-sm text-muted">{k}</dt>
              <dd className="text-3xl font-bold">{v}</dd>
            </div>
          ))}
        </dl>
        {byService.length > 0 && <p className="mt-2 text-muted">{byService.join(' · ')}</p>}
      </section>

      <section>
        <div className="mb-3 flex items-center justify-between gap-3">
          <h2 className="text-xl font-bold">Requests</h2>
          <select aria-label="Filter by status" className={small} value={filter} onChange={(e) => setFilter(e.target.value as Status | 'all')}>
            <option value="all">All</option>
            {Object.entries(STATUS).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
          </select>
        </div>
        {shown.length === 0 && <p className="text-muted">No requests.</p>}
        <ul className="space-y-3">
          {shown.map((o) => (
            <li key={o.id} className={`${card} ${o.status === 'sent' ? 'border-amber-400!' : ''}`}>
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <p className="text-lg font-bold">{o.title} {total(o) > 0 && <span className="font-normal">· {money(total(o))}</span>}</p>
                  <p className="text-sm text-muted">{when(o.created_at)}</p>
                </div>
                <select aria-label={`Status of ${o.title} for ${o.resident_name}`} className={small} value={o.status} onChange={(e) => setStatus(o.id, e.target.value as Status)}>
                  {Object.entries(STATUS).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
                </select>
              </div>
              <p className="mt-2 font-semibold">{o.resident_name}</p>
              <p>{o.address_label}: {o.address_text}</p>
              <ul className="my-2 text-muted">
                {Object.entries(o.details).map(([k, v]) => <li key={k}>{k}: {v}</li>)}
              </ul>
              <Contact phone={o.phone} />
            </li>
          ))}
        </ul>
      </section>

      <section>
        <h2 className="mb-3 text-xl font-bold">Feedback</h2>
        {notes.length === 0 && <p className="text-muted">No feedback yet.</p>}
        <ul className="space-y-3">
          {notes.map((n) => (
            <li key={n.id} className={card}>
              <p className="whitespace-pre-wrap">{n.message}</p>
              <p className="my-2 text-sm text-muted">{n.name} · {when(n.created_at)}</p>
              <Contact phone={n.phone} />
            </li>
          ))}
        </ul>
      </section>

      <section>
        <h2 className="mb-3 text-xl font-bold">Residents</h2>
        {people.length === 0 && <p className="text-muted">Nobody has joined yet.</p>}
        <ul className="space-y-3">
          {people.map((p) => (
            <li key={p.id} className={card}>
              <p className="font-semibold">{p.name}</p>
              <p>{p.address}</p>
              <p className="my-2 text-sm text-muted">Joined {when(p.consented_at)}</p>
              <Contact phone={p.phone} />
            </li>
          ))}
        </ul>
      </section>
    </div>
  )
}

type Saved = Record<string, { price: number; updated_at: string }>
const GROUPS = [...new Set(RATES.map((r) => r.group))]

// Every price in the app, grouped by service. Saved rows override the built-in prices in lib/config.ts.
function Rates() {
  const [saved, setSaved] = useState<Saved>()
  const [edits, setEdits] = useState<Record<string, string>>({})
  const [q, setQ] = useState('')
  const [msg, setMsg] = useState('')
  const [busy, setBusy] = useState(false)

  const load = useCallback(async () => {
    const r = await db!.from('prices').select('id, price, updated_at')
    if (r.error) return setMsg(r.error.message)
    setSaved(Object.fromEntries(r.data.map((x) => [x.id, { price: x.price, updated_at: x.updated_at }])))
  }, [])
  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- state is set after the network reply
    load()
  }, [load])
  if (!saved) return <p role="status">{msg || 'Loading rates…'}</p>

  const current = (id: string) => saved[id]?.price ?? builtInRate(id)
  const valid = (v: string) => /^\d{1,7}$/.test(v) && Number(v) <= 1000000
  const changed = Object.entries(edits).filter(([id, v]) => v !== String(current(id)))
  const bad = changed.filter(([, v]) => !valid(v))
  const words = q.trim().toLowerCase()
  const shown = RATES.filter((r) => !words || `${r.group} ${r.label}`.toLowerCase().includes(words))

  const save = async () => {
    setBusy(true)
    setMsg('')
    const now = new Date().toISOString()
    const r = await db!.from('prices').upsert(changed.map(([id, v]) => ({ id, price: Number(v), updated_at: now })))
    setBusy(false)
    if (r.error) return setMsg(`Not saved: ${r.error.message}`)
    setEdits({})
    await load()
    setMsg(`Saved ${changed.length} rate${changed.length === 1 ? '' : 's'}. Residents see them the next time they open the app.`)
  }
  // Keeps this browser's own app screens in step with what was just saved.
  applyRates(Object.fromEntries(Object.entries(saved).map(([id, x]) => [id, x.price])))

  return (
    <div className="space-y-6 pb-24">
      <div className="space-y-2">
        <h2 className="text-xl font-bold">Rates</h2>
        <p className="text-muted">Change a price and press Save. Prices you have not changed use the app&apos;s built-in rate. New bookings use the new rates; requests already sent keep their price.</p>
        <input className={input} type="search" placeholder="Search, like milk or deep clean" aria-label="Search rates" value={q} onChange={(e) => setQ(e.target.value)} />
      </div>
      {msg && <p role="status" className="rounded-xl bg-tile p-3">{msg}</p>}

      {GROUPS.map((g) => {
        const rows = shown.filter((r) => r.group === g)
        if (!rows.length) return null
        return (
          <details key={g} open className={card}>
            <summary className="cursor-pointer text-lg font-bold">
              {g} <span className="font-normal text-muted">· {rows.length}</span>
            </summary>
            <table className="mt-3 w-full text-left">
              <thead className="text-sm text-muted">
                <tr>
                  <th className="py-2 font-semibold">Item</th>
                  <th className="hidden py-2 font-semibold sm:table-cell">Built-in</th>
                  <th className="py-2 font-semibold">Price (₹)</th>
                </tr>
              </thead>
              <tbody>
                {rows.map((r) => {
                  const v = edits[r.id] ?? String(current(r.id))
                  const dirty = v !== String(current(r.id))
                  const custom = saved[r.id] && saved[r.id].price !== builtInRate(r.id)
                  return (
                    <tr key={r.id} className="border-t border-line align-middle">
                      <td className="py-2 pr-3">
                        {r.label}
                        {custom && <span className="block text-sm text-muted">Changed {when(saved[r.id].updated_at)}</span>}
                      </td>
                      <td className="hidden py-2 pr-3 text-muted sm:table-cell">{money(builtInRate(r.id))}</td>
                      <td className="py-2">
                        <span className="flex items-center gap-2">
                          <input
                            className={`${input} w-28 py-2 ${dirty ? (valid(v) ? 'border-accent!' : 'border-danger!') : ''}`}
                            inputMode="numeric"
                            aria-label={`Price of ${r.label}, ${r.group}`}
                            value={v}
                            onChange={(e) => setEdits({ ...edits, [r.id]: e.target.value.trim() })}
                          />
                          {(custom || dirty) && (
                            <button className="text-sm font-semibold underline" onClick={() => setEdits({ ...edits, [r.id]: String(builtInRate(r.id)) })}>
                              Built-in
                            </button>
                          )}
                        </span>
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </details>
        )
      })}

      {changed.length > 0 && (
        <div className="fixed inset-x-0 bottom-0 z-10 border-t border-line bg-white p-3">
          <div className="mx-auto flex max-w-4xl flex-wrap items-center justify-between gap-3">
            <span>
              {changed.length} change{changed.length === 1 ? '' : 's'}
              {bad.length > 0 && <span className="text-danger"> · fix {bad.length} price{bad.length === 1 ? '' : 's'}: whole rupees only</span>}
            </span>
            <span className="flex gap-2">
              <button className={small} onClick={() => setEdits({})}>Undo all</button>
              <button className={`${small} border-ink! bg-ink! text-white disabled:opacity-50`} disabled={busy || bad.length > 0} onClick={save}>
                {busy ? 'Saving…' : `Save ${changed.length} change${changed.length === 1 ? '' : 's'}`}
              </button>
            </span>
          </div>
        </div>
      )}
    </div>
  )
}
