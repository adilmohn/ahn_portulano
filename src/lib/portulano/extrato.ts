/* PORTULANO — extrato fictício da investidora Lina (Desafio 3). Todos os valores são fictícios.
   Reconciliação, efeitos e resumo são derivados dos lançamentos, nunca digitados à mão. */
import { TEXTS } from './constants'

export type LineCategory =
  | 'abertura'
  | 'aporte'
  | 'resgate'
  | 'rendimento'
  | 'mercado'
  | 'custo'
  | 'imposto'
  | 'fechamento'

export interface StatementLine {
  id: string
  date: string
  category: LineCategory
  description: string
  /** Sinal do lançamento: entradas positivas, saídas negativas. Abertura e fechamento são saldos. */
  value: number
  /** Fonte do lançamento: quem informou o número (custódia, instituição, nota do extrato). */
  source: string
}

export interface Statement {
  id: string
  owner: string
  title: string
  version: string
  period: string
  lines: StatementLine[]
}

export const LINA_STATEMENT: Statement = {
  id: 'extrato-lina-t1-2026',
  owner: 'Lina (fictícia)',
  title: 'Extrato da carteira da Lina — 1º trimestre de 2026',
  version: '1.0',
  period: '01/01/2026 a 31/03/2026',
  lines: [
    {
      id: 'L01',
      date: '2026-01-01',
      category: 'abertura',
      description: 'Posição de abertura do trimestre',
      value: 100000,
      source: 'Posição informada pela custódia em 02/01/2026',
    },
    {
      id: 'L02',
      date: '2026-01-15',
      category: 'aporte',
      description: 'Aporte em conta internacional',
      value: 10000,
      source: 'Comprovante de liquidação, custódia',
    },
    {
      id: 'L03',
      date: '2026-01-31',
      category: 'mercado',
      description: 'Variação de cotas do fundo global (alta)',
      value: 3100,
      source: 'Fecho de cotas do fundo, administradora',
    },
    {
      id: 'L04',
      date: '2026-02-10',
      category: 'resgate',
      description: 'Resgate parcial para conta corrente',
      value: -5000,
      source: 'Comprovante de liquidação, custódia',
    },
    {
      id: 'L05',
      date: '2026-02-28',
      category: 'rendimento',
      description: 'Dividendos recebidos de ações dos EUA',
      value: 1000,
      source: 'Aviso de provento da administradora',
    },
    {
      id: 'L06',
      date: '2026-02-28',
      category: 'imposto',
      description: 'Retenção na fonte sobre dividendos (30%)',
      value: -300,
      source: 'Aviso de provento da administradora',
    },
    {
      id: 'L07',
      date: '2026-03-01',
      category: 'custo',
      description: 'Taxa de custódia',
      value: -150,
      source: 'Nota de cobrança mensal, custódia',
    },
    {
      id: 'L08',
      date: '2026-03-01',
      category: 'custo',
      description: 'Taxa de administração',
      value: -250,
      source: 'Nota de cobrança mensal, custódia',
    },
    {
      id: 'L09',
      date: '2026-03-15',
      category: 'custo',
      description: 'Spread de câmbio',
      value: -60,
      source: 'Nota de câmbio, banco operador',
    },
    {
      id: 'L10',
      date: '2026-03-31',
      category: 'mercado',
      description: 'Variação de cotas do fundo global (queda)',
      value: -300,
      source: 'Fecho de cotas do fundo, administradora',
    },
    {
      id: 'L11',
      date: '2026-03-31',
      category: 'fechamento',
      description: 'Posição de fechamento informada pela custódia',
      value: 108040,
      source: 'Posição informada pela custódia em 02/04/2026',
    },
  ],
}

const money = new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'USD' })

export const formatMoney = (value: number): string => money.format(value)

export const formatLineDate = (iso: string): string =>
  new Date(`${iso}T00:00:00`).toLocaleDateString('pt-BR')

const round2 = (value: number): number => Math.round(value * 100) / 100

const idsOf = (statement: Statement, categories: LineCategory[]): string[] =>
  statement.lines.filter((line) => categories.includes(line.category)).map((line) => line.id)

const sumOf = (statement: Statement, categories: LineCategory[]): number =>
  round2(
    statement.lines
      .filter((line) => categories.includes(line.category))
      .reduce((total, line) => total + line.value, 0),
  )

const lineIdOf = (statement: Statement, category: LineCategory): string =>
  statement.lines.find((line) => line.category === category)?.id ?? ''

/** Número da linha no extrato, como aparece na tabela (começa em 1). */
export const lineNumber = (statement: Statement, id: string): number =>
  statement.lines.findIndex((line) => line.id === id) + 1

export interface Reconciliation {
  opening: number
  aportes: number
  resgates: number
  rendimentos: number
  mercado: number
  custos: number
  impostos: number
  calculated: number
  informed: number
  difference: number
  fits: boolean
}

/** Abertura + cada categoria tem de dar o fechamento informado. */
export const reconcile = (statement: Statement): Reconciliation => {
  const opening = sumOf(statement, ['abertura'])
  const aportes = sumOf(statement, ['aporte'])
  const resgates = sumOf(statement, ['resgate'])
  const rendimentos = sumOf(statement, ['rendimento'])
  const mercado = sumOf(statement, ['mercado'])
  const custos = sumOf(statement, ['custo'])
  const impostos = sumOf(statement, ['imposto'])
  const calculated = round2(
    opening + aportes + resgates + rendimentos + mercado + custos + impostos,
  )
  const informed = sumOf(statement, ['fechamento'])
  const difference = round2(informed - calculated)

  return {
    opening,
    aportes,
    resgates,
    rendimentos,
    mercado,
    custos,
    impostos,
    calculated,
    informed,
    difference,
    fits: difference === 0,
  }
}

export type EffectKey = 'mercado' | 'aportes' | 'resgates' | 'rendimentos' | 'custos' | 'impostos'

export interface Effect {
  key: EffectKey
  value: number
  lineIds: string[]
}

export interface EffectsBreakdown {
  effects: Effect[]
  variation: number
  unexplained: number
}

/** O que fez o patrimônio mudar: cada efeito é a soma dos seus lançamentos. */
export const effectsOf = (statement: Statement, rec: Reconciliation): EffectsBreakdown => {
  const effects: Effect[] = [
    { key: 'mercado', value: rec.mercado, lineIds: idsOf(statement, ['mercado']) },
    { key: 'aportes', value: rec.aportes, lineIds: idsOf(statement, ['aporte']) },
    { key: 'resgates', value: rec.resgates, lineIds: idsOf(statement, ['resgate']) },
    { key: 'rendimentos', value: rec.rendimentos, lineIds: idsOf(statement, ['rendimento']) },
    { key: 'custos', value: rec.custos, lineIds: idsOf(statement, ['custo']) },
    { key: 'impostos', value: rec.impostos, lineIds: idsOf(statement, ['imposto']) },
  ]
  const variation = round2(rec.informed - rec.opening)
  const explained = round2(effects.reduce((total, effect) => total + effect.value, 0))

  return { effects, variation, unexplained: round2(variation - explained) }
}

export interface NarrativeSentence {
  text: string
  /** Ids das linhas do extrato que sustentam a frase. */
  refs: string[]
}

const fill = (template: string, values: Record<string, string>): string =>
  template.replace(/\{(\w+)\}/g, (_match, key: string) => values[key] ?? '')

/** Resumo em três frases, cada uma apontando as linhas que a sustentam. */
export const narrativeOf = (
  statement: Statement,
  rec: Reconciliation,
  breakdown: EffectsBreakdown,
): NarrativeSentence[] => {
  const opening = lineIdOf(statement, 'abertura')
  const closing = lineIdOf(statement, 'fechamento')
  const restante = round2(breakdown.variation - (rec.aportes + rec.resgates))

  return [
    {
      text: fill(TEXTS.extrato.narrativa.abertura, {
        abertura: formatMoney(rec.opening),
        fechamento: formatMoney(rec.informed),
      }),
      refs: [opening, closing],
    },
    {
      text: fill(TEXTS.extrato.narrativa.fluxo, {
        aportes: formatMoney(rec.aportes),
        resgates: formatMoney(Math.abs(rec.resgates)),
        restante: formatMoney(restante),
        mercado: formatMoney(rec.mercado),
        rendimentos: formatMoney(rec.rendimentos),
        deducoes: formatMoney(Math.abs(rec.custos + rec.impostos)),
      }),
      refs: idsOf(statement, ['aporte', 'resgate', 'mercado', 'rendimento', 'custo', 'imposto']),
    },
    {
      text: rec.fits
        ? TEXTS.extrato.narrativa.fecha
        : fill(TEXTS.extrato.narrativa.naoFecha, { diferenca: formatMoney(rec.difference) }),
      refs: [closing],
    },
  ]
}
