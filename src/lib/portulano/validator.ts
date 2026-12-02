/* PORTULANO — integrity validator. Rejects a point without source, version, date,
   with a future date, a withholding outside 0–45 or any negative percentage. */
import type { CostStructure, ValidationGap, ValidationResult, VehicleRecord } from './types'

const PERCENT_FIELDS: Array<{ key: keyof CostStructure; label: string }> = [
  { key: 'iof', label: 'IOF' },
  { key: 'entrySpread', label: 'spread de entrada' },
  { key: 'annualAdministration', label: 'administração anual' },
  { key: 'annualCustody', label: 'custódia anual' },
  { key: 'exitPenalty', label: 'penalidade de saída' },
  { key: 'withholding', label: 'retenção na fonte' },
]

const today = (): string => new Date().toISOString().slice(0, 10)

export const validateVehicle = (vehicle: VehicleRecord): ValidationResult => {
  const errors: string[] = []
  const gaps: ValidationGap[] = []
  const gap = (field: string, label: string, reason: string): void => {
    gaps.push({ field, label, reason })
  }

  if (!vehicle.source || vehicle.source.trim() === '') {
    errors.push('Fonte ausente: todo ponto precisa de fonte datada.')
    gap('source', 'Fonte', 'sem fonte registrada')
  }

  if (!vehicle.version || vehicle.version.trim() === '') {
    errors.push('Versão ausente: informe a versão do documento de origem.')
    gap('version', 'Versão', 'sem versão registrada')
  }

  if (!vehicle.date || vehicle.date.trim() === '') {
    errors.push('Data ausente: informe a data da evidência.')
    gap('date', 'Data', 'sem data registrada')
  } else if (vehicle.date > today()) {
    errors.push('Data futura: a evidência não pode ser posterior a hoje.')
    gap('date', 'Data', 'data posterior a hoje')
  }

  const { withholding } = vehicle.costs
  if (withholding !== null && (withholding < 0 || withholding > 45)) {
    errors.push('Retenção na fonte fora da faixa de 0 a 45 por cento.')
    gap('withholding', 'Retenção na fonte', 'valor fora da faixa de 0 a 45 por cento')
  }

  PERCENT_FIELDS.forEach(({ key, label }) => {
    const value = vehicle.costs[key]
    if (value !== null && value < 0) {
      errors.push(`Percentual negativo no campo ${label}.`)
      gap(key, label, 'percentual negativo')
    }
  })

  if (vehicle.costs.withholding === null) {
    gap('withholding', 'Retenção na fonte', 'sem dado declarado')
  }

  return { valid: errors.length === 0, errors, gaps }
}
