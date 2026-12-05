/* PORTULANO — EvolucaoCusto. A curva do custo acumulado de posse, ano a ano,
   sobre pergaminho, em SVG puro. Linha em azul-tinta, acento ocre no ponto final,
   eixos e rótulos discretos. Instrumento de leitura, não ornamento. */
import { TEXTS } from '@/lib/portulano/constants'
import { formatPercent } from '@/lib/portulano/format'
import type { CostEvolution } from '@/lib/portulano/evolution'
import { cn } from '@/lib/utils'

interface EvolucaoCustoProps {
  evolution: CostEvolution
  /** Nome do ativo em vista, para a descrição acessível. */
  vehicleName: string
  className?: string
}

/* Canvas interno do SVG; o gráfico escala com a largura via viewBox. */
const W = 640
const H = 240
const PAD = { top: 16, right: 20, bottom: 34, left: 52 }

export default function EvolucaoCusto({ evolution, vehicleName, className }: EvolucaoCustoProps) {
  const { points, missingFields } = evolution

  if (points.length === 0) {
    return (
      <p className="border border-dashed border-slate px-4 py-3 text-xs text-ink-soft">
        {TEXTS.label.evolutionMissing} {TEXTS.label.missingFields}: {missingFields.join(', ')}
      </p>
    )
  }

  const innerW = W - PAD.left - PAD.right
  const innerH = H - PAD.top - PAD.bottom
  const maxYear = points[points.length - 1].year
  const maxCost = Math.max(...points.map((point) => point.accumulated))

  /* Escalas: x mapeia o ano, y o custo acumulado; o eixo y começa em 0 e
     termina um pouco acima do ponto final, nunca cortado. */
  const x = (year: number) => PAD.left + ((year - 1) / (maxYear - 1)) * innerW
  const y = (cost: number) => PAD.top + innerH - (cost / (maxCost * 1.08)) * innerH

  const linePath = points
    .map(
      (point, index) =>
        `${index === 0 ? 'M' : 'L'} ${x(point.year).toFixed(1)} ${y(point.accumulated).toFixed(1)}`,
    )
    .join(' ')
  const last = points[points.length - 1]
  const first = points[0]
  const areaPath = `${linePath} L ${x(last.year).toFixed(1)} ${(PAD.top + innerH).toFixed(1)} L ${x(first.year).toFixed(1)} ${(PAD.top + innerH).toFixed(1)} Z`

  const yTicks = 4
  const tickStep = (maxCost * 1.08) / yTicks

  const ariaLabel = `${TEXTS.label.evolutionTitle} — ${vehicleName}. ${TEXTS.label.evolutionAria(
    formatPercent(first.accumulated),
    formatPercent(last.accumulated),
  )}`

  return (
    <figure className={cn('border border-line bg-paper', className)}>
      <figcaption className="border-b border-line px-4 py-3">
        <h3 className="font-serif text-base text-ink">{TEXTS.label.evolutionTitle}</h3>
        <p className="mt-1 text-xs leading-relaxed text-ink-soft">{TEXTS.label.evolutionNote}</p>
      </figcaption>

      <div className="px-2 py-3 sm:px-4">
        <svg
          viewBox={`0 0 ${W} ${H}`}
          className="block h-auto w-full"
          role="img"
          aria-label={ariaLabel}
          focusable="false"
        >
          {/* grade horizontal discreta e rótulos do eixo do custo */}
          {Array.from({ length: yTicks + 1 }, (_, index) => {
            const cost = tickStep * index
            const tickY = y(cost)
            return (
              <g key={index}>
                <line
                  x1={PAD.left}
                  x2={W - PAD.right}
                  y1={tickY}
                  y2={tickY}
                  stroke="hsl(var(--ink) / 0.12)"
                  strokeWidth="1"
                />
                <text
                  x={PAD.left - 6}
                  y={tickY + 3}
                  textAnchor="end"
                  className="tabular"
                  fontSize="9"
                  fill="hsl(var(--ink-soft))"
                >
                  {cost.toFixed(1).replace('.', ',')}%
                </text>
              </g>
            )
          })}

          {/* rótulos do eixo do tempo, um por ano */}
          {points.map((point) => (
            <text
              key={point.year}
              x={x(point.year)}
              y={H - PAD.bottom + 16}
              textAnchor="middle"
              fontSize="10"
              fill="hsl(var(--ink-soft))"
            >
              {TEXTS.label.evolutionYear(point.year)}
            </text>
          ))}

          {/* área sob a curva, quase imperceptível, e a própria curva */}
          <path d={areaPath} fill="hsl(var(--ink) / 0.06)" />
          <path
            d={linePath}
            fill="none"
            stroke="hsl(var(--ink))"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />

          {/* pontos: discretos ao longo da curva, ocre no ponto final */}
          {points.map((point, index) => {
            const isLast = index === points.length - 1
            return (
              <g key={point.year}>
                <circle
                  cx={x(point.year)}
                  cy={y(point.accumulated)}
                  r={isLast ? 5 : 2.5}
                  fill={isLast ? 'hsl(var(--brass))' : 'hsl(var(--paper))'}
                  stroke={isLast ? 'hsl(var(--brass))' : 'hsl(var(--ink))'}
                  strokeWidth="1.5"
                />
                {isLast ? (
                  <text
                    x={x(point.year)}
                    y={y(point.accumulated) - 12}
                    textAnchor="middle"
                    className="tabular"
                    fontSize="11"
                    fontWeight="600"
                    fill="hsl(var(--ink))"
                  >
                    {formatPercent(point.accumulated)}
                  </text>
                ) : null}
              </g>
            )
          })}
        </svg>

        <p className="mt-2 flex flex-wrap items-baseline justify-between gap-x-4 px-2 text-[10px] uppercase tracking-[0.1em] text-ink-soft sm:px-2">
          <span>{TEXTS.label.evolutionLegend}</span>
          <span className="normal-case">
            {TEXTS.label.evolutionFinal}:{' '}
            <span className="tabular text-ink">{formatPercent(last.accumulated)}</span>
          </span>
        </p>
      </div>
    </figure>
  )
}
