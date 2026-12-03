/* PORTULANO — EscalaAtrito. A graduated 0–100 bar with the band limits published
   on the component itself, plus an optional marker for the vehicle in view.
   It is a reading instrument, not a traffic light: position on a scale, never
   three colour buckets. */
import { TEXTS } from '@/lib/portulano/constants'
import { formatIndex } from '@/lib/portulano/format'
import { cn } from '@/lib/utils'

interface EscalaAtritoProps {
  /** ILP of the vehicle or practice in view, 0–100. Null renders the declared absence. */
  value: number | null
  /** Optional second marker: the practice average, drawn hollow. */
  reference?: number | null
  /** Label printed before the value, e.g. the practice name. */
  label?: string
  size?: 'sm' | 'md'
  className?: string
  /** Date of the measurement, printed at the right end. */
  measuredAt?: string
  /** The title above the scale is drawn by the parent when this is false. */
  showLabel?: boolean
}

const BANDS = [
  { key: 'high', from: 0, to: 39, label: TEXTS.ilp.bandHigh },
  { key: 'mid', from: 40, to: 59, label: TEXTS.ilp.bandMid },
  { key: 'low', from: 60, to: 100, label: TEXTS.ilp.bandLow },
] as const

/* Guardrail da Seção 4: paleta monocromática com um único acento, semáforo de
   três cores proibido. A escala é uma barra contínua; a posição marca o valor. */
const BAND_TONE: Record<string, string> = {
  high: 'bg-ink/25',
  mid: 'bg-ink/15',
  low: 'bg-ink/10',
}

export default function EscalaAtrito({
  value,
  reference,
  label,
  size = 'md',
  className,
  measuredAt,
  showLabel = true,
}: EscalaAtritoProps) {
  const clamped = value === null ? null : Math.min(100, Math.max(0, value))
  const refClamped =
    reference === undefined || reference === null ? null : Math.min(100, Math.max(0, reference))
  const barHeight = size === 'sm' ? 'h-2' : 'h-2.5'

  return (
    <div className={cn('w-full', className)}>
      <div className="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-1">
        <span className="text-[10px] uppercase tracking-[0.14em] text-ink-soft">
          {showLabel ? (label ?? TEXTS.ilp.short) : ''}
        </span>
        <span className="flex items-baseline gap-1.5">
          <span className={cn('tabular text-ink', size === 'sm' ? 'text-base' : 'text-xl')}>
            {clamped === null ? TEXTS.status.missing : formatIndex(clamped)}
          </span>
          {clamped === null ? null : (
            <span className="text-[10px] text-ink-soft">{TEXTS.ilp.scale}</span>
          )}
          {clamped === null ? null : (
            <span className="ml-1 text-[10px] uppercase tracking-[0.1em] text-ink-soft">
              {clamped >= 60
                ? TEXTS.status.favorable
                : clamped >= 40
                  ? TEXTS.status.attention
                  : TEXTS.status.unfavorable}
            </span>
          )}
        </span>
      </div>

      <div
        className="relative mt-1.5"
        role="img"
        aria-label={`${TEXTS.ilp.name}: ${clamped === null ? TEXTS.status.missing : formatIndex(clamped)} ${TEXTS.ilp.scale}. ${TEXTS.ilp.bands}`}
      >
        <div className={cn('flex w-full overflow-hidden border border-line', barHeight)}>
          {BANDS.map((band) => (
            <span
              key={band.key}
              className={cn('block h-full', BAND_TONE[band.key])}
              style={{ width: `${band.to - band.from + (band.key === 'high' ? 1 : 1)}%` }}
              aria-hidden
            />
          ))}
          {clamped === null ? (
            <span className="portulano-hatch absolute inset-0" aria-hidden />
          ) : null}
        </div>

        {/* band limits, published on the component */}
        <div className="relative mt-0.5 h-3">
          {[0, 39, 60, 100].map((tick) => (
            <span
              key={tick}
              className="absolute -translate-x-1/2 text-[9px] tabular text-ink-soft"
              style={{ left: `${tick}%` }}
            >
              {tick}
            </span>
          ))}
        </div>

        {clamped !== null ? (
          <span
            className="absolute -top-1 h-4 w-[2px] bg-ink"
            style={{ left: `calc(${clamped}% - 1px)` }}
            aria-hidden
          />
        ) : null}

        {refClamped !== null ? (
          <span
            className="absolute -top-1 h-4 w-[2px] border-l border-dashed border-brass"
            style={{ left: `calc(${refClamped}% - 1px)` }}
            aria-hidden
          />
        ) : null}
      </div>

      <div className="mt-1 flex flex-wrap items-center justify-between gap-x-3 text-[9px] uppercase tracking-[0.1em] text-ink-soft">
        <span>{TEXTS.ilp.bands}</span>
        {measuredAt ? <span>{measuredAt}</span> : null}
      </div>
    </div>
  )
}
