'use client'
import { CALL_NUMBER } from '@/lib/config'
import { useT } from '@/lib/store'

// Shown by the service worker when a page was never opened before and there is no signal.
export default function Offline() {
  const t = useT()
  return (
    <main className="flex min-h-dvh flex-col justify-center px-6 py-10">
      <h1 className="text-display">{t('No internet connection')}</h1>
      <p className="mt-2 text-base text-muted">
        {t('This page has not been opened on this phone yet. Pages you have opened before still work. A phone call does not need the internet.')}
      </p>
      <a
        href={`tel:${CALL_NUMBER}`}
        className="mt-6 flex min-h-14 items-center justify-center rounded-btn bg-primary text-base font-bold text-white simple:h-16 simple:text-lg"
      >
        {t('Call us to book')}
      </a>
      {/* Plain link on purpose: a full page load is what re-checks the connection. */}
      {/* eslint-disable-next-line @next/next/no-html-link-for-pages */}
      <a href="/" className="mt-3 flex h-14 items-center justify-center rounded-btn border-hair border-line text-base font-bold text-ink">
        {t('Try again')}
      </a>
    </main>
  )
}
