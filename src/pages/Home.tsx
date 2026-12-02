/* ATLAS — home page: headline, three blocks, live numbers and the positioning line. */
import { Link } from 'react-router-dom'
import { TEXTS, ROUTES } from '@/lib/atlas/constants'

const BLOCKS = [
  { title: TEXTS.home.blockMapTitle, body: TEXTS.home.blockMapBody, to: ROUTES.map },
  { title: TEXTS.home.blockLabelTitle, body: TEXTS.home.blockLabelBody, to: ROUTES.labelIndex },
  { title: TEXTS.home.blockAdvisorTitle, body: TEXTS.home.blockAdvisorBody, to: ROUTES.advisor },
]

export default function Home() {
  return (
    <div className="mx-auto w-full max-w-[1200px] px-4 py-12 md:py-16">
      <header className="max-w-3xl">
        <p className="text-[11px] uppercase tracking-[0.24em] text-brass">{TEXTS.productTagline}</p>
        <h1 className="mt-3 font-serif text-3xl leading-tight text-ink md:text-5xl">
          {TEXTS.home.headline}
        </h1>
        <p className="mt-4 text-base leading-relaxed text-ink-soft">{TEXTS.home.subtitle}</p>
      </header>

      <div className="mt-10 grid gap-3 md:grid-cols-3">
        {BLOCKS.map((block) => (
          <Link
            key={block.title}
            to={block.to}
            className="group flex min-h-[180px] flex-col justify-between border border-line bg-paper-deep p-5 transition-colors hover:border-brass"
          >
            <div>
              <h2 className="font-serif text-xl uppercase tracking-[0.14em] text-ink">
                {block.title}
              </h2>
              <p className="mt-2 text-sm leading-relaxed text-ink-soft">{block.body}</p>
            </div>
            <span className="mt-4 text-xs uppercase tracking-[0.14em] text-brass">
              {TEXTS.home.open} →
            </span>
          </Link>
        ))}
      </div>

      {/* Instrução §4: os contadores "Jurisdições / Veículos / Lacunas" foram
          removidos sem substituição — em demonstração, comunicam escassez. */}
      <p className="mt-10 border-l-2 border-brass pl-4 font-serif text-lg leading-relaxed text-ink md:text-2xl">
        {TEXTS.positioning}
      </p>

      <p className="mt-8 text-xs leading-relaxed text-ink-soft">{TEXTS.footer.fictional}</p>
    </div>
  )
}
