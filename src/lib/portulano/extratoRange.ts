/* PORTULANO — visões de intervalo do extrato (12 meses e Período). Reusa o motor mensal
   (statementOf + reconcile): cada mês é lido pelo mesmo caminho do modo Mês e os totais
   são somas dos meses. Quando algum mês do intervalo tem lacuna declarada (câmbio ausente),
   os totais e a conciliação do intervalo viram null: a tela declara, nunca inventa número. */
import { MONTHS } from './extratoData'
import { statementOf } from './extratoBuilder'
import { reconcile } from './extrato'
import type { ProfileId } from './extratoTypes'

export type ModoTempo = 'mes' | 'doze' | 'periodo'

/** Leitura de um mês dentro do intervalo. Valores null quando o mês tem lacuna. */
export interface MonthRow {
  index: number
  label: string
  gapped: boolean
  gaps: string[]
  closingBRL: number | null
  closingUSD: number | null
  aportes: number | null
  resgates: number | null
  taxas: number | null
  assetEffect: number | null
  changeEffect: number | null
}

export interface RangeReading {
  from: number
  to: number
  rows: MonthRow[]
  hasGap: boolean
  gappedLabels: string[]
  gaps: string[]
  opening: number | null
  aportes: number | null
  resgates: number | null
  assetEffect: number | null
  changeEffect: number | null
  taxas: number | null
  calculated: number | null
  informed: number | null
  difference: number | null
}

const round2 = (value: number): number => Math.round(value * 100) / 100

export const rangeOf = (profile: ProfileId, from: number, to: number): RangeReading => {
  const rows: MonthRow[] = []
  for (let index = from; index <= to; index += 1) {
    const statement = statementOf(profile, index)
    const rec = reconcile(statement)
    const gapped = statement.gaps.length > 0
    rows.push({
      index,
      label: MONTHS[index].label,
      gapped,
      gaps: statement.gaps,
      closingBRL: gapped ? null : rec.informed,
      closingUSD: gapped ? null : statement.closingUSD,
      aportes: gapped ? null : rec.aportes,
      resgates: gapped ? null : rec.resgates,
      taxas: gapped ? null : rec.taxas,
      assetEffect: gapped ? null : rec.assetEffect,
      changeEffect: gapped ? null : rec.changeEffect,
    })
  }

  const hasGap = rows.some((row) => row.gapped)
  const sum = (pick: (row: MonthRow) => number | null): number | null =>
    hasGap ? null : round2(rows.reduce((total, row) => total + (pick(row) ?? 0), 0))

  const opening = hasGap ? null : statementOf(profile, from).lines[0].value
  const informed = hasGap
    ? null
    : statementOf(profile, to).lines[statementOf(profile, to).lines.length - 1].value
  const aportes = sum((row) => row.aportes)
  const resgates = sum((row) => row.resgates)
  const assetEffect = sum((row) => row.assetEffect)
  const changeEffect = sum((row) => row.changeEffect)
  const taxas = sum((row) => row.taxas)
  const calculated =
    opening === null ||
    aportes === null ||
    resgates === null ||
    assetEffect === null ||
    changeEffect === null ||
    taxas === null
      ? null
      : round2(opening + aportes + resgates + assetEffect + changeEffect + taxas)
  const difference = calculated === null || informed === null ? null : round2(calculated - informed)

  return {
    from,
    to,
    rows,
    hasGap,
    gappedLabels: rows.filter((row) => row.gapped).map((row) => row.label),
    gaps: rows.flatMap((row) => row.gaps),
    opening,
    aportes,
    resgates,
    assetEffect,
    changeEffect,
    taxas,
    calculated,
    informed,
    difference,
  }
}
