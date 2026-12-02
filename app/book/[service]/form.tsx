'use client'
import { useRouter } from 'next/navigation'
import { useState } from 'react'
import { BOOKABLE, money } from '@/lib/config'
import { useStore } from '@/lib/store'
import { Icon, NOW, Screen, WhenPicker, btn, input, whenOk, whenText, type When } from '@/components/ui'

// One booking form for the visit-style services (cleaning, laundry, AC, pest control).
// The draft's `service` is the service key, so Book again and My orders show the right photo.
export default function BookForm({ serviceKey }: { serviceKey: string }) {
  const s = BOOKABLE.find((x) => x.key === serviceKey)!
  const { setDraft } = useStore()
  const router = useRouter()
  const [issue, setIssue] = useState('')
  const [note, setNote] = useState('')
  const [when, setWhen] = useState<When>(NOW)

  const next = () => {
    const details: Record<string, string> = {}
    if (issue) details.Request = issue
    if (note.trim()) details.Note = note.trim()
    details.When = whenText(when)
    setDraft({ service: s.key, title: s.name, href: `/book/${s.key}`, details, bill: [s.charge] })
    router.push('/confirm')
  }

  return (
    <Screen
      title={s.name}
      footer={
        <button className={btn} disabled={!whenOk(when)} onClick={next}>
          Continue · {money(s.charge.amount)}
        </button>
      }
    >
      <div className="flex gap-3 rounded-card bg-primary-tint p-4">
        <Icon d="shield" className="size-6 shrink-0 text-primary" />
        <p className="text-sm">
          <span className="font-bold">
            {s.charge.label} {money(s.charge.amount)}.
          </span>{' '}
          {s.intro}
        </p>
      </div>

      <h2 className="mt-6 mb-3 text-section">{s.question}</h2>
      <div className="grid grid-cols-2 gap-3">
        {s.issues.map((x) => (
          <button
            key={x}
            aria-pressed={issue === x}
            onClick={() => setIssue(issue === x ? '' : x)}
            className={`min-h-14 rounded-card border px-3 py-2 text-left text-base font-semibold ${issue === x ? 'border-primary bg-primary-tint' : 'border-line'}`}
          >
            {x}
          </button>
        ))}
      </div>
      <label className="mt-4 block">
        <span className="mb-2 block text-sm font-semibold">
          Anything else? <span className="font-normal text-muted">(optional)</span>
        </span>
        <textarea rows={2} className={input} value={note} onChange={(e) => setNote(e.target.value)} />
      </label>

      <WhenPicker title="When should they arrive?" value={when} onChange={setWhen} />
    </Screen>
  )
}
