/* PORTULANO — motor do extrato: conciliação, decomposição de efeitos e narrativa da Lina.
   A identidade é a mesma do builder: abertura + aportes − resgates − taxas
   + efeito do ativo + efeito do câmbio = fechamento calculado; o motor compara
   com o fechamento informado pela custódia e declara a diferença. */
import { TEXTS } from './constants'
import { statementOf } from './extratoBuilder'
import type { LineCategory, ProfileId, Statement, StatementLine } from './extratoTypes'

export type { LineCategory, ProfileId, Statement, StatementLine } from './extratoTypes'

export interface Reconciliation {
  opening: number
  aportes: number
  resgates: number
  assetEffect: number
  changeEffect: number
  taxas: number
  calculated: number
  informed: number
  difference: number
}

export type EffectKey = 'ativo' | 'cambio' | 'aportes' | 'resgates' | 'taxas'

export interface Effect {
  key: EffectKey
  label: string
  explain: string
  value: number
  lineIds: string[]
}

export interface EffectsBreakdown {
  effects: Effect[]
  total: number
  unexplained: number
}

export interface NarrativeSentence {
  text: string
  /** Ids das linhas do extrato que sustentam a frase. */
  refs: string[]
}

/** Soma o valor das linhas de uma categoria (aportes entram positivos, saídas negativos). */
const sumOf = (statement: Statement, category: LineCategory): number =>
  round2(
    statement.lines
      .filter((line) => line.category === category)
      .reduce((total, line) => total + line.value, 0),
  )

const round2 = (value: number): number => Math.round(value * 100) / 100

const lineIdsOf = (statement: Statement, category: LineCategory): string[] =>
  statement.lines.filter((line) => line.category === category).map((line) => line.id)

/** Conciliação do mês: soma categorias, compara com o fechamento informado. */
export const reconcile = (statement: Statement): Reconciliation => {
  const opening = sumOf(statement, 'abertura')
  const aportes = sumOf(statement, 'aporte')
  const resgates = sumOf(statement, 'resgate')
  const assetEffect = sumOf(statement, 'efeito-ativo')
  const changeEffect = sumOf(statement, 'efeito-cambio')
  const taxas = sumOf(statement, 'taxas')
  const informed = statement.lines[statement.lines.length - 1].value
  const calculated = round2(opening + aportes + resgates + assetEffect + changeEffect + taxas)
  return {
    opening,
    aportes,
    resgates,
    assetEffect,
    changeEffect,
    taxas,
    calculated,
    informed,
    difference: round2(calculated - informed),
  }
}

/** Decomposição dos 5 efeitos do período, cada um com suas linhas de origem. */
export const effectsOf = (statement: Statement, rec: Reconciliation): EffectsBreakdown => {
  const effects: Effect[] = [
    {
      key: 'ativo',
      label: TEXTS.extrato.effects.ativo.label,
      explain: TEXTS.extrato.effects.ativo.explain,
      value: rec.assetEffect,
      lineIds: lineIdsOf(statement, 'efeito-ativo'),
    },
    {
      key: 'cambio',
      label: TEXTS.extrato.effects.cambio.label,
      explain: TEXTS.extrato.effects.cambio.explain,
      value: rec.changeEffect,
      lineIds: lineIdsOf(statement, 'efeito-cambio'),
    },
    {
      key: 'aportes',
      label: TEXTS.extrato.effects.aportes.label,
      explain: TEXTS.extrato.effects.aportes.explain,
      value: rec.aportes,
      lineIds: lineIdsOf(statement, 'aporte'),
    },
    {
      key: 'resgates',
      label: TEXTS.extrato.effects.resgates.label,
      explain: TEXTS.extrato.effects.resgates.explain,
      value: rec.resgates,
      lineIds: lineIdsOf(statement, 'resgate'),
    },
    {
      key: 'taxas',
      label: TEXTS.extrato.effects.taxas.label,
      explain: TEXTS.extrato.effects.taxas.explain,
      value: rec.taxas,
      lineIds: lineIdsOf(statement, 'taxas'),
    },
  ]
  const total = round2(effects.reduce((sum, effect) => sum + effect.value, 0))
  const informed = statement.lines[statement.lines.length - 1].value
  const opening = statement.lines[0].value
  return {
    effects,
    total,
    unexplained: round2(informed - opening - total),
  }
}

export const formatMoney = (value: number): string =>
  new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(value)

const formatPercent1 = (value: number): string =>
  `${value >= 0 ? '+' : ''}${(value * 100).toFixed(1).replace('.', ',')}%`

/** Narrativa da Lina: três frases, cada uma com as linhas que a sustentam.
   Em mês de queda a frase diz que caiu, sem eufemismo. */
export const narrativeOf = (
  statement: Statement,
  rec: Reconciliation,
  breakdown: EffectsBreakdown,
): NarrativeSentence[] => {
  const closing = rec.informed
  const variation = round2(closing - rec.opening)
  const fell = variation < 0
  const period = statement.period
  const opening = formatMoney(rec.opening)
  const closingMoney = formatMoney(closing)
  const fill = (template: string, values: Record<string, string>): string =>
    Object.entries(values).reduce(
      (text, [key, value]) => text.replaceAll(`{${key}}`, value),
      template,
    )

  const ativo = formatMoney(rec.assetEffect)
  const cambio = formatMoney(rec.changeEffect)
  const taxas = formatMoney(Math.abs(rec.taxas))
  const aportes = formatMoney(rec.aportes)
  const resgates = formatMoney(Math.abs(rec.resgates))
  const hasAporte = rec.aportes !== 0
  const hasResgate = rec.resgates !== 0

  const flowTemplate =
    hasAporte && hasResgate
      ? TEXTS.extrato.narrativa.fluxoAmbos
      : hasAporte
        ? TEXTS.extrato.narrativa.fluxoAporte
        : hasResgate
          ? TEXTS.extrato.narrativa.fluxoResgate
          : TEXTS.extrato.narrativa.parado

  const flowLineIds = [
    ...lineIdsOf(statement, 'aporte'),
    ...lineIdsOf(statement, 'resgate'),
    ...lineIdsOf(statement, 'efeito-ativo'),
    ...lineIdsOf(statement, 'efeito-cambio'),
    ...lineIdsOf(statement, 'taxas'),
  ]

  const sentences: NarrativeSentence[] = [
    {
      text: fill(fell ? TEXTS.extrato.narrativa.queda : TEXTS.extrato.narrativa.alta, {
        periodo: period,
        abertura: opening,
        fechamento: closingMoney,
        variacao: formatPercent1(variation / rec.opening),
      }),
      refs: [statement.lines[0].id, statement.lines[statement.lines.length - 1].id],
    },
    {
      text: fill(flowTemplate, { aportes, resgates, ativo, cambio, taxas }),
      refs: flowLineIds,
    },
    rec.difference === 0
      ? {
          text: TEXTS.extrato.narrativa.fecha,
          refs: lineIdsOf(statement, 'fechamento'),
        }
      : {
          text: fill(TEXTS.extrato.narrativa.naoFecha, { diferenca: formatMoney(rec.difference) }),
          refs: lineIdsOf(statement, 'fechamento'),
        },
  ]
  return sentences
}

/** Linha do extrato pelo identificador. */
export const lineById = (statement: Statement, id: string): StatementLine | undefined =>
  statement.lines.find((line) => line.id === id)

/** Número de uma linha no extrato (posição, 1-based). */
export const lineNumber = (statement: Statement, id: string): number =>
  statement.lines.findIndex((line) => line.id === id) + 1

/** Extrato ativo a partir da seleção perfil × mês. */
export const activeStatementOf = (profile: ProfileId, monthIndex: number): Statement =>
  statementOf(profile, monthIndex)

/** Rótulo visível da categoria de uma linha (a tela nunca diz "efeito-ativo"). */
export const categoryLabel = (category: LineCategory): string => {
  switch (category) {
    case 'abertura':
      return TEXTS.extrato.categories.abertura
    case 'aporte':
      return TEXTS.extrato.categories.aporte
    case 'resgate':
      return TEXTS.extrato.categories.resgate
    case 'efeito-ativo':
      return TEXTS.extrato.effects.ativo.label
    case 'efeito-cambio':
      return TEXTS.extrato.effects.cambio.label
    case 'taxas':
      return TEXTS.extrato.effects.taxas.label
    case 'fechamento':
      return TEXTS.extrato.categories.fechamento
  }
}

/** Data ISO curta ("2026-01-10") em dia/mês/ano. */
export const formatLineDate = (iso: string): string => {
  const [year, month, day] = iso.split('-')
  return `${day}/${month}/${year}`
}
