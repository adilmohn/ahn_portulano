/* PORTULANO — visão de intervalo do extrato (12 meses e Período): resumo, conciliação do intervalo,
   série mensal e gráfico. Os números vêm de rangeOf (motor mensal somado); lacunas são declaradas. */
import { TEXTS } from '@/lib/portulano/constants'
import { formatMoney } from '@/lib/portulano/extrato'
import { MONTHS } from '@/lib/portulano/extratoData'
import { rangeOf, type ModoTempo, type RangeReading } from '@/lib/portulano/extratoRange'
import type { ProfileId } from '@/lib/portulano/extratoTypes'
import ExtratoSerieTabela from './ExtratoSerieTabela'
import ExtratoGraficoPatrimonio from './ExtratoGraficoPatrimonio'

interface Props {
  profile: ProfileId
  from: number
  to: number
  modo: ModoTempo
}

const formatPercent1 = (value: number): string =>
  `${value >= 0 ? '+' : ''}${(value * 100).toFixed(1).replace('.', ',')}%`

const fill = (template: string, values: Record<string, string>): string =>
  Object.entries(values).reduce(
    (text, [key, value]) => text.replaceAll(`{${key}}`, value),
    template,
  )

const valueOrGap = (value: number | null): string =>
  value === null ? TEXTS.extrato.semCalculo : formatMoney(value)

/** Resumo de 1–2 frases do intervalo, ou a declaração da lacuna. */
function ResumoIntervalo({ reading }: { reading: RangeReading }) {
  const first = MONTHS[reading.from].label
  const last = MONTHS[reading.to].label
  if (reading.hasGap || reading.opening === null || reading.informed === null) {
    return (
      <p className="mt-3 text-sm text-ink">
        {fill(TEXTS.extrato.intervalSummaryGap, { meses: reading.gappedLabels.join(', ') })}
      </p>
    )
  }
  const variation = reading.informed - reading.opening
  const percent = reading.opening === 0 ? 'N/D' : formatPercent1(variation / reading.opening)
  // Rendimento total do intervalo: rendimento do ativo + rendimento do câmbio, somados mês a mês.
  const rendimento = (reading.assetEffect ?? 0) + (reading.changeEffect ?? 0)
  return (
    <p className="mt-3 text-sm text-ink">
      {fill(TEXTS.extrato.intervalSummaryOk, {
        inicio: first,
        fim: last,
        abertura: formatMoney(reading.opening),
        fechamento: formatMoney(reading.informed),
        variacao: percent,
        aportes: formatMoney(reading.aportes ?? 0),
        resgates: formatMoney(Math.abs(reading.resgates ?? 0)),
        taxas: formatMoney(Math.abs(reading.taxas ?? 0)),
        rendimento: formatMoney(rendimento),
      })}
    </p>
  )
}

/** Quadro de conciliação do intervalo: abertura do primeiro mês até fechamento do último. */
function ConciliacaoIntervalo({ reading }: { reading: RangeReading }) {
  const rows: Array<{ label: string; value: number | null }> = [
    { label: TEXTS.extrato.reconRows.abertura, value: reading.opening },
    { label: TEXTS.extrato.reconRows.aportes, value: reading.aportes },
    { label: TEXTS.extrato.reconRows.resgates, value: reading.resgates },
    {
      label: TEXTS.extrato.effects.taxas.label,
      value: reading.taxas === null ? null : -Math.abs(reading.taxas),
    },
    { label: TEXTS.extrato.effects.ativo.label, value: reading.assetEffect },
    { label: TEXTS.extrato.effects.cambio.label, value: reading.changeEffect },
    { label: TEXTS.extrato.reconRows.calculado, value: reading.calculated },
    { label: TEXTS.extrato.reconRows.informado, value: reading.informed },
    { label: TEXTS.extrato.reconRows.diferenca, value: reading.difference },
  ]
  const status =
    reading.difference === null
      ? TEXTS.extrato.semCalculo
      : reading.difference === 0
        ? TEXTS.extrato.reconOk
        : TEXTS.extrato.reconFail

  return (
    <div className="mt-6">
      <h3 className="font-serif text-lg text-ink">{TEXTS.extrato.reconTitle}</h3>
      <p className="mt-1 text-sm text-ink-soft">{TEXTS.extrato.intervalDiff}</p>
      <dl className="mt-3 divide-y divide-line border-y border-line">
        {rows.map((row) => (
          <div key={row.label} className="flex items-baseline justify-between gap-4 py-2 text-sm">
            <dt className="text-ink">{row.label}</dt>
            <dd className={row.value === null ? 'text-rust' : 'font-medium tabular-nums text-ink'}>
              {valueOrGap(row.value)}
            </dd>
          </div>
        ))}
      </dl>
      <p className="mt-3 text-sm text-ink-soft" role="status">
        {status}
      </p>
    </div>
  )
}

/** Visão de intervalo: 12 meses ou Período, escolhido no filtro de tempo. */
export default function ExtratoIntervalo({ profile, from, to, modo }: Props) {
  const reading = rangeOf(profile, from, to)
  const title =
    modo === 'doze' ? TEXTS.extrato.intervalYearTitle : TEXTS.extrato.intervalPeriodTitle

  return (
    <section aria-labelledby="extrato-intervalo-titulo" className="mt-10">
      <h2 id="extrato-intervalo-titulo" className="font-serif text-2xl text-ink">
        {title}
      </h2>
      <p className="mt-2 max-w-prose text-sm text-ink-soft">{TEXTS.extrato.intervalBody}</p>
      <ResumoIntervalo reading={reading} />
      <ConciliacaoIntervalo reading={reading} />
      <ExtratoGraficoPatrimonio rows={reading.rows} />
      <ExtratoSerieTabela rows={reading.rows} />
    </section>
  )
}
