'use client'
import { useState } from 'react'
import { db, timeout } from '@/lib/db'
import { useStore, useT } from '@/lib/store'
import { Sheet, btn, btn2, input } from './ui'

export default function Feedback() {
  const { name, phone } = useStore()
  const t = useT()
  const [open, setOpen] = useState(false)
  const [message, setMessage] = useState('')
  const [state, setState] = useState<'idle' | 'busy' | 'sent' | 'failed'>('idle')
  if (!db) return null

  const send = async () => {
    setState('busy')
    try {
      const { error } = await db!.from('feedback').insert({ name, phone, message: message.trim() }).abortSignal(timeout())
      if (error) throw error
      setMessage('')
      setState('sent')
    } catch {
      setState('failed') // the typed message stays in the box
    }
  }

  return (
    <>
      <button
        onClick={() => {
          setState('idle')
          setOpen(true)
        }}
        className={btn2}
      >
        {t('Tell us what you think')}
      </button>
      <Sheet open={open} onClose={() => setOpen(false)} title={t('Your feedback')}>
        {state === 'sent' ? (
          <>
            <p role="status" className="mb-4 text-card">{t('Thank you. We have received it.')}</p>
            <button className={btn} onClick={() => setOpen(false)}>{t('Close')}</button>
          </>
        ) : (
          <>
            <textarea
              className={input}
              rows={5}
              maxLength={2000}
              aria-label={t('Your feedback')}
              placeholder={t('What was easy? What was hard? What else do you need?')}
              value={message}
              onChange={(e) => setMessage(e.target.value)}
            />
            <button className={`${btn} mt-3`} disabled={!message.trim() || state === 'busy'} onClick={send}>
              {state === 'busy' ? t('Sending…') : t('Send feedback')}
            </button>
            {state === 'failed' && <p role="alert" className="mt-3 text-danger">{t('Could not send. Check your internet and try again.')}</p>}
          </>
        )}
      </Sheet>
    </>
  )
}
