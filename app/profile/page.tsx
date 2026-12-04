'use client'
import Link from 'next/link'
import { useEffect, useState } from 'react'
import { db } from '@/lib/db'
import { cleanPhone } from '@/lib/format'
import { newId, useStore, useT, type Address } from '@/lib/store'
import Feedback from '@/components/feedback'
import { useInstall } from '@/components/pwa'
import { Icon, LanguageToggle, Sheet, TabHeader, btn, btn2, card, input } from '@/components/ui'

export default function Profile() {
  const { name, phone, addresses, selectedId, update } = useStore()
  // null until edited, so the saved values show once they load.
  const [edit, setEdit] = useState<{ name: string; phone: string } | null>(null)
  const me = edit ?? { name, phone }
  const t = useT()
  const { state, install } = useInstall()
  const [label, setLabel] = useState('')
  const [text, setText] = useState('')
  const [removing, setRemoving] = useState<Address | null>(null)
  const [adding, setAdding] = useState(false)

  const add = () => {
    const a = { id: newId(), label: label.trim(), text: text.trim() }
    update({ addresses: [...addresses, a], selectedId: selectedId ?? a.id })
    setLabel('')
    setText('')
    setAdding(false)
  }
  const remove = (id: string) => {
    update({ addresses: addresses.filter((a) => a.id !== id), selectedId: selectedId === id ? null : selectedId })
    setRemoving(null)
  }

  return (
    <>
      <TabHeader title={t('Profile')} />
      <main className="space-y-6 px-4 pb-6">
        <LanguageToggle />
        <section className="space-y-3">
          <label className="block">
            <span className="mb-2 block text-label font-semibold">{t('Your name')}</span>
            <input className={input} maxLength={80} value={me.name} onChange={(e) => setEdit({ ...me, name: e.target.value })} />
          </label>
          <label className="block">
            <span className="mb-2 block text-label font-semibold">{t('Mobile number')}</span>
            <input className={input} type="tel" inputMode="tel" maxLength={16} value={me.phone} onChange={(e) => setEdit({ ...me, phone: e.target.value })} />
          </label>
          {edit && (
            <button
              className={btn}
              disabled={!edit.name.trim() || !cleanPhone(edit.phone)}
              onClick={() => {
                update({ name: edit.name.trim(), phone: cleanPhone(edit.phone) })
                setEdit(null)
              }}
            >
              {t('Save changes')}
            </button>
          )}
        </section>

        <section>
          <h2 className="mb-3 text-section">{t('Addresses')}</h2>
          {addresses.length === 0 && <p className="mb-3 rounded-card bg-tile p-4 text-center text-muted">{t('No addresses yet.')}</p>}
          <ul className="space-y-2">
            {addresses.map((a) => (
              <li key={a.id} className={`flex items-start gap-3 p-4 ${card}`}>
                <Icon d="pin" className="mt-0.5 size-5 shrink-0 text-primary" />
                <span className="min-w-0 flex-1">
                  <span className="block text-card">{t(a.label)}</span>
                  <span className="block text-meta text-muted">{a.text}</span>
                </span>
                {/* The last address cannot be removed: every booking needs one. */}
                {addresses.length > 1 && (
                  <button onClick={() => setRemoving(a)} className="-my-2 -mr-2 h-12 rounded-btn px-3 font-semibold text-danger active:bg-tile" aria-label={t('Remove {name}', { name: t(a.label) })}>
                    {t('Remove')}
                  </button>
                )}
              </li>
            ))}
          </ul>
        </section>

        {!adding && addresses.length > 0 ? (
          <button onClick={() => setAdding(true)} className={`${btn2} -mt-3 gap-2`}>
            <Icon d="plus" className="size-5" /> {t('Add an address')}
          </button>
        ) : (
        <section className={`-mt-3 p-4 ${card}`}>
          <h2 className="mb-3 text-card">{t('Add an address')}</h2>
          <label className="block">
            <span className="mb-1 block text-label font-semibold">{t('Name for this address, like Home')}</span>
            <input className={input} maxLength={60} value={label} onChange={(e) => setLabel(e.target.value)} />
          </label>
          <label className="mt-3 block">
            <span className="mb-1 block text-label font-semibold">{t('Full address')}</span>
            <textarea className={input} rows={3} maxLength={500} value={text} onChange={(e) => setText(e.target.value)} />
          </label>
          <button className={`${btn} mt-3`} disabled={!label.trim() || !text.trim()} onClick={add}>
            {t('Save address')}
          </button>
          {addresses.length > 0 && (
            <button className={`${btn2} mt-3`} onClick={() => setAdding(false)}>
              {t('Cancel')}
            </button>
          )}
        </section>
        )}
        {state !== 'installed' && state !== 'none' && (
          <section className={`p-4 ${card}`}>
            <h2 className="text-card">{t('Add Sannidh to your home screen')}</h2>
            {state === 'prompt' ? (
              <>
                <p className="mt-1 mb-3 text-meta text-muted">{t('Opens full screen like an app, and still opens with no signal.')}</p>
                <button onClick={install} className={btn2}>
                  <Icon d="home" className="mr-2 size-5" /> {t('Install app')}
                </button>
              </>
            ) : (
              <p className="mt-1 text-meta text-muted">{t('Tap the Share button in Safari, then “Add to Home Screen”.')}</p>
            )}
          </section>
        )}
        <Feedback />
        <AdminLink />
      </main>
      {removing && (
        <Sheet open onClose={() => setRemoving(null)} title={t('Remove this address?')}>
          <p className="mb-4">
            {t(removing.label)}: {removing.text}
          </p>
          <button className={btn} onClick={() => setRemoving(null)}>
            {t('Keep it')}
          </button>
          <button className={`${btn2} mt-3 text-danger!`} onClick={() => remove(removing.id)}>
            {t('Yes, remove')}
          </button>
        </Sheet>
      )}
    </>
  )
}

// Shown only on a phone where a team member has signed in at /admin and is listed in `admins`.
function AdminLink() {
  const [admin, setAdmin] = useState(false)
  useEffect(() => {
    db?.auth.getSession().then(async ({ data }) => {
      const id = data.session?.user.id
      if (!id) return
      const { data: row } = await db!.from('admins').select('user_id').eq('user_id', id).maybeSingle()
      setAdmin(!!row)
    })
  }, [])
  if (!admin) return null
  return (
    <Link href="/admin" className={btn}>
      Admin dashboard
    </Link>
  )
}
