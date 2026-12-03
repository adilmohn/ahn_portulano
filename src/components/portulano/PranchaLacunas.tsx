/* PORTULANO — Prancha de Lacunas Declaradas (Instrução §3.4, Onda 3).
   O vazio é um ativo do produto: aqui ele é contado, localizado e datado.
   Nenhum campo nulo vira zero, traço vazio ou interpolação. */
import type { JSX } from 'react'
import { TEXTS } from '@/lib/portulano/constants'
import { formatDate } from '@/lib/portulano/format'

export interface DeclaredGap {
  id: string
  place: string
  country: string
  layer: string
  reason: string
  declaredAt: string | null
}

export default function PranchaLacunas({ gaps }: { gaps: DeclaredGap[] }): JSX.Element {
  return (
    <section className="border border-line bg-paper" aria-label={TEXTS.carta.gapsTitle}>
      <header className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1 border-b border-line px-4 py-3">
        <div>
          <h2 className="font-serif text-base text-ink">{TEXTS.carta.gapsTitle}</h2>
          <p className="mt-0.5 text-[10px] uppercase tracking-[0.12em] text-ink-soft">
            {TEXTS.carta.gapsHint}
          </p>
        </div>
        <span className="tabular text-sm text-ink">{TEXTS.carta.gapsCount(gaps.length)}</span>
      </header>

      {gaps.length === 0 ? (
        <p className="px-4 py-6 text-sm text-ink-soft">{TEXTS.carta.gapsEmpty}</p>
      ) : (
        <ol className="divide-y divide-line">
          {gaps.map((gap) => (
            <li
              key={gap.id}
              className="grid grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-x-4 gap-y-1 px-4 py-3"
            >
              {/* MarcaLacuna: contorno tracejado, objeto de primeira classe */}
              <span
                aria-hidden
                className="portulano-hatch inline-block h-5 w-5 shrink-0 border border-dashed border-slate"
              />
              <div className="min-w-0">
                <p className="truncate text-sm text-ink">
                  {gap.place}
                  <span className="text-ink-soft"> · {gap.country}</span>
                </p>
                <p className="text-xs text-ink-soft">{gap.reason}</p>
              </div>
              <div className="text-right">
                <p className="text-[10px] uppercase tracking-[0.1em] text-ink-soft">{gap.layer}</p>
                <p className="tabular text-[10px] text-ink-soft">
                  {gap.declaredAt ? formatDate(gap.declaredAt) : TEXTS.status.missing}
                </p>
              </div>
            </li>
          ))}
        </ol>
      )}

      <footer className="border-t border-line px-4 py-3 text-[10px] leading-relaxed text-ink-soft">
        {TEXTS.carta.gapsNote}
      </footer>
    </section>
  )
}
