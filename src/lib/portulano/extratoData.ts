/* PORTULANO — dados sintéticos do Desafio 3: 3 perfis × 12 meses, contabilmente exatos.
   Meses com queda do ativo: 2026-01 e 2026-07. A identidade
   abertura + aportes − resgates − taxas + efeito do ativo + efeito do câmbio = fechamento
   fecha exata em todo mês, nos três perfis (convenção: ativo medido primeiro, ao câmbio
   de abertura do mês; câmbio aplicado sobre a posição após o efeito do ativo).
   A custódia "informa" o fechamento com uma diferença de R$ 0,02 em mar/2026 do P3 —
   a conciliação a declara, não a esconde. */
export type ProfileId = 'P1' | 'P2' | 'P3'

export interface ProfileMeta {
  id: ProfileId
  /** Rótulo curto do seletor. */
  label: string
  /** Descrição do comportamento do perfil. */
  description: string
  agency: string
}

export interface MonthMeta {
  /** Rótulo curto do mês, como "dez/2025". */
  label: string
  /** Período por extenso para a narrativa, como "dezembro de 2025". */
  long: string
  /** Mês em ISO, como "2025-12". */
  iso: string
  /** Câmbio de abertura (R$/US$). */
  fxOpen: number
  /** Câmbio de fechamento (R$/US$). */
  fxClose: number
  /** Variação do ativo no mês, em fração (0,021 = +2,1%). */
  assetChange: number
}

export const PROFILES: ProfileMeta[] = [
  {
    id: 'P1',
    label: 'P1 — aporta todo mês',
    description: 'Aporta todo mês e reforça o aporte no mês de queda do ativo.',
    agency: 'Agência Centro',
  },
  {
    id: 'P2',
    label: 'P2 — mantém a posição',
    description: 'Não movimenta a conta: mês sem aporte nem resgate.',
    agency: 'Agência Praia',
  },
  {
    id: 'P3',
    label: 'P3 — resgatou na queda',
    description: 'Faz resgate parcial exatamente no mês de queda do ativo.',
    agency: 'Agência Centro',
  },
]

export const MONTHS: MonthMeta[] = [
  {
    label: 'dez/2025',
    long: 'dezembro de 2025',
    iso: '2025-12',
    fxOpen: 5.4,
    fxClose: 5.45,
    assetChange: 0.021,
  },
  {
    label: 'jan/2026',
    long: 'janeiro de 2026',
    iso: '2026-01',
    fxOpen: 5.45,
    fxClose: 5.5,
    assetChange: -0.014,
  },
  {
    label: 'fev/2026',
    long: 'fevereiro de 2026',
    iso: '2026-02',
    fxOpen: 5.5,
    fxClose: 5.48,
    assetChange: 0.03,
  },
  {
    label: 'mar/2026',
    long: 'março de 2026',
    iso: '2026-03',
    fxOpen: 5.48,
    fxClose: 5.52,
    assetChange: 0.012,
  },
  {
    label: 'abr/2026',
    long: 'abril de 2026',
    iso: '2026-04',
    fxOpen: 5.52,
    fxClose: 5.5,
    assetChange: 0.018,
  },
  {
    label: 'mai/2026',
    long: 'maio de 2026',
    iso: '2026-05',
    fxOpen: 5.5,
    fxClose: 5.55,
    assetChange: 0.025,
  },
  {
    label: 'jun/2026',
    long: 'junho de 2026',
    iso: '2026-06',
    fxOpen: 5.55,
    fxClose: 5.53,
    assetChange: 0.015,
  },
  {
    label: 'jul/2026',
    long: 'julho de 2026',
    iso: '2026-07',
    fxOpen: 5.53,
    fxClose: 5.6,
    assetChange: -0.022,
  },
  {
    label: 'ago/2026',
    long: 'agosto de 2026',
    iso: '2026-08',
    fxOpen: 5.6,
    fxClose: 5.58,
    assetChange: 0.02,
  },
  {
    label: 'set/2026',
    long: 'setembro de 2026',
    iso: '2026-09',
    fxOpen: 5.58,
    fxClose: 5.62,
    assetChange: 0.017,
  },
  {
    label: 'out/2026',
    long: 'outubro de 2026',
    iso: '2026-10',
    fxOpen: 5.62,
    fxClose: 5.6,
    assetChange: 0.028,
  },
  {
    label: 'nov/2026',
    long: 'novembro de 2026',
    iso: '2026-11',
    fxOpen: 5.6,
    fxClose: 5.64,
    assetChange: 0.016,
  },
]

/** Mês (índice em MONTHS) em que cada perfil aporta, resgata ou reforça o aporte. */
export const PROFILE_FLOWS: Record<
  ProfileId,
  { aport: number[]; redeem: number[]; reinforce: number[] }
> = {
  P1: { aport: [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11], redeem: [], reinforce: [7] },
  P2: { aport: [], redeem: [], reinforce: [] },
  P3: { aport: [0, 2, 3, 4, 5, 6, 8, 9, 10, 11], redeem: [7], reinforce: [] },
}

/** Valores, em BRL/USD, dos fluxos de cada perfil. */
export const PROFILE_AMOUNTS: Record<
  ProfileId,
  { aport: number; reinforce: number; redeem: number }
> = {
  P1: { aport: 2000, reinforce: 5000, redeem: 0 },
  P2: { aport: 0, reinforce: 0, redeem: 0 },
  P3: { aport: 2000, reinforce: 0, redeem: 6000 },
}

/** Posição de abertura (BRL) do primeiro mês de cada perfil. */
export const OPENING_BALANCE: Record<ProfileId, number> = {
  P1: 100000,
  P2: 100000,
  P3: 100000,
}

/** Tarifa fixa mensal da custódia. */
export const MONTHLY_FEE = 150

/** Diferença declarada entre o fechamento informado pela custódia e o calculado. */
export const INFORMED_DIFFERENCE: Record<string, number> = {
  'P3-2026-03': 0.02,
}

/** Lacunas declaradas: meses em que o câmbio não foi informado (chave "perfil-ISO").
 *  O extrato não calcula o efeito do câmbio nesses meses e a tela declara a lacuna. */
export const MISSING_FX: string[] = ['P2-2026-05']
