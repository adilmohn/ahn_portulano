/* PORTULANO — evolução do custo de posse. Determinístico: o mesmo ativo sempre
   produz a mesma curva. Nenhum campo ausente é preenchido por estimativa —
   a lacuna é declarada, como no resto da ficha. */
import { EXIT_ASSUMPTION, ANNUAL_YIELD_PREMISE } from './friction'
import type { CostStructure } from './types'

export const EVOLUTION_HORIZON = 5

export interface EvolutionPoint {
  /** Ano do horizonte, de 1 a 5. */
  year: number
  /** Custo acumulado de posse em percentual do capital, com 1 casa decimal. */
  accumulated: number
}

export interface CostEvolution {
  /** Curva ano a ano; vazia quando não há dado suficiente. */
  points: EvolutionPoint[]
  /** Campos obrigatórios ausentes, na ordem do dataset — a lacuna declarada. */
  missingFields: string[]
}

const missingIn = (costs: CostStructure): string[] => {
  const mandatory: Array<{ key: keyof CostStructure; label: string }> = [
    { key: 'iof', label: 'iof' },
    { key: 'entrySpread', label: 'entrySpread' },
    { key: 'annualAdministration', label: 'annualAdministration' },
    { key: 'annualCustody', label: 'annualCustody' },
    { key: 'exitPenalty', label: 'exitPenalty' },
    { key: 'withholding', label: 'withholding' },
  ]
  return mandatory
    .filter((field) => costs[field.key] === null || Number.isNaN(costs[field.key]))
    .map((field) => field.label)
}

const round1 = (value: number): number => Math.round(value * 10) / 10

/** Curva de custo acumulado de posse, ano a ano, em percentual do capital. */
export const costEvolution = (costs: CostStructure): CostEvolution => {
  const missingFields = missingIn(costs)
  if (missingFields.length > 0) {
    return { points: [], missingFields }
  }

  /* Cada componente é distribuído no tempo exatamente como na memória de cálculo:
     entrada uma vez, anualidades a cada ano, saída no último ano e retenção
     acumulada sobre a premissa de rendimento de 4% a.a. */
  const entry = (costs.iof as number) + (costs.entrySpread as number)
  const annual = (costs.annualAdministration as number) + (costs.annualCustody as number)
  const exit = (costs.exitPenalty as number) * EXIT_ASSUMPTION
  const yearlyWithholding = (costs.withholding as number) * ANNUAL_YIELD_PREMISE

  const points: EvolutionPoint[] = []
  for (let year = 1; year <= EVOLUTION_HORIZON; year += 1) {
    const accumulated =
      entry + annual * year + (year === EVOLUTION_HORIZON ? exit : 0) + yearlyWithholding * year
    points.push({ year, accumulated: round1(accumulated) })
  }
  return { points, missingFields: [] }
}
