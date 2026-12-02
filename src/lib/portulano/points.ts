/* PORTULANO — public read layer over the portulano_points collection.
   The curated records in the database are the source of truth; the seed dataset
   that ships with the code is only the fallback when the backend is unreachable. */
import pb from '@/lib/pocketbase/client'
import { allCountries, allVehicles, type FlatVehicle } from './service'
import type { Country, DataStatus, InstitutionType, VehicleClass } from './types'

export interface PortulanoPointRecord {
  id: string
  point_id: string
  name: string
  country: string
  city: string
  institution: string
  institution_type: string
  vehicle_class: string
  iof: number | null
  entry_spread: number | null
  annual_administration: number | null
  annual_custody: number | null
  exit_penalty: number | null
  withholding: number | null
  obligations: number | null
  /** True when the withholding was never declared: the engine then returns a null index. */
  withholding_absent?: boolean
  /** True when the practice has no cost breakdown by layer: drawn hatched, never estimated. */
  undecomposed?: boolean
  source: string
  version: string
  date: string
}

const slug = (value: string): string =>
  value
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '')

const countryByCode = (code: string): Country | undefined =>
  allCountries.find((country) => country.code.toUpperCase() === code.toUpperCase())

const countryNameOf = (code: string): string => countryByCode(code)?.name ?? code

export const pointToVehicle = (point: PortulanoPointRecord): FlatVehicle => {
  const code = (point.country || '').toUpperCase()
  const country = countryByCode(code)
  const countryId = country?.id ?? slug(code)
  const cityId = `${countryId}-${slug(point.city)}`
  const institutionId = `${cityId}-${slug(point.institution)}`
  const hasSource = Boolean(point.source && point.source.trim() !== '')

  return {
    id: point.point_id,
    name: point.name,
    vehicleName: point.name,
    countryId,
    countryName: countryNameOf(code),
    cityId,
    cityName: point.city,
    institutionId,
    institutionName: point.institution,
    institutionType: (point.institution_type || 'custodian') as InstitutionType,
    vehicleClass: (point.vehicle_class || 'direct share') as VehicleClass,
    costs: {
      iof: point.iof,
      entrySpread: point.entry_spread,
      annualAdministration: point.annual_administration,
      annualCustody: point.annual_custody,
      exitPenalty: point.exit_penalty,
      withholding: point.withholding_absent ? null : point.withholding,
      ancillaryObligations: point.obligations,
    },
    source: point.source || '',
    version: point.version || '',
    date: point.date || '',
    dataStatus: (hasSource ? 'valid' : 'missing') as DataStatus,
    undecomposed: Boolean(point.undecomposed),
  }
}

/** Countries present in a vehicle set, keeping the seed note and the treaty flag. */
export const countriesOf = (vehicles: FlatVehicle[]): Country[] => {
  const ids = Array.from(new Set(vehicles.map((vehicle) => vehicle.countryId)))
  return ids.map((id) => {
    const known = allCountries.find((country) => country.id === id)
    if (known) return known

    const sample = vehicles.find((vehicle) => vehicle.countryId === id)
    return {
      id,
      name: sample?.countryName ?? id,
      code: (sample?.countryId ?? id).toUpperCase(),
      hasTreatyWithBrazil: false,
      regulatoryNote:
        'Jurisdição cadastrada no painel de curadoria, sem observação regulatória registrada.',
      source: '',
      version: '',
      date: '',
      cities: [],
    }
  })
}

export interface PortulanoData {
  vehicles: FlatVehicle[]
  countries: Country[]
  /** 'database' when the curated records loaded, 'seed' when the fallback was used. */
  origin: 'database' | 'seed'
}

export const loadPortulanoData = async (): Promise<PortulanoData> => {
  const records = await pb.collection('portulano_points').getFullList({ sort: 'point_id' })

  const vehicles = (records as unknown as PortulanoPointRecord[])
    .map(pointToVehicle)
    .filter((vehicle) => vehicle.id && vehicle.name)

  if (vehicles.length === 0) {
    return { vehicles: allVehicles, countries: allCountries, origin: 'seed' }
  }

  return { vehicles, countries: countriesOf(vehicles), origin: 'database' }
}

/** The seed, for a first paint before the database answers. */
export const seedData: PortulanoData = {
  vehicles: allVehicles,
  countries: allCountries,
  origin: 'seed',
}
