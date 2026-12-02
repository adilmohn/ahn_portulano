/* PORTULANO — dataset access helpers. The curated records come from the backend
   (see points.ts); this module holds the seed and the pure filtering helpers. */
import { buildDataset } from './dataset'
import type { Country, DataStatus, VehicleClass, VehicleRecord } from './types'

export interface FlatVehicle extends VehicleRecord {
  vehicleName: string
}

const flatten = (source: Country[]): FlatVehicle[] =>
  source.flatMap((country) =>
    country.cities.flatMap((city) =>
      city.institutions.flatMap((institution) =>
        institution.vehicles.map((vehicle) => ({
          ...vehicle,
          vehicleName: vehicle.name,
          countryName: country.name,
          cityName: city.name,
          institutionName: institution.name,
        })),
      ),
    ),
  )

const seedCountries = buildDataset()

/** The dataset that ships with the code: the fallback and the first paint. */
export const allCountries: Country[] = seedCountries
export const allVehicles: FlatVehicle[] = flatten(seedCountries)

export interface Filters {
  search?: string
  vehicleClass?: VehicleClass | 'all'
  treaty?: 'all' | 'yes' | 'no'
  status?: DataStatus | 'all'
}

const normalize = (value: string): string =>
  value
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')

export const filterVehicles = (
  filters: Filters,
  source: FlatVehicle[],
  countries: Country[],
): FlatVehicle[] => {
  const term = filters.search ? normalize(filters.search.trim()) : ''

  return source.filter((item) => {
    if (
      filters.vehicleClass &&
      filters.vehicleClass !== 'all' &&
      item.vehicleClass !== filters.vehicleClass
    ) {
      return false
    }
    if (filters.status && filters.status !== 'all' && item.dataStatus !== filters.status) {
      return false
    }
    if (filters.treaty && filters.treaty !== 'all') {
      const country = countries.find((entry) => entry.id === item.countryId)
      const hasTreaty = country?.hasTreatyWithBrazil ?? false
      if (filters.treaty === 'yes' && !hasTreaty) return false
      if (filters.treaty === 'no' && hasTreaty) return false
    }
    if (term) {
      const haystack = normalize(
        `${item.countryName} ${item.cityName} ${item.institutionName} ${item.vehicleName}`,
      )
      if (!haystack.includes(term)) return false
    }
    return true
  })
}

export const vehicleClasses: VehicleClass[] = ['direct share', 'ETF', 'fund unit', 'REIT']
