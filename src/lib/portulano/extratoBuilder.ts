/* PORTULANO — geração dos 36 extratos (3 perfis × 12 meses) do Desafio 3.
   Cada extrato é derivado da identidade contábil exata; nada é digitado à mão:
   abertura + aportes − resgates − taxas + efeito do ativo + efeito do câmbio = fechamento.
   Os fechamentos "informados pela custódia" carregam a diferença declarada em
   INFORMED_DIFFERENCE — a conciliação a mostra, não a esconde. */
import type { ProfileId, Statement, StatementLine } from './extratoTypes'
import { validateStatement } from './extratoValidation'
import {
  INFORMED_DIFFERENCE,
  MISSING_FX,
  MONTHLY_FEE,
  MONTHS,
  OPENING_BALANCE,
  PROFILE_AMOUNTS,
  PROFILE_FLOWS,
  PROFILES,
} from './extratoData'

const round2 = (value: number): number => Math.round(value * 100) / 100

const sourceOf = {
  opening: 'Posição informada pela custódia',
  flow: 'Comprovante de liquidação, custódia',
  asset: 'Fechamento de cotas do fundo global, administradora',
  change: 'Conversão ao câmbio do mês, banco operador',
  fee: 'Nota de cobrança mensal, custódia',
  closing: 'Posição informada pela custódia',
} as const

/** Data ISO do mês corrente, com o dia fixo por tipo de lançamento. */
const dayOf = (iso: string, day: number): string => `${iso}-${String(day).padStart(2, '0')}`

/** Diferença declarada entre o fechamento informado pela custódia e o calculado. */
const informedDiffOf = (profile: ProfileId, monthIndex: number): number => {
  const key = `${profile}-${MONTHS[monthIndex].iso}`
  return INFORMED_DIFFERENCE[key] ?? 0
}

const buildStatement = (profile: ProfileId, monthIndex: number, openingBase: number): Statement => {
  const meta = MONTHS[monthIndex]
  const profileMeta = PROFILES.find((candidate) => candidate.id === profile)
  const amounts = PROFILE_AMOUNTS[profile]
  const flows = PROFILE_FLOWS[profile]
  const fxMissing = MISSING_FX.includes(`${profile}-${meta.iso}`)

  // Convenção declarada: efeito do ativo primeiro, ao câmbio de abertura do mês;
  // efeito do câmbio sobre a posição após o efeito do ativo.
  const assetEffect = round2(openingBase * meta.assetChange)
  const afterAsset = round2(openingBase + assetEffect)
  const changeEffect = round2(afterAsset * (meta.fxClose / meta.fxOpen - 1))

  const statement: Statement = {
    id: `extrato-${profile}-${monthIndex}`,
    owner: profile,
    title: `Extrato do perfil ${profile} (${meta.label})`,
    version: '1.0',
    period: meta.long,
    month: meta.label,
    monthIndex,
    fxOpen: fxMissing ? 0 : meta.fxOpen,
    fxClose: fxMissing ? 0 : meta.fxClose,
    agency: profileMeta?.agency ?? 'N/D',
    closingUSD: 0,
    openingUSD: 0,
    lines: [],
    gaps: [],
  }

  const lines: StatementLine[] = [
    {
      id: 'L01',
      date: dayOf(meta.iso, 1),
      category: 'abertura',
      description: 'Posição de abertura do mês',
      value: openingBase,
      source: sourceOf.opening,
    },
  ]
  let lineNo = 2
  const nextId = (): string => `L${String(lineNo).padStart(2, '0')}`

  if (flows.aport.includes(monthIndex)) {
    lines.push({
      id: nextId(),
      date: dayOf(meta.iso, 10),
      category: 'aporte',
      description: 'Aporte mensal',
      value: amounts.aport,
      source: sourceOf.flow,
    })
    lineNo += 1
  }

  if (flows.reinforce.includes(monthIndex)) {
    lines.push({
      id: nextId(),
      date: dayOf(meta.iso, 15),
      category: 'aporte',
      description: 'Aporte reforço no mês de queda do ativo',
      value: amounts.reinforce,
      source: sourceOf.flow,
    })
    lineNo += 1
  }

  if (flows.redeem.includes(monthIndex)) {
    lines.push({
      id: nextId(),
      date: dayOf(meta.iso, 15),
      category: 'resgate',
      description: 'Resgate parcial',
      value: -amounts.redeem,
      source: sourceOf.flow,
    })
    lineNo += 1
  }

  lines.push({
    id: nextId(),
    date: dayOf(meta.iso, 28),
    category: 'efeito-ativo',
    description:
      assetEffect >= 0
        ? 'Rendimento do ativo no mês (alta de cotas)'
        : 'Rendimento do ativo no mês (queda de cotas)',
    value: assetEffect,
    source: sourceOf.asset,
  })
  lineNo += 1

  lines.push({
    id: nextId(),
    date: dayOf(meta.iso, 28),
    category: 'efeito-cambio',
    description: 'Rendimento do câmbio do mês',
    value: changeEffect,
    source: sourceOf.change,
  })
  lineNo += 1

  lines.push({
    id: nextId(),
    date: dayOf(meta.iso, 28),
    category: 'taxas',
    description: 'Taxas e tarifas do mês (custódia, administração e spread)',
    value: -MONTHLY_FEE,
    source: sourceOf.fee,
  })
  lineNo += 1

  const calculated = round2(lines.reduce((total, line) => total + line.value, 0))
  const informed = round2(calculated + informedDiffOf(profile, monthIndex))

  lines.push({
    id: nextId(),
    date: dayOf(meta.iso, 28),
    category: 'fechamento',
    description: 'Posição de fechamento informada pela custódia',
    value: informed,
    source: sourceOf.closing,
  })

  statement.lines = lines
  statement.gaps = validateStatement(statement)
  statement.openingUSD = round2(openingBase / meta.fxOpen)
  statement.closingUSD = round2(informed / meta.fxClose)
  return statement
}

/** Constrói os 12 meses de um perfil em ordem; cada mês abre com o fechamento do anterior. */
const buildProfile = (profile: ProfileId): Statement[] => {
  const chain: Statement[] = []
  let balance = OPENING_BALANCE[profile]
  for (let index = 0; index < MONTHS.length; index += 1) {
    const statement = buildStatement(profile, index, balance)
    chain.push(statement)
    balance = statement.lines[statement.lines.length - 1].value
  }
  return chain
}

const STATEMENTS: Statement[] = PROFILES.flatMap((profile) => buildProfile(profile.id))

const BY_KEY = new Map(
  STATEMENTS.map((statement) => [`${statement.owner}-${statement.monthIndex}`, statement]),
)

export const statementsOfProfile = (profile: ProfileId): Statement[] =>
  STATEMENTS.filter((statement) => statement.owner === profile)

export const statementOf = (profile: ProfileId, monthIndex: number): Statement =>
  BY_KEY.get(`${profile}-${monthIndex}`) ?? STATEMENTS[0]

export const allStatements = (): Statement[] => STATEMENTS

export const monthLabel = (index: number): string => MONTHS[index]?.label ?? ''
