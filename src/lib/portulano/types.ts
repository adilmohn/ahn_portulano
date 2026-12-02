/* PORTULANO — central type definitions. A numeric cost field is a number that may be null. */

export type InstitutionType = 'custodian' | 'distributor' | 'administrator'
export type ConfidenceLevel = 'high' | 'medium' | 'low'
export type VehicleClass = 'direct share' | 'ETF' | 'fund unit' | 'REIT'
export type DataStatus = 'valid' | 'missing'
export type TrafficLight = 'favorable' | 'attention' | 'unfavorable' | 'missing'
export type IndexReading = 'favorable' | 'attention' | 'unfavorable' | 'missing'

/** Cost structure of one vehicle. Every value is a number in percent, or null when absent. */
export interface CostStructure {
  iof: number | null
  entrySpread: number | null
  annualAdministration: number | null
  annualCustody: number | null
  exitPenalty: number | null
  withholding: number | null
  /** Number of ancillary obligations, not a percentage. */
  ancillaryObligations: number | null
}

export interface Country {
  id: string
  name: string
  code: string
  hasTreatyWithBrazil: boolean
  regulatoryNote: string
  source: string
  version: string
  date: string
  cities: City[]
}

export interface City {
  id: string
  name: string
  countryId: string
  institutions: Institution[]
}

export interface Institution {
  id: string
  name: string
  type: InstitutionType
  confidence: ConfidenceLevel
  cityId: string
  source: string
  version: string
  date: string
  vehicles: Vehicle[]
}

export interface Vehicle {
  id: string
  name: string
  /** Declared by curation: this practice has no cost breakdown by layer. */
  undecomposed?: boolean
  countryId: string
  cityId: string
  institutionId: string
  institutionType: InstitutionType
  vehicleClass: VehicleClass
  costs: CostStructure
  source: string
  version: string
  date: string
  dataStatus: DataStatus
}

/** Flat vehicle row as read by the data service and printed by the verification script. */
export interface VehicleRecord extends Vehicle {
  countryName: string
  cityName: string
  institutionName: string
}

export interface ValidationGap {
  field: string
  label: string
  reason: string
}

export interface ValidationResult {
  valid: boolean
  errors: string[]
  gaps: ValidationGap[]
}

export interface FrictionBreakdown {
  iof: number
  entrySpread: number
  annualCosts: number
  exitPenalty: number
  withholdingEffect: number
  totalCostOfOwnership: number
  costPenalty: number
  complexityPenalty: number
}

export interface FrictionResult {
  index: number | null
  reading: IndexReading
  missingFields: string[]
  breakdown: FrictionBreakdown | null
}
