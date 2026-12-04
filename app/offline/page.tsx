'use client'
import { CALL_NUMBER } from '@/lib/config'
import { useT } from '@/lib/store'
import { Wordmark } from '@/components/ui'

// Shown by the service worker when a page was never opened before and there is no signal.
export default function Offline() {
  const t = useT()
  return (
    <main className="flex min-h-dvh flex-col justify-center px-6 py-10">
      <div className="mb-8 grid h-20 place-items-center rounded-card bg-black">
        <Wordmark className="h-7 w-auto" />
      </div>
      <h1 className="text-display">{t('No internet connection')}</h1>
      <p className="mt-2 text-label text-muted">
        {t('This page has not been opened on this phone yet. Pages you have opened before still work. A phone call does not need the internet.')}
      </p>
      <a
        href={`tel:${CALL_NUMBER}`}
        className="mt-6 flex min-h-12 items-center justify-center rounded-btn bg-primary text-base font-bold text-white simple:h-14"
      >
        {t('Call us to book')}
      </a>
      {/* Plain link on purpose: a full page load is what re-checks the connection. */}
      {/* eslint-disable-next-line @next/next/no-html-link-for-pages */}
      <a href="/" className="mt-3 flex h-12 items-center justify-center rounded-btn border-2 border-field text-base font-bold text-ink simple:h-14">
        {t('Try again')}
      </a>
    </main>
  )
}
