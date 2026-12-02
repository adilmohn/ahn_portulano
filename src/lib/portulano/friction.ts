/* PORTULANO — friction index engine. Pure, deterministic, no randomness, no model. */
import type {
  CostStructure,
  FrictionBreakdown,
  FrictionResult,
  IndexReading,
  Vehicle,
} from './types'

export const EXIT_ASSUMPTION = 1.0
export const ANNUAL_YIELD_PREMISE = 0.04
export const COST_MULTIPLIER = 4
export const COST_CAP = 60
export const COMPLEXITY_MULTIPLIER = 3
export const COMPLEXITY_CAP = 25

const round1 = (value: number): number => Math.round(value * 10) / 10

/* Faixas publicadas na legenda (Instrução, item 1.5):
   baixo atrito ≥ 60 · atrito moderado 40–59 · atrito alto ≤ 39 */
export const BAND_LOW = 60
export const BAND_MID = 40

const reading = (index: number | null): IndexReading => {
  if (index === null) return 'missing'
  if (index >= BAND_LOW) return 'favorable'
  if (index >= BAND_MID) return 'attention'
  return 'unfavorable'
}

const MANDATORY: Array<{ key: keyof CostStructure; label: string }> = [
  { key: 'iof', label: 'iof' },
  { key: 'entrySpread', label: 'entrySpread' },
  { key: 'annualAdministration', label: 'annualAdministration' },
  { key: 'annualCustody', label: 'annualCustody' },
  { key: 'exitPenalty', label: 'exitPenalty' },
  { key: 'withholding', label: 'withholding' },
  { key: 'ancillaryObligations', label: 'ancillaryObligations' },
]

/** Fields that stop the index from being calculated, in dataset order. */
export const missingCostFields = (costs: CostStructure): string[] =>
  MANDATORY.filter((field) => costs[field.key] === null || Number.isNaN(costs[field.key])).map(
    (field) => field.key,
  )

/** Total cost of ownership over five years, as a percentage of capital. */
export const totalCostOfOwnership = (costs: Required<CostStructure>): number =>
  costs.iof +
  costs.entrySpread +
  5 * (costs.annualAdministration + costs.annualCustody) +
  costs.exitPenalty * EXIT_ASSUMPTION +
  5 * costs.withholding * ANNUAL_YIELD_PREMISE

export const breakdownOf = (costs: Required<CostStructure>): FrictionBreakdown => {
  const annualCosts = 5 * (costs.annualAdministration + costs.annualCustody)
  const exitPenalty = costs.exitPenalty * EXIT_ASSUMPTION
  const withholdingEffect = 5 * costs.withholding * ANNUAL_YIELD_PREMISE
  const total = costs.iof + costs.entrySpread + annualCosts + exitPenalty + withholdingEffect
  const costPenalty = Math.min(round1(total * COST_MULTIPLIER), COST_CAP)
  const complexityPenalty = Math.min(
    round1(costs.ancillaryObligations * COMPLEXITY_MULTIPLIER),
    COMPLEXITY_CAP,
  )

  return {
    iof: round1(costs.iof),
    entrySpread: round1(costs.entrySpread),
    annualCosts: round1(annualCosts),
    exitPenalty: round1(exitPenalty),
    withholdingEffect: round1(withholdingEffect),
    totalCostOfOwnership: round1(total),
    costPenalty,
    complexityPenalty,
  }
}

/** The friction index of one vehicle. Same input always produces the same output. */
export const frictionIndex = (vehicle: Pick<Vehicle, 'costs'>): FrictionResult => {
  const costs = vehicle.costs
  const missingFields = missingCostFields(costs)

  if (missingFields.length > 0) {
    return { index: null, reading: 'missing', missingFields, breakdown: null }
  }

  const complete = costs as Required<CostStructure>
  const breakdown = breakdownOf(complete)
  const raw = 100 - breakdown.costPenalty - breakdown.complexityPenalty
  const index = round1(Math.min(100, Math.max(0, raw)))

  return { index, reading: reading(index), missingFields: [], breakdown }
}

export const trafficLightOf = (result: FrictionResult): IndexReading => result.reading
