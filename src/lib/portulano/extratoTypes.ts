/* PORTULANO — tipos compartilhados dos extratos do Desafio 3. */
export type ProfileId = 'P1' | 'P2' | 'P3'

export type LineCategory =
  | 'abertura'
  | 'aporte'
  | 'resgate'
  | 'efeito-ativo'
  | 'efeito-cambio'
  | 'taxas'
  | 'fechamento'

export interface StatementLine {
  id: string
  /** Data do lançamento, em ISO curto ("2026-01-10"). */
  date: string
  category: LineCategory
  description: string
  /** Entradas positivas, saídas negativas; abertura e fechamento são saldos. */
  value: number
  /** Fonte do lançamento: quem informou o número. */
  source: string
}

export interface Statement {
  id: string
  /** Identificador do perfil (P1, P2, P3). */
  owner: ProfileId
  title: string
  version: string
  /** Período por extenso ("dezembro de 2025"). */
  period: string
  /** Mês de referência, como "dez/2025". */
  month: string
  /** Índice do mês em MONTHS (0 a 11). */
  monthIndex: number
  /** Câmbio de abertura do mês (R$/US$). */
  fxOpen: number
  /** Câmbio de fechamento do mês (R$/US$). */
  fxClose: number
  /** Agência do perfil (para o consolidado do assessor). */
  agency: string
  /** Patrimônio em dólares de fechamento (derivado das linhas). */
  closingUSD: number
  /** Patrimônio em dólares de abertura (derivado das linhas). */
  openingUSD: number
  lines: StatementLine[]
  /** Lacunas declaradas pelo builder (vazio quando o extrato é válido). */
  gaps: string[]
}
