/* PORTULANO — fictional hierarchical dataset: country → city → institution → vehicle.
   The fourteen records below are exactly the ones listed in the prompt package. */
import type { Country, DataStatus, InstitutionType, VehicleClass } from './types'

export const DATASET_VERSION = '1.0'
export const DATASET_DATE = '2026-11-01'

type CountrySeed = { id: string; name: string; code: string; treaty: boolean; note: string }

export type VehicleSeed = {
  id: string
  label: string
  vehicleClass: VehicleClass
  costs: [
    number | null,
    number | null,
    number | null,
    number | null,
    number | null,
    number | null,
    number | null,
  ]
  source: string
  status: DataStatus
}

export type InstitutionSeed = {
  id: string
  countryId: string
  cityId: string
  cityName: string
  name: string
  type: InstitutionType
  confidence: 'high' | 'medium' | 'low'
  vehicles: VehicleSeed[]
}

export const COUNTRY_SEEDS: CountrySeed[] = [
  {
    id: 'us',
    name: 'Estados Unidos',
    code: 'US',
    treaty: false,
    note: 'A retenção na fonte recai sobre rendimentos de fonte americana e exige documentação fiscal própria.',
  },
  {
    id: 'ie',
    name: 'Irlanda',
    code: 'IE',
    treaty: true,
    note: 'Jurisdição de fundos com retenção reduzida para não residentes e regime declarado.',
  },
  {
    id: 'gb',
    name: 'Reino Unido',
    code: 'GB',
    treaty: false,
    note: 'Não retém na fonte sobre a maior parte dos rendimentos de ações para não residentes.',
  },
  {
    id: 'lu',
    name: 'Luxemburgo',
    code: 'LU',
    treaty: true,
    note: 'Sede de fundos e ativos coletivos com regras próprias de custódia e de retenção.',
  },
  {
    id: 'ch',
    name: 'Suíça',
    code: 'CH',
    treaty: true,
    note: 'Retenção na fonte elevada, com possibilidade de restituição por tratado.',
  },
  {
    id: 'pt',
    name: 'Portugal',
    code: 'PT',
    treaty: true,
    note: 'Distribuidores locais costumam intermediar fundos de terceiros.',
  },
  {
    id: 'ky',
    name: 'Ilhas Cayman',
    code: 'KY',
    treaty: false,
    note: 'Jurisdição sem retenção na fonte e com evidência documental mais escassa.',
  },
  {
    id: 'sg',
    name: 'Singapura',
    code: 'SG',
    treaty: true,
    note: 'Custódia nominativa com obrigações acessórias declaradas por instituição.',
  },
  {
    id: 'hk',
    name: 'Hong Kong',
    code: 'HK',
    treaty: false,
    note: 'Distribuição de fundos listados sem retenção na fonte declarada.',
  },
  {
    id: 'ca',
    name: 'Canadá',
    code: 'CA',
    treaty: true,
    note: 'Retenção na fonte sobre distribuições a não residentes, com tratado em vigor.',
  },
]

const src = (institution: string): string => `Ficha técnica fictícia — ${institution}`

export const INSTITUTION_SEEDS: InstitutionSeed[] = [
  {
    id: 'us-ny-northbridge',
    countryId: 'us',
    cityId: 'us-ny',
    cityName: 'Nova York',
    name: 'Northbridge Custody',
    type: 'custodian',
    confidence: 'high',
    vehicles: [
      {
        id: 'northbridge-direct',
        label: 'Ação direta em custódia nominativa',
        vehicleClass: 'direct share',
        costs: [1.1, 0.8, 0.25, 0.15, 1.5, 30, 3],
        source: src('Northbridge Custody'),
        status: 'valid',
      },
    ],
  },
  {
    id: 'ie-dub-liffey',
    countryId: 'ie',
    cityId: 'ie-dub',
    cityName: 'Dublin',
    name: 'Liffey Asset Services',
    type: 'administrator',
    confidence: 'high',
    vehicles: [
      {
        id: 'liffey-etf',
        label: 'ETF irlandês de acumulação',
        vehicleClass: 'ETF',
        costs: [1.1, 0.7, 0.22, 0.1, 1.0, 15, 2],
        source: src('Liffey Asset Services'),
        status: 'valid',
      },
    ],
  },
  {
    id: 'gb-lon-thames',
    countryId: 'gb',
    cityId: 'gb-lon',
    cityName: 'Londres',
    name: 'Thames Global Nominees',
    type: 'custodian',
    confidence: 'medium',
    vehicles: [
      {
        id: 'thames-direct',
        label: 'Ação direta em nominee',
        vehicleClass: 'direct share',
        costs: [1.1, 0.9, 0.3, 0.18, 1.8, 0, 3],
        source: src('Thames Global Nominees'),
        status: 'valid',
      },
    ],
  },
  {
    id: 'lu-lux-grand',
    countryId: 'lu',
    cityId: 'lu-lux',
    cityName: 'Cidade de Luxemburgo',
    name: 'Grand Ducal Fund Services',
    type: 'administrator',
    confidence: 'high',
    vehicles: [
      {
        id: 'grand-etf',
        label: 'ETF luxemburguês',
        vehicleClass: 'ETF',
        costs: [1.1, 0.65, 0.2, 0.12, 0.9, 15, 2],
        source: src('Grand Ducal Fund Services'),
        status: 'valid',
      },
    ],
  },
  {
    id: 'ch-zrh-helvetia',
    countryId: 'ch',
    cityId: 'ch-zrh',
    cityName: 'Zurique',
    name: 'Helvetia Private Custody',
    type: 'custodian',
    confidence: 'high',
    vehicles: [
      {
        id: 'helvetia-direct',
        label: 'Ação direta em custódia privada',
        vehicleClass: 'direct share',
        costs: [1.1, 1.0, 0.45, 0.25, 2.2, 35, 4],
        source: src('Helvetia Private Custody'),
        status: 'valid',
      },
    ],
  },
  {
    id: 'pt-lis-tejo',
    countryId: 'pt',
    cityId: 'pt-lis',
    cityName: 'Lisboa',
    name: 'Tejo Wealth Partners',
    type: 'distributor',
    confidence: 'medium',
    vehicles: [
      {
        id: 'tejo-fund',
        label: 'Unidade de fundo distribuída localmente',
        vehicleClass: 'fund unit',
        costs: [1.1, 0.85, 0.35, 0.2, 1.6, 28, 3],
        source: src('Tejo Wealth Partners'),
        status: 'valid',
      },
    ],
  },
  {
    id: 'ky-gt-coral',
    countryId: 'ky',
    cityId: 'ky-gt',
    cityName: 'George Town',
    name: 'Coral Bay Fund Administration',
    type: 'administrator',
    confidence: 'medium',
    vehicles: [
      {
        id: 'coral-fund',
        label: 'Unidade de fundo offshore',
        vehicleClass: 'fund unit',
        costs: [1.1, 0.95, 0.4, 0.22, 2.0, 0, 3],
        source: src('Coral Bay Fund Administration'),
        status: 'valid',
      },
    ],
  },
  {
    id: 'sg-sin-straits',
    countryId: 'sg',
    cityId: 'sg-sin',
    cityName: 'Singapura',
    name: 'Straits Nominee Services',
    type: 'custodian',
    confidence: 'high',
    vehicles: [
      {
        id: 'straits-direct',
        label: 'Ação direta em custódia nominativa',
        vehicleClass: 'direct share',
        costs: [1.1, 0.88, 0.32, 0.19, 1.7, 15, 3],
        source: src('Straits Nominee Services'),
        status: 'valid',
      },
    ],
  },
  {
    id: 'hk-hkg-victoria',
    countryId: 'hk',
    cityId: 'hk-hkg',
    cityName: 'Hong Kong',
    name: 'Victoria Peak Securities',
    type: 'distributor',
    confidence: 'medium',
    vehicles: [
      {
        id: 'victoria-etf',
        label: 'ETF listado em Hong Kong',
        vehicleClass: 'ETF',
        costs: [1.1, 0.92, 0.28, 0.16, 1.55, 0, 3],
        source: src('Victoria Peak Securities'),
        status: 'valid',
      },
    ],
  },
  {
    id: 'ca-tor-maple',
    countryId: 'ca',
    cityId: 'ca-tor',
    cityName: 'Toronto',
    name: 'Maple Ridge Custody',
    type: 'custodian',
    confidence: 'high',
    vehicles: [
      {
        id: 'maple-reit',
        label: 'Fundo imobiliário listado',
        vehicleClass: 'REIT',
        costs: [1.1, 0.78, 0.26, 0.14, 1.3, 25, 3],
        source: src('Maple Ridge Custody'),
        status: 'valid',
      },
    ],
  },
  {
    id: 'us-mia-gulfstream',
    countryId: 'us',
    cityId: 'us-mia',
    cityName: 'Miami',
    name: 'Gulfstream Brokerage',
    type: 'distributor',
    confidence: 'high',
    vehicles: [
      {
        id: 'gulfstream-etf',
        label: 'ETF distribuído por corretora',
        vehicleClass: 'ETF',
        costs: [1.1, 0.55, 0.15, 0.08, 0.75, 30, 3],
        source: src('Gulfstream Brokerage'),
        status: 'valid',
      },
    ],
  },
  {
    id: 'us-bos-beacon',
    countryId: 'us',
    cityId: 'us-bos',
    cityName: 'Boston',
    name: 'Beacon Institutional Services',
    type: 'custodian',
    confidence: 'medium',
    vehicles: [
      {
        id: 'beacon-direct',
        label: 'Ação direta em conta institucional',
        vehicleClass: 'direct share',
        /* Instrução, Seção 9: spread 1,30 e administração+custódia 2,80 em cinco
           anos (0,34 + 0,22 ao ano), fechando CTP 5 anos = 13,30%. */
        costs: [1.1, 1.3, 0.34, 0.22, 2.1, 30, 3],
        source: src('Beacon Institutional Services'),
        status: 'valid',
      },
    ],
  },
  {
    id: 'us-ny-hudson',
    countryId: 'us',
    cityId: 'us-ny',
    cityName: 'Nova York',
    name: 'Hudson Clearing Partners',
    type: 'administrator',
    confidence: 'medium',
    vehicles: [
      {
        id: 'hudson-fund',
        label: 'Unidade de fundo com liquidação própria',
        vehicleClass: 'fund unit',
        costs: [1.1, 1.05, 0.42, 0.24, 1.95, 30, 4],
        source: src('Hudson Clearing Partners'),
        status: 'valid',
      },
    ],
  },
  {
    id: 'us-chi-prairie',
    countryId: 'us',
    cityId: 'us-chi',
    cityName: 'Chicago',
    name: 'Prairie Clearing House',
    type: 'custodian',
    confidence: 'low',
    vehicles: [
      {
        id: 'prairie-direct',
        label: 'Ação direta em custódia de clearing',
        vehicleClass: 'direct share',
        costs: [1.1, 0.7, 0.2, 0.1, 1.2, null, 3],
        source: '',
        status: 'missing',
      },
    ],
  },
]

export const buildDataset = (): Country[] =>
  COUNTRY_SEEDS.map((country) => {
    const institutions = INSTITUTION_SEEDS.filter((item) => item.countryId === country.id)
    const cityIds = institutions
      .map((item) => item.cityId)
      .filter((id, i, all) => all.indexOf(id) === i)

    return {
      id: country.id,
      name: country.name,
      code: country.code,
      hasTreatyWithBrazil: country.treaty,
      regulatoryNote: country.note,
      source: 'Compêndio regulatório fictício',
      version: DATASET_VERSION,
      date: DATASET_DATE,
      cities: cityIds.map((cityId) => ({
        id: cityId,
        name: institutions.find((item) => item.cityId === cityId)?.cityName ?? cityId,
        countryId: country.id,
        institutions: institutions
          .filter((item) => item.cityId === cityId)
          .map((institution) => ({
            id: institution.id,
            name: institution.name,
            type: institution.type,
            confidence: institution.confidence,
            cityId,
            source: institution.vehicles[0]?.source ?? '',
            version: DATASET_VERSION,
            date: DATASET_DATE,
            vehicles: institution.vehicles.map((item) => ({
              id: item.id,
              name: item.label,
              countryId: country.id,
              cityId,
              institutionId: institution.id,
              institutionType: institution.type,
              vehicleClass: item.vehicleClass,
              costs: {
                iof: item.costs[0],
                entrySpread: item.costs[1],
                annualAdministration: item.costs[2],
                annualCustody: item.costs[3],
                exitPenalty: item.costs[4],
                withholding: item.costs[5],
                ancillaryObligations: item.costs[6],
              },
              source: item.source,
              version: DATASET_VERSION,
              date: DATASET_DATE,
              dataStatus: item.status,
            })),
          })),
      })),
    }
  })
