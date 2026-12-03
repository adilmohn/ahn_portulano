/* PORTULANO — CorteCusto. The signature object: a vertical section from "your
   pocket" down to "the asset", each layer of ownership drawn as a geological
   stratum whose thickness is that layer's cost in percent of capital.
   Labels on the left with hairline leaders, values on the right. The ILP sits
   at the top of the section with its scale. */
import { TEXTS } from '@/lib/portulano/constants'
import { formatIndex, formatPercent } from '@/lib/portulano/format'
import { cn } from '@/lib/utils'

export interface CorteStratum {
  key: string
  label: string
  /** Cost of this layer, in percent of capital, over five years. */
  value: number | null
  /** When true the layer has no decomposition: drawn hatched, declared. */
  undecomposed?: boolean
}

interface CorteCustoProps {
  strata: CorteStratum[]
  /** Total cost of ownership over five years, in percent. */
  ctp: number | null
  /** ILP, 0–100. */
  ilp: number | null
  costPenalty: number | null
  costCap: number
  complexityPenalty: number | null
  complexityCap: number
  measuredAt?: string
  className?: string
}

const MIN_WEIGHT = 0.35

export default function CorteCusto({
  strata,
  ctp,
  ilp,
  costPenalty,
  costCap,
  complexityPenalty,
  complexityCap,
  measuredAt,
  className,
}: CorteCustoProps) {
  const known = strata.filter((item) => item.value !== null)
  const total = known.reduce((sum, item) => sum + (item.value ?? 0), 0)
  const max = total > 0 ? Math.max(...known.map((item) => item.value ?? 0)) : 1

  return (
    <section
      className={cn('border border-line bg-paper', className)}
      aria-label={TEXTS.label.memoryTitle}
    >
      <header className="border-b border-line px-4 py-3">
        <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
          <h2 className="font-serif text-base text-ink">{TEXTS.label.memoryTitle}</h2>
          <p className="text-[10px] uppercase tracking-[0.12em] text-ink-soft">
            {TEXTS.label.memoryIntro}
          </p>
        </div>

        <div className="mt-2 flex items-baseline justify-between border-t border-line pt-2">
          <span className="text-[10px] uppercase tracking-[0.14em] text-ink-soft">
            {TEXTS.label.lineTotal}
          </span>
          <span className="tabular text-lg text-ink">{formatPercent(ctp)}</span>
        </div>

        <p className="mt-1 text-[10px] text-ink-soft">
          {TEXTS.ilp.short} {ilp === null ? TEXTS.status.missing : formatIndex(ilp)}
          {ilp === null ? '' : TEXTS.ilp.scale}
          {ilp === null
            ? ''
            : ` · ${ilp >= 60 ? TEXTS.status.favorable : ilp >= 40 ? TEXTS.status.attention : TEXTS.status.unfavorable}`}
        </p>
      </header>

      {strata.length === 0 || total === 0 ? (
        <p className="px-4 py-6 text-sm text-ink-soft">{TEXTS.label.missingBlock}</p>
      ) : (
        <ol className="px-4 py-3">
          {strata.map((stratum) => {
            const value = stratum.value
            const weight = value === null ? MIN_WEIGHT : Math.max(MIN_WEIGHT, (value / max) * 6)
            return (
              <li
                key={stratum.key}
                className="grid grid-cols-[minmax(0,1fr)_auto] items-stretch gap-3"
              >
                <div className="flex items-center gap-2 py-0.5">
                  <span className="shrink-0 text-[10px] uppercase tracking-[0.1em] text-ink-soft">
                    {stratum.label}
                  </span>
                  <span className="h-px flex-1 bg-line" aria-hidden />
                </div>

                <div className="flex items-center gap-3 py-0.5">
                  <span className="tabular text-sm text-ink">
                    {value === null ? TEXTS.status.missing : formatPercent(value)}
                  </span>
                  <span
                    aria-hidden
                    className={cn(
                      'block w-10 border border-ink/25',
                      stratum.undecomposed || value === null ? 'portulano-hatch' : 'bg-brass-soft',
                    )}
                    style={{ height: `${weight}px` }}
                  />
                </div>
              </li>
            )
          })}
        </ol>
      )}

      <footer className="grid grid-cols-2 gap-3 border-t border-line px-4 py-3">
        <div>
          <p className="text-[9px] uppercase tracking-[0.1em] text-ink-soft">
            {TEXTS.label.lineCostPenalty}
          </p>
          <p className="tabular text-sm text-ink">
            {costPenalty === null ? TEXTS.status.missing : formatIndex(costPenalty)}
            <span className="text-[9px] text-ink-soft"> / {costCap}</span>
          </p>
        </div>
        <div>
          <p className="text-[9px] uppercase tracking-[0.1em] text-ink-soft">
            {TEXTS.label.lineComplexity}
          </p>
          <p className="tabular text-sm text-ink">
            {complexityPenalty === null ? TEXTS.status.missing : formatIndex(complexityPenalty)}
            <span className="text-[9px] text-ink-soft"> / {complexityCap}</span>
          </p>
        </div>
      </footer>
    </section>
  )
}
