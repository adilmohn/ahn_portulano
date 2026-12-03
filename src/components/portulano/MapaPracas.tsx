/* PORTULANO — MapaPracas (Instrução §3.1 e §6.1). Cada praça é um conjunto de
   anéis concêntricos: veículo → instituição → jurisdição → saída. A espessura
   do anel é o custo daquela camada; o raio externo é o custo de posse.
   Sem pino, sem zoom genérico. Onde a camada não tem decomposição, o anel é
   hachurado e declarado — nunca estimado. */
import { useMemo, useState } from 'react'
import type { JSX } from 'react'
import { TEXTS } from '@/lib/portulano/constants'
import { formatIndex, formatPercent } from '@/lib/portulano/format'
import { LAYER_LABEL, type OwnershipLayer } from '@/lib/portulano/layers'
import { cn } from '@/lib/utils'

export interface PracticeSpot {
  id: string
  name: string
  country: string
  /** CTP 5 anos, percent of capital. Null is a declared gap. */
  ctp: number | null
  ilp: number | null
  layers: OwnershipLayer[]
  deltaReference: number | null
  withData: number
  withoutData: number
}

interface MapaPracasProps {
  spots: PracticeSpot[]
  selected: string | null
  onSelect: (id: string) => void
  referenceName?: string
}

const R_MAX = 46
const R_MIN = 14
const GAP_RING = 6

/* Fixed reading order so the same position always means the same layer. */
const ORDER: Array<'veiculo' | 'instituicao' | 'jurisdicao' | 'saida'> = [
  'veiculo',
  'instituicao',
  'jurisdicao',
  'saida',
]

const LAYER_TONE: Record<string, string> = {
  veiculo: 'hsl(var(--ink) / 0.78)',
  instituicao: 'hsl(var(--ink) / 0.52)',
  jurisdicao: 'hsl(var(--ink) / 0.32)',
  saida: 'hsl(var(--brass) / 0.85)',
}

function Rings({ spot, selected }: { spot: PracticeSpot; selected: boolean }): JSX.Element {
  const present = spot.layers.filter((layer) => layer.value !== null && (layer.value ?? 0) > 0)
  const totalKnown = present.reduce((sum, layer) => sum + (layer.value ?? 0), 0)
  /* Dois estados distintos, e o guardrail exige separá-los:
     - lacuna: não há custo de posse calculado (ctp nulo);
     - não decomposto: o custo existe, a divisão por camada não foi declarada. */
  const isGap = spot.ctp === null
  const isUndecomposed = !isGap && present.length === 0

  /* Each ring's outer radius is proportional to the accumulated cost. */
  let acc = 0
  const radii = ORDER.map((kind) => {
    const layer = spot.layers.find((item) => item.kind === kind)
    const value = layer?.value ?? null
    if (isGap || value === null || totalKnown === 0) return null
    acc += value
    return R_MIN + (acc / totalKnown) * (R_MAX - R_MIN)
  })

  const outer = isGap
    ? R_MAX * 0.55
    : isUndecomposed
      ? R_MAX
      : ((radii.filter(Boolean).at(-1) as number) ?? R_MIN)

  return (
    <svg
      viewBox="-56 -56 112 112"
      className="h-full w-full"
      role="img"
      aria-label={`${spot.name}: ${spot.ctp === null ? TEXTS.status.missing : formatPercent(spot.ctp)}`}
    >
      {/* anel de lacuna: contorno tracejado, objeto de primeira classe */}
      {isGap ? (
        <>
          <circle
            r={outer}
            fill="none"
            stroke="hsl(var(--slate))"
            strokeWidth={1}
            strokeDasharray="3 3"
          />
          <circle r={outer - GAP_RING} fill="hsl(var(--slate) / 0.10)" stroke="none" />
        </>
      ) : isUndecomposed ? (
        <>
          {/* O custo de posse existe; a divisão por camada não foi declarada.
              Faixa hachurada com a legenda "não decomposto" — nunca dividida
              por estimativa (Instrução §3.1). */}
          <defs>
            <pattern
              id="portulano-undecomposed"
              width="4"
              height="4"
              patternUnits="userSpaceOnUse"
              patternTransform="rotate(45)"
            >
              <line
                x1="0"
                y1="0"
                x2="0"
                y2="4"
                stroke="hsl(var(--ink))"
                strokeWidth="1"
                strokeOpacity="0.3"
              />
            </pattern>
          </defs>
          <circle r={outer} fill="url(#portulano-undecomposed)" stroke="none" />
          <circle
            r={outer}
            fill="none"
            stroke="hsl(var(--ink))"
            strokeWidth={1}
            strokeDasharray="3 3"
          >
            <title>{TEXTS.carta.platesUndecomposed}</title>
          </circle>
        </>
      ) : (
        ORDER.map((kind, index) => {
          const r = radii[index]
          if (r === null) return null
          const layer = spot.layers.find((item) => item.kind === kind)
          return (
            <circle
              key={kind}
              r={r}
              fill={layer?.undecomposed ? 'hsl(var(--slate) / 0.18)' : LAYER_TONE[kind]}
              stroke="hsl(var(--paper))"
              strokeWidth={0.8}
            >
              <title>
                {`${LAYER_LABEL[kind]} · ${layer?.value === null || layer === undefined ? TEXTS.status.missing : formatPercent(layer.value)}`}
              </title>
            </circle>
          )
        })
      )}

      {/* núcleo: identifica a praça */}
      <circle
        r={outer * 0.22}
        fill="hsl(var(--paper))"
        stroke="hsl(var(--ink))"
        strokeWidth={selected ? 1.8 : 1}
      />
      {isGap ? (
        <text
          textAnchor="middle"
          y={2.5}
          fontSize={7}
          fill="hsl(var(--slate))"
          style={{ letterSpacing: '0.06em' }}
        >
          —
        </text>
      ) : null}
    </svg>
  )
}

export default function MapaPracas({
  spots,
  selected,
  onSelect,
  referenceName = 'Irlanda',
}: MapaPracasProps): JSX.Element {
  const [focus, setFocus] = useState<string | null>(null)
  const matrix = useMemo(() => spots.filter((spot) => spot.ctp !== null), [spots])
  const gaps = useMemo(() => spots.filter((spot) => spot.ctp === null), [spots])

  const scaleMax = matrix.length ? Math.max(...matrix.map((spot) => spot.ctp as number)) * 1.08 : 10

  return (
    <section className="border border-line bg-paper" aria-label={TEXTS.carta.platesTitle}>
      <header className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1 border-b border-line px-4 py-3">
        <div>
          <h2 className="font-serif text-base text-ink">{TEXTS.carta.platesTitle}</h2>
          <p className="mt-0.5 text-[10px] uppercase tracking-[0.12em] text-ink-soft">
            {TEXTS.carta.platesHint}
          </p>
        </div>
        <div className="flex items-center gap-3 text-[10px] uppercase tracking-[0.1em] text-ink-soft">
          <span>
            {TEXTS.carta.platesReference}: <strong className="text-ink">{referenceName}</strong>
          </span>
        </div>
      </header>

      {/* legenda dos anéis: instrumento, não semáforo */}
      <div className="flex flex-wrap items-center gap-x-5 gap-y-1 border-b border-line px-4 py-2 text-[10px] uppercase tracking-[0.1em] text-ink-soft">
        {ORDER.map((kind) => (
          <span key={kind} className="inline-flex items-center gap-1.5">
            <span
              aria-hidden
              className="inline-block h-2.5 w-2.5 rounded-full"
              style={{ background: LAYER_TONE[kind] }}
            />
            {LAYER_LABEL[kind]}
          </span>
        ))}
        <span className="inline-flex items-center gap-1.5">
          <span
            aria-hidden
            className="portulano-hatch inline-block h-2.5 w-2.5 rounded-full border border-slate"
          />
          {TEXTS.carta.platesUndecomposed}
        </span>
        <span className="ml-auto">{TEXTS.carta.platesScale(formatPercent(scaleMax))}</span>
      </div>

      <ul className="grid grid-cols-2 gap-px bg-line sm:grid-cols-3 lg:grid-cols-4">
        {spots.map((spot) => {
          const isSelected = selected === spot.id
          const isFocus = focus === spot.id
          return (
            <li key={spot.id} className="bg-paper">
              <button
                type="button"
                onClick={() => onSelect(spot.id)}
                onFocus={() => setFocus(spot.id)}
                onBlur={() => setFocus((current) => (current === spot.id ? null : current))}
                aria-pressed={isSelected}
                aria-label={TEXTS.carta.platesAria(
                  spot.name,
                  spot.ilp,
                  spot.ctp,
                  spot.withData,
                  spot.withoutData,
                )}
                className={cn(
                  'group flex h-full w-full flex-col gap-1 px-3 py-3 text-left transition-colors',
                  isSelected ? 'bg-paper-deep' : 'hover:bg-paper-deep/60',
                  'focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-brass',
                )}
              >
                <div className="flex items-baseline justify-between gap-2">
                  <span className="truncate text-[11px] uppercase tracking-[0.1em] text-ink-soft">
                    {spot.name}
                  </span>
                  <span
                    className={cn('tabular text-xs', spot.ilp === null ? 'text-slate' : 'text-ink')}
                  >
                    {spot.ilp === null ? TEXTS.status.missing : `${formatIndex(spot.ilp)}`}
                  </span>
                </div>

                <div className="mx-auto aspect-square w-[74%] max-w-[132px]">
                  <Rings spot={spot} selected={isSelected} />
                </div>

                <div className="tabular text-sm text-ink">
                  {spot.ctp === null ? TEXTS.status.missing : formatPercent(spot.ctp)}
                </div>
                <div className="tabular text-[10px] text-ink-soft">
                  {spot.deltaReference === null
                    ? TEXTS.carta.platesGapLabel
                    : `${spot.deltaReference > 0 ? '+' : ''}${formatPercent(spot.deltaReference)} vs ${referenceName}`}
                </div>
                {isFocus ? (
                  <div className="mt-1 flex flex-wrap gap-x-3 gap-y-0.5 border-t border-line pt-1 text-[9px] uppercase tracking-[0.08em] text-ink-soft">
                    {spot.layers.map((layer) => (
                      <span key={layer.kind}>
                        {LAYER_LABEL[layer.kind]}{' '}
                        <span className="tabular text-ink">
                          {layer.value === null ? TEXTS.status.missing : formatPercent(layer.value)}
                        </span>
                      </span>
                    ))}
                  </div>
                ) : null}
              </button>
            </li>
          )
        })}
      </ul>

      {gaps.length > 0 ? (
        <footer className="border-t border-line px-4 py-2 text-[10px] uppercase tracking-[0.1em] text-ink-soft">
          {TEXTS.carta.platesGapCount(gaps.length)}
        </footer>
      ) : null}
    </section>
  )
}
