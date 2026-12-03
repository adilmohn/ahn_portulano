/* PORTULANO — page not found. */
import { Link } from 'react-router-dom'
import { TEXTS, ROUTES } from '@/lib/portulano/constants'

export default function NotFound() {
  return (
    <div className="mx-auto w-full max-w-[720px] px-4 py-20">
      <h1 className="font-serif text-3xl text-ink">{TEXTS.errors.notFoundTitle}</h1>
      <p className="mt-3 text-sm leading-relaxed text-ink-soft">{TEXTS.errors.notFoundBody}</p>
      <Link
        to={ROUTES.home}
        className="mt-6 inline-flex min-h-[44px] items-center border border-line px-4 text-sm uppercase tracking-[0.14em] text-ink hover:border-brass hover:text-brass"
      >
        {TEXTS.errors.notFoundAction}
      </Link>
    </div>
  )
}
