/* PORTULANO — série mensal do intervalo do extrato. Meses com lacuna declarada ocupam a linha
   com a mensagem de impossibilidade, sem número inventado. */
import { TEXTS } from '@/lib/portulano/constants'
import { formatMoney } from '@/lib/portulano/extrato'
import type { MonthRow } from '@/lib/portulano/extratoRange'

interface Props {
  rows: MonthRow[]
}

const formatUsd = (value: number): string =>
  new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'USD' }).format(value)

const cell = (value: number | null, format: (v: number) => string) =>
  value === null ? <span className="text-ink-soft">—</span> : format(value)

/** Tabela com uma linha por mês do intervalo: patrimônio, fluxos e efeitos. */
export default function ExtratoSerieTabela({ rows }: Props) {
  const cols = TEXTS.extrato.seriesCols
  return (
    <div className="mt-8">
      <h3 className="font-serif text-lg text-ink">{TEXTS.extrato.seriesTitle}</h3>
      <div className="mt-3 overflow-x-auto">
        <table className="w-full min-w-[720px] border-collapse text-sm">
          <caption className="sr-only">{TEXTS.extrato.seriesCaption}</caption>
          <thead>
            <tr className="border-b border-line text-left text-ink-soft">
              <th scope="col" className="py-2 pr-3 font-medium">
                {cols.mes}
              </th>
              <th scope="col" className="py-2 pr-3 text-right font-medium">
                {cols.patrimonioBRL}
              </th>
              <th scope="col" className="py-2 pr-3 text-right font-medium">
                {cols.patrimonioUSD}
              </th>
              <th scope="col" className="py-2 pr-3 text-right font-medium">
                {cols.aportes}
              </th>
              <th scope="col" className="py-2 pr-3 text-right font-medium">
                {cols.resgates}
              </th>
              <th scope="col" className="py-2 pr-3 text-right font-medium">
                {cols.taxas}
              </th>
              <th scope="col" className="py-2 pr-3 text-right font-medium">
                {cols.ativo}
              </th>
              <th scope="col" className="py-2 text-right font-medium">
                {cols.cambio}
              </th>
            </tr>
          </thead>
          <tbody>
            {rows.map((row) =>
              row.gapped ? (
                <tr key={row.index} className="border-b border-line align-top">
                  <th scope="row" className="py-2 pr-3 text-left font-medium text-ink">
                    {row.label}
                  </th>
                  <td colSpan={7} className="py-2 text-rust">
                    <span className="font-medium">{TEXTS.extrato.semCalculo}</span>
                    {' — '}
                    {TEXTS.extrato.intervalGapMark}
                    {row.gaps.length > 0 ? `: ${row.gaps.join(' ')}` : ''}
                  </td>
                </tr>
              ) : (
                <tr key={row.index} className="border-b border-line">
                  <th scope="row" className="py-2 pr-3 text-left font-medium text-ink">
                    {row.label}
                  </th>
                  <td className="py-2 pr-3 text-right tabular-nums">
                    {cell(row.closingBRL, formatMoney)}
                  </td>
                  <td className="py-2 pr-3 text-right tabular-nums">
                    {cell(row.closingUSD, formatUsd)}
                  </td>
                  <td className="py-2 pr-3 text-right tabular-nums">
                    {cell(row.aportes, formatMoney)}
                  </td>
                  <td className="py-2 pr-3 text-right tabular-nums">
                    {cell(row.resgates, formatMoney)}
                  </td>
                  <td className="py-2 pr-3 text-right tabular-nums">
                    {cell(row.taxas, formatMoney)}
                  </td>
                  <td className="py-2 pr-3 text-right tabular-nums">
                    {cell(row.assetEffect, formatMoney)}
                  </td>
                  <td className="py-2 text-right tabular-nums">
                    {cell(row.changeEffect, formatMoney)}
                  </td>
                </tr>
              ),
            )}
          </tbody>
        </table>
      </div>
    </div>
  )
}
