/* PORTULANO — DrillNiveis (§5.4). Cada nível da descida tem
   unidade visual própria, para o usuário saber onde está:
     anel (jurisdição) → ponto (praça) → marca (instituição) → ficha (veículo)
   O caminho fica sempre visível e o retorno é previsível. */
import type { JSX } from 'react'
import { TEXTS } from '@/lib/portulano/constants'
import { formatIndex, formatPercent } from '@/lib/portulano/format'
import { cn } from '@/lib/utils'

export interface DrillLevel {
  key: string
  label: string
  value: string | null
  meta?: string
  active?: boolean
}

interface DrillNiveisProps {
  /** Um item por nível já percorrido, do mais amplo ao mais estreito. */
  trail: DrillLevel[]
  onBack: () => void
  canBack: boolean
  className?: string
}

/* A gramática: cada nível tem uma forma distinta, não só um texto diferente. */
function Glyph({ level }: { level: number }): JSX.Element {
  if (level === 0) {
    return (
      <span
        aria-hidden
        className="inline-block h-4 w-4 shrink-0 rounded-full border-2 border-ink"
      />
    )
  }
  if (level === 1) {
    return <span aria-hidden className="inline-block h-2.5 w-2.5 shrink-0 rounded-full bg-ink" />
  }
  if (level === 2) {
    return <span aria-hidden className="inline-block h-3 w-1.5 shrink-0 bg-brass" />
  }
  return (
    <span aria-hidden className="inline-block h-3 w-3 shrink-0 border border-dashed border-ink" />
  )
}

export default function DrillNiveis({
  trail,
  onBack,
  canBack,
  className,
}: DrillNiveisProps): JSX.Element {
  return (
    <section
      className={cn('border border-line bg-paper', className)}
      aria-label={TEXTS.carta.drillsTitle}
    >
      <header className="flex flex-wrap items-center justify-between gap-x-4 gap-y-1 border-b border-line px-4 py-2">
        <div>
          <h2 className="text-[11px] uppercase tracking-[0.16em] text-ink-soft">
            {TEXTS.carta.drillsTitle}
          </h2>
          <p className="mt-0.5 text-[10px] text-ink-soft">{TEXTS.carta.drillsHint}</p>
        </div>
        {canBack ? (
          <button
            type="button"
            onClick={onBack}
            className="min-h-[44px] px-2 text-[10px] uppercase tracking-[0.12em] text-brass"
          >
            {TEXTS.carta.drillBack}
          </button>
        ) : null}
      </header>

      {trail.length === 0 ? (
        <p className="px-4 py-4 text-sm text-ink-soft">{TEXTS.carta.drillEmpty}</p>
      ) : (
        <ol className="divide-y divide-line">
          {trail.map((step, index) => (
            <li
              key={step.key}
              className={cn('flex items-center gap-3 px-4 py-2', step.active && 'bg-paper-deep')}
              style={{ paddingLeft: `${16 + index * 16}px` }}
            >
              <Glyph level={index} />
              <div className="min-w-0 flex-1">
                <p className="text-[9px] uppercase tracking-[0.12em] text-ink-soft">
                  {[
                    TEXTS.carta.drillLevel1,
                    TEXTS.carta.drillLevel2,
                    TEXTS.carta.drillLevel3,
                    TEXTS.carta.drillLevel4,
                  ][index] ?? step.key}
                </p>
                <p className="truncate text-sm text-ink">
                  {step.value === null ? TEXTS.status.missing : step.value}
                </p>
              </div>
              {step.meta ? (
                <span className="tabular shrink-0 text-xs text-ink-soft">{step.meta}</span>
              ) : null}
            </li>
          ))}
        </ol>
      )}
    </section>
  )
}

/** Monta o caminho a partir do que a página já sabe, sem inventar nível. */
export const buildTrail = (
  countryName: string | null,
  cityName: string | null,
  institutionName: string | null,
  vehicleName: string | null,
  ilp: number | null,
  ctp: number | null,
): DrillLevel[] => {
  const trail: DrillLevel[] = []
  if (countryName) {
    trail.push({
      key: 'pais',
      label: countryName,
      value: countryName,
      meta: ilp === null ? TEXTS.status.missing : `${formatIndex(ilp)}${TEXTS.ilp.scale}`,
    })
  }
  if (cityName) {
    trail.push({ key: 'praca', label: cityName, value: cityName })
  }
  if (institutionName) {
    trail.push({ key: 'instituicao', label: institutionName, value: institutionName })
  }
  if (vehicleName) {
    trail.push({
      key: 'ficha',
      label: vehicleName,
      value: vehicleName,
      meta: ctp === null ? TEXTS.status.missing : formatPercent(ctp),
      active: true,
    })
  }
  return trail
}
