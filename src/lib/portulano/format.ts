/* PORTULANO — pt-BR formatting and the Portuguese names of the enum values.
   Nothing in the interface prints a raw enum or a dot-decimal number. */
import type { InstitutionType, VehicleClass } from './types'

export const INSTITUTION_TYPE_LABEL: Record<InstitutionType, string> = {
  custodian: 'Custodiante',
  distributor: 'Distribuidor',
  administrator: 'Administrador',
}

export const VEHICLE_CLASS_LABEL: Record<VehicleClass, string> = {
  'direct share': 'Ação direta',
  ETF: 'ETF',
  'fund unit': 'Cota de fundo',
  REIT: 'Fundo imobiliário',
}

export const CONFIDENCE_LABEL: Record<string, string> = {
  high: 'Alta',
  medium: 'Média',
  low: 'Baixa',
}

/** One decimal place, Brazilian comma. */
export const formatIndex = (value: number | null): string =>
  value === null ? '—' : value.toFixed(1).replace('.', ',')

/** Two decimal places, Brazilian comma, with the percent sign. */
export const formatPercent = (value: number | null): string =>
  value === null ? '—' : `${value.toFixed(2).replace('.', ',')}%`

/** Two decimal places, Brazilian comma, no unit. */
export const formatNumber = (value: number | null): string =>
  value === null ? '—' : value.toFixed(2).replace('.', ',')

/** Signed percentage points, Brazilian comma. */
export const formatPoints = (value: number | null): string => {
  if (value === null) return '—'
  const sign = value > 0 ? '+' : ''
  return `${sign}${value.toFixed(0).replace('.', ',')} p.p.`
}

/** Date as dd/mm/aaaa. */
export const formatDate = (iso: string): string => {
  const parts = iso.split('-')
  if (parts.length !== 3) return iso
  return `${parts[2]}/${parts[1]}/${parts[0]}`
}
