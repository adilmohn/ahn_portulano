/* PORTULANO — gráfico simples em SVG puro: patrimônio em reais no fim de cada mês do intervalo.
   Meses com lacuna aparecem como marca, sem ponto e sem valor. */
import { TEXTS } from '@/lib/portulano/constants'
import { formatMoney } from '@/lib/portulano/extrato'
import type { MonthRow } from '@/lib/portulano/extratoRange'

interface Props {
  rows: MonthRow[]
}

const WIDTH = 640
const HEIGHT = 220
const PAD_X = 110
const PAD_Y = 24

/** Linha do patrimônio em R$ por mês; sem biblioteca de gráficos. */
export default function ExtratoGraficoPatrimonio({ rows }: Props) {
  const known = rows.filter((row) => row.closingBRL !== null)
  if (known.length === 0) return null

  const values = known.map((row) => row.closingBRL as number)
  const min = Math.min(...values)
  const max = Math.max(...values)
  const span = max - min || 1
  const step = rows.length > 1 ? (WIDTH - 2 * PAD_X) / (rows.length - 1) : 0
  const x = (i: number) => PAD_X + i * step
  const y = (value: number) => HEIGHT - PAD_Y - ((value - min) / span) * (HEIGHT - 2 * PAD_Y)

  const path = rows
    .map((row, i) => (row.closingBRL === null ? null : `${x(i)},${y(row.closingBRL)}`))
    .filter((point): point is string => point !== null)
    .join(' ')

  return (
    <figure className="mt-8">
      <figcaption className="font-serif text-lg text-ink">{TEXTS.extrato.chartTitle}</figcaption>
      <svg
        role="img"
        aria-labelledby="extrato-grafico-titulo"
        viewBox={`0 0 ${WIDTH} ${HEIGHT}`}
        className="mt-3 h-auto w-full"
      >
        <title id="extrato-grafico-titulo">{TEXTS.extrato.chartTitle}</title>
        <text x={PAD_X - 8} y={y(max) + 4} textAnchor="end" className="fill-ink-soft text-[11px]">
          {formatMoney(max)}
        </text>
        <text x={PAD_X - 8} y={y(min) + 4} textAnchor="end" className="fill-ink-soft text-[11px]">
          {formatMoney(min)}
        </text>
        <line
          x1={PAD_X}
          x2={WIDTH - PAD_X}
          y1={HEIGHT - PAD_Y}
          y2={HEIGHT - PAD_Y}
          className="stroke-line"
        />
        {path && <polyline points={path} fill="none" strokeWidth={2} className="stroke-ink" />}
        {rows.map((row, i) => (
          <g key={row.index}>
            {row.closingBRL === null ? (
              <text
                x={x(i)}
                y={HEIGHT - PAD_Y - 8}
                textAnchor="middle"
                className="fill-rust text-[11px]"
              >
                {TEXTS.extrato.chartGap}
              </text>
            ) : (
              <circle cx={x(i)} cy={y(row.closingBRL)} r={3} className="fill-brass" />
            )}
            <text x={x(i)} y={HEIGHT - 4} textAnchor="middle" className="fill-ink-soft text-[10px]">
              {row.label}
            </text>
          </g>
        ))}
      </svg>
    </figure>
  )
}
