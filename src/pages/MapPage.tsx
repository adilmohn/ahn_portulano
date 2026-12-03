/* CARTA — praças agregadas por país e cidade; um painel de detalhe desce
   jurisdição → instituição → veículo. Quatro estados, busca, filtros, contadores. */
import { useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { X } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { Sheet, SheetContent, SheetHeader, SheetTitle } from '@/components/ui/sheet'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog'
import MapaPracas, { type PracticeSpot } from '@/components/portulano/MapaPracas'
import Globo from '@/components/portulano/Globo'
import PranchaLacunas, { type DeclaredGap } from '@/components/portulano/PranchaLacunas'
import DrillNiveis, { buildTrail } from '@/components/portulano/DrillNiveis'
import { ROUTES, TEXTS, labelPath } from '@/lib/portulano/constants'
import { BAND_LOW, BAND_MID, frictionIndex } from '@/lib/portulano/friction'
import { deltaAgainstReference, layersOf, REFERENCE_JURISDICTION } from '@/lib/portulano/layers'
import { VEHICLE_CLASS_LABEL, formatIndex, formatPercent } from '@/lib/portulano/format'
import { filterVehicles, vehicleClasses, type FlatVehicle } from '@/lib/portulano/service'
import { usePortulanoData } from '@/lib/portulano/usePortulanoData'
import type { IndexReading } from '@/lib/portulano/types'
import { cn } from '@/lib/utils'

/* Guardrail (§6.3): paleta monocromática com um único acento — semáforo de
   três cores proibido. A diferença de estado é declarada em texto, nunca só cor. */
const STATE_RING: Record<IndexReading, string> = {
  favorable: 'border-ink',
  attention: 'border-ink/60',
  unfavorable: 'border-ink/35',
  missing: 'border-slate',
}

const STATE_TEXT: Record<IndexReading, string> = {
  favorable: 'text-ink',
  attention: 'text-ink-soft',
  unfavorable: 'text-ink-soft',
  missing: 'text-slate',
}

interface Aggregate {
  key: string
  name: string
  subtitle: string
  reading: IndexReading
  average: number | null
  valid: number
  gaps: number
}

const aggregate = (
  rows: FlatVehicle[],
  keyOf: (row: FlatVehicle) => string,
  nameOf: (row: FlatVehicle) => string,
): Aggregate[] => {
  const groups = new Map<string, FlatVehicle[]>()
  rows.forEach((row) => {
    const key = keyOf(row)
    groups.set(key, [...(groups.get(key) ?? []), row])
  })

  return Array.from(groups.entries()).map(([key, items]) => {
    const values = items
      .map((item) => frictionIndex(item))
      .filter((result): result is { index: number } & typeof result => result.index !== null)
    const average = values.length
      ? Math.round((values.reduce((sum, result) => sum + result.index, 0) / values.length) * 10) /
        10
      : null
    /* Faixas publicadas na legenda (§6.5), as mesmas do motor. */
    const reading: IndexReading =
      average === null
        ? 'missing'
        : average >= BAND_LOW
          ? 'favorable'
          : average >= BAND_MID
            ? 'attention'
            : 'unfavorable'

    return {
      key,
      name: nameOf(items[0]),
      subtitle: items[0].countryName,
      reading,
      average,
      valid: items.filter((item) => frictionIndex(item).index !== null).length,
      gaps: items.filter((item) => frictionIndex(item).index === null).length,
    }
  })
}

/** A marker is a small circle with an outer ring in the state color and a core
    filled with the paper token. Missing data gets a diagonal gray hatch. */
const Marker = ({
  reading,
  label,
  size = 'sm',
}: {
  reading: IndexReading
  label: string
  size?: 'sm' | 'lg'
}) => (
  <span className="flex items-center gap-2">
    <span
      aria-hidden
      className={cn(
        'inline-block shrink-0 rounded-full border-2 bg-paper',
        size === 'lg' ? 'h-6 w-6' : 'h-4 w-4',
        STATE_RING[reading],
        reading === 'missing' && 'portulano-hatch',
      )}
    />
    <span className={cn('text-[11px] uppercase tracking-[0.1em]', STATE_TEXT[reading])}>
      {label}
    </span>
  </span>
)

export default function MapPage() {
  const carta = usePortulanoData()
  const [search, setSearch] = useState('')
  const [debounced, setDebounced] = useState('')
  const [vehicleClass, setVehicleClass] = useState<string>('all')
  const [treaty, setTreaty] = useState<string>('all')
  const [sort, setSort] = useState<'desc' | 'asc'>('desc')
  const [selectedCountry, setSelectedCountry] = useState<string | null>(null)
  const [selectedCityId, setSelectedCityId] = useState<string | null>(null)
  const [selectedInstitution, setSelectedInstitution] = useState<string | null>(null)
  const [panelOpen, setPanelOpen] = useState(false)
  const [globoOpen, setGloboOpen] = useState(false)

  useEffect(() => {
    const timer = window.setTimeout(() => setDebounced(search), 300)
    return () => window.clearTimeout(timer)
  }, [search])

  // Treaty presence comes from the curated country list of the current load.
  const vehiclesWithTreaty = useMemo(
    () =>
      carta.vehicles.map((vehicle) => ({
        ...vehicle,
        dataStatus: vehicle.dataStatus,
      })),
    [carta.vehicles],
  )

  const rows = useMemo(
    () =>
      filterVehicles(
        {
          search: debounced,
          vehicleClass: vehicleClass as 'all',
          treaty: treaty as 'all',
        },
        vehiclesWithTreaty,
        carta.countries,
      ),
    [carta.countries, vehiclesWithTreaty, debounced, vehicleClass, treaty],
  )

  const countries = useMemo(
    () =>
      aggregate(
        rows,
        (row) => row.countryId,
        (row) => row.countryName,
      ),
    [rows],
  )
  const cities = useMemo(
    () =>
      aggregate(
        rows.filter((row) => !selectedCountry || row.countryId === selectedCountry),
        (row) => row.cityId,
        (row) => row.cityName,
      ),
    [rows, selectedCountry],
  )
  const sortedCountries = useMemo(
    () =>
      [...countries].sort((a, b) =>
        sort === 'desc'
          ? (b.average ?? -1) - (a.average ?? -1)
          : (a.average ?? 101) - (b.average ?? 101),
      ),
    [countries, sort],
  )

  const gaps = rows.filter((row) => frictionIndex(row).index === null).length

  /* Custo de posse da jurisdição de referência (Irlanda), em 5 anos: média das
     fichas irlandesas com dado. É o ponto zero do delta. */
  const referenceCtp = useMemo(() => {
    const values = rows
      .filter((row) => row.countryName === REFERENCE_JURISDICTION)
      .map((row) => frictionIndex(row))
      .filter((result) => result.breakdown !== null)
      .map((result) => result.breakdown?.totalCostOfOwnership ?? 0)
    if (values.length === 0) return null
    return Math.round((values.reduce((sum, value) => sum + value, 0) / values.length) * 100) / 100
  }, [rows])

  /* Uma praça por cidade: a posse passa por uma camada de cada vez, e é a
     geografia da fricção — não a geografia do mapa-múndi. */
  const spots: PracticeSpot[] = useMemo(
    () =>
      cities.map((city) => {
        const first = rows.find((row) => row.cityId === city.key)
        const layers = first ? layersOf(first.costs, Boolean(first.undecomposed)) : null
        return {
          id: city.key,
          name: city.name,
          country: first?.countryName ?? '',
          ctp: layers?.ctp ?? null,
          ilp: city.average,
          layers: layers?.layers ?? [],
          deltaReference: deltaAgainstReference(layers?.ctp ?? null, referenceCtp),
          withData: city.valid,
          withoutData: city.gaps,
        }
      }),
    [cities, rows, referenceCtp],
  )

  /* Lacunas declaradas: toda praça sem CTP é uma lacuna nomeada, com motivo e
     data da apuração. Nada é estimado para preencher o vazio. */
  const declaredGaps: DeclaredGap[] = useMemo(
    () =>
      spots
        .filter((spot) => spot.ctp === null)
        .map((spot) => {
          const first = rows.find((row) => row.cityId === spot.id)
          return {
            id: `gap-${spot.id}`,
            place: spot.name,
            country: spot.country,
            layer: TEXTS.carta.drillLevel4,
            reason: first?.source ? TEXTS.label.missingFields : TEXTS.label.noEvidence,
            declaredAt: first?.date ?? null,
          }
        }),
    [spots, rows],
  )

  const handleSpotSelect = (id: string): void => {
    const sample = rows.find((row) => row.cityId === id)
    if (!sample) return
    setSelectedCityId(id)
    setSelectedCountry(sample.countryId)
    setSelectedInstitution(null)
    setPanelOpen(true)
  }

  /* Dados do globo: mesma agregação por país da prancha, com a mesma legenda.
     O globo reusa o dataset carregado — nada de nova busca de dados. */
  const globeCountries = useMemo(
    () =>
      countries.map((item) => ({
        code: item.key,
        name: item.name,
        state: item.reading,
        value: item.average === null ? null : formatIndex(item.average),
      })),
    [countries],
  )

  const globePlaces = useMemo(
    () =>
      spots.map((spot) => {
        const sample = rows.find((row) => row.cityId === spot.id)
        return {
          id: spot.id,
          label: spot.name,
          code: sample?.countryId ?? '',
          value: spot.ilp === null ? null : formatIndex(spot.ilp),
        }
      }),
    [spots, rows],
  )

  /* A seleção do globo chega na página como se tivesse sido feita na prancha:
     país abre o painel, praça abre o painel na cidade. Fechar o popup não
     limpa a seleção. */
  const handleGlobeSelect = (code: string, cityId: string | null): void => {
    if (cityId) {
      const sample = rows.find((row) => row.cityId === cityId)
      if (sample) {
        setSelectedCityId(cityId)
        setSelectedCountry(sample.countryId)
        setSelectedInstitution(null)
        setPanelOpen(true)
        return
      }
    }
    openCountry(code)
  }

  const country = carta.countries.find((item) => item.id === selectedCountry) ?? null
  const selectedCity = cities.find((city) => city.key === selectedCityId) ?? null
  const selectedSpot = spots.find((spot) => spot.id === selectedCityId) ?? null
  const trail = buildTrail(
    country?.name ?? null,
    selectedCity?.name ?? null,
    selectedInstitution
      ? (rows.find((row) => row.institutionId === selectedInstitution)?.institutionName ?? null)
      : null,
    null,
    selectedCity?.average ?? null,
    selectedSpot?.ctp ?? null,
  )
  const institutionRows = rows.filter(
    (row) =>
      (!selectedCountry || row.countryId === selectedCountry) &&
      (!selectedInstitution || row.institutionId === selectedInstitution),
  )

  const openCountry = (id: string): void => {
    setSelectedCountry(id)
    setSelectedInstitution(null)
    setPanelOpen(true)
    setSelectedCityId(null)
  }

  const panel = (
    <div className="flex h-full flex-col gap-6">
      <DrillNiveis
        trail={trail}
        canBack={trail.length > 0}
        onBack={() => {
          if (selectedInstitution) {
            setSelectedInstitution(null)
            return
          }
          setSelectedCityId(null)
          setSelectedCountry(null)
        }}
      />
      {!country ? (
        <p className="text-sm text-ink-soft">{TEXTS.carta.selectPoint}</p>
      ) : (
        <>
          <div>
            <p className="text-[11px] uppercase tracking-[0.16em] text-ink-soft">
              {TEXTS.carta.kindCountry}
            </p>
            <h2 className="font-serif text-2xl text-ink">{country.name}</h2>
            <p className="mt-1 text-xs text-ink-soft">
              {country.hasTreatyWithBrazil ? TEXTS.carta.treatyYes : TEXTS.carta.treatyNo}
            </p>
            <p className="mt-3 text-sm leading-relaxed text-ink-soft">{country.regulatoryNote}</p>
          </div>

          <div>
            <h3 className="mb-2 text-[11px] uppercase tracking-[0.16em] text-ink-soft">
              {TEXTS.carta.institutions}
            </h3>
            <ul className="divide-y divide-line border-y border-line">
              {institutionRows.map((row) => {
                const result = frictionIndex(row)
                return (
                  <li key={row.id} className="py-3">
                    <button
                      type="button"
                      onClick={() => setSelectedInstitution(row.institutionId)}
                      className="flex w-full items-center justify-between gap-3 text-left"
                    >
                      <span>
                        <span className="block text-sm text-ink">{row.institutionName}</span>
                        <span className="block text-xs text-ink-soft">
                          {row.cityName} · {TEXTS.carta.kindVehicle}
                        </span>
                      </span>
                      <span className="flex items-center gap-3">
                        <span className="font-numeric text-xl text-ink">
                          {result.index === null ? TEXTS.carta.noIndex : formatIndex(result.index)}
                        </span>
                        <Marker reading={result.reading} label={TEXTS.status[result.reading]} />
                      </span>
                    </button>
                    <p className="mt-1 text-xs text-ink-soft">
                      {row.source || TEXTS.label.noEvidence}
                    </p>
                    <Link
                      to={labelPath(row.id)}
                      className="mt-2 inline-flex min-h-[44px] items-center text-xs uppercase tracking-[0.12em] text-brass"
                    >
                      {TEXTS.carta.openLabel}
                    </Link>
                  </li>
                )
              })}
            </ul>
          </div>
        </>
      )}
    </div>
  )

  return (
    <div className="mx-auto w-full max-w-[1400px] px-4 py-8">
      <header className="mb-6">
        <h1 className="font-serif text-3xl text-ink md:text-4xl">{TEXTS.carta.title}</h1>
        <p className="mt-2 max-w-2xl text-sm leading-relaxed text-ink-soft">
          {TEXTS.carta.subtitle}
        </p>
      </header>

      <div className="mb-4 grid gap-3 md:grid-cols-4">
        <div className="md:col-span-2">
          <label
            htmlFor="map-search"
            className="mb-1 block text-[11px] uppercase tracking-[0.12em] text-ink-soft"
          >
            {TEXTS.carta.searchLabel}
          </label>
          <Input
            id="map-search"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder={TEXTS.carta.searchPlaceholder}
            className="h-11 border-line bg-paper-deep"
          />
        </div>
        <div>
          <span className="mb-1 block text-[11px] uppercase tracking-[0.12em] text-ink-soft">
            {TEXTS.carta.filterClass}
          </span>
          <Select value={vehicleClass} onValueChange={setVehicleClass}>
            <SelectTrigger
              className="h-11 border-line bg-paper-deep"
              aria-label={TEXTS.carta.filterClass}
            >
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">{TEXTS.carta.filterClassAll}</SelectItem>
              {vehicleClasses.map((item) => (
                <SelectItem key={item} value={item}>
                  {VEHICLE_CLASS_LABEL[item] ?? item}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
        <div>
          <span className="mb-1 block text-[11px] uppercase tracking-[0.12em] text-ink-soft">
            {TEXTS.carta.filterTreaty}
          </span>
          <Select value={treaty} onValueChange={setTreaty}>
            <SelectTrigger
              className="h-11 border-line bg-paper-deep"
              aria-label={TEXTS.carta.filterTreaty}
            >
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">{TEXTS.carta.filterTreatyAll}</SelectItem>
              <SelectItem value="yes">{TEXTS.carta.filterTreatyYes}</SelectItem>
              <SelectItem value="no">{TEXTS.carta.filterTreatyNo}</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>

      <div className="mb-6 flex flex-wrap items-center gap-4 border-y border-line py-3 text-xs text-ink-soft">
        <span>
          {TEXTS.carta.totalVehicles}:{' '}
          <strong className="font-numeric text-ink">{rows.length}</strong>
        </span>
        <span>
          {TEXTS.carta.totalGaps}: <strong className="font-numeric text-ink">{gaps}</strong>
        </span>
        <button
          type="button"
          onClick={() => setSort((current) => (current === 'desc' ? 'asc' : 'desc'))}
          className="ml-auto min-h-[44px] px-2 text-xs uppercase tracking-[0.12em] text-brass"
          aria-label={sort === 'desc' ? TEXTS.carta.sortDesc : TEXTS.carta.sortAsc}
        >
          {sort === 'desc' ? TEXTS.carta.sortDesc : TEXTS.carta.sortAsc}
        </button>
      </div>

      {/* §6.6: a prancha substitui qualquer ilustração de destino */}
      <div className="mb-6">
        <MapaPracas
          spots={spots}
          selected={selectedCityId}
          onSelect={handleSpotSelect}
          referenceName={`${REFERENCE_JURISDICTION} ${referenceCtp === null ? '' : formatPercent(referenceCtp)}`}
        />
      </div>

      {/* Globo ortográfico (SVG puro) em popup: mesma seleção da prancha, à frente. */}
      <div className="mb-6 flex justify-end">
        <Dialog open={globoOpen} onOpenChange={setGloboOpen}>
          <DialogTrigger asChild>
            <Button
              variant="outline"
              className="border-line bg-paper-deep text-[11px] uppercase tracking-[0.12em] text-ink hover:border-brass hover:bg-paper"
            >
              {TEXTS.carta.globo.open}
            </Button>
          </DialogTrigger>
          <DialogContent className="max-h-[90dvh] overflow-y-auto border-line bg-paper sm:max-w-3xl">
            <DialogHeader>
              <DialogTitle className="font-serif text-xl text-ink">
                {TEXTS.carta.globo.title}
              </DialogTitle>
              <DialogDescription className="text-xs leading-relaxed text-ink-soft">
                {TEXTS.carta.globo.description}
              </DialogDescription>
            </DialogHeader>
            <Globo
              countries={globeCountries}
              places={globePlaces}
              selectedCountry={selectedCountry}
              selectedCityId={selectedCityId}
              onSelect={handleGlobeSelect}
            />
          </DialogContent>
        </Dialog>
      </div>

      {/* Lacunas declaradas: o vazio ganha representação própria */}
      <div className="mb-6">
        <PranchaLacunas gaps={declaredGaps} />
      </div>

      <div className="grid gap-6 lg:grid-cols-[1fr_380px]">
        <div>
          {carta.loading && rows.length === 0 ? (
            <ul className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3" aria-busy="true">
              {[0, 1, 2, 3, 4, 5].map((item) => (
                <li key={item} className="border border-line bg-paper-deep p-4">
                  <span className="block h-3 w-16 animate-pulse bg-line" />
                  <span className="mt-3 block h-5 w-32 animate-pulse bg-line" />
                  <span className="mt-4 block h-8 w-20 animate-pulse bg-line" />
                  <span className="mt-4 block h-3 w-40 animate-pulse bg-line" />
                </li>
              ))}
            </ul>
          ) : rows.length === 0 ? (
            <div className="border border-line bg-paper-deep p-8 text-center">
              <h2 className="font-serif text-lg text-ink">{TEXTS.states.emptyTitle}</h2>
              <p className="mt-2 text-sm text-ink-soft">{TEXTS.states.emptyBody}</p>
            </div>
          ) : (
            <ul className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
              {sortedCountries.map((item) => (
                <li key={item.key}>
                  <button
                    type="button"
                    onClick={() => openCountry(item.key)}
                    className={cn(
                      'w-full border border-line bg-paper-deep p-4 text-left transition-colors hover:border-brass',
                      selectedCountry === item.key && 'border-brass',
                    )}
                    aria-pressed={selectedCountry === item.key}
                  >
                    <p className="text-[11px] uppercase tracking-[0.14em] text-ink-soft">
                      {TEXTS.carta.kindCountry}
                    </p>
                    <p className="font-serif text-xl text-ink">{item.name}</p>
                    <p className="font-numeric mt-3 text-4xl leading-none text-ink">
                      {item.average === null ? TEXTS.carta.noIndex : formatIndex(item.average)}
                    </p>
                    <div className="mt-2">
                      <Marker reading={item.reading} label={TEXTS.status[item.reading]} />
                    </div>
                    <p className="mt-3 text-xs text-ink-soft">
                      {TEXTS.carta.validVehicles}: {item.valid} · {TEXTS.carta.missingVehicles}:{' '}
                      {item.gaps}
                    </p>
                  </button>
                </li>
              ))}
            </ul>
          )}

          <div className="mt-6">
            <h2 className="mb-2 text-[11px] uppercase tracking-[0.16em] text-ink-soft">
              {TEXTS.carta.cities}
            </h2>
            <div className="flex flex-wrap gap-2">
              {cities.map((city) => (
                <span
                  key={city.key}
                  className="inline-flex items-center gap-2 border border-line bg-paper px-3 py-2 text-xs text-ink-soft"
                >
                  {city.name}
                  <span className="font-numeric text-ink">{formatIndex(city.average)}</span>
                </span>
              ))}
            </div>
          </div>
        </div>

        <aside className="portulano-motion hidden border border-line bg-paper-deep p-5 lg:static lg:block lg:max-h-[calc(100vh-8rem)] lg:w-[380px] lg:overflow-y-auto">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="text-[11px] uppercase tracking-[0.16em] text-ink-soft">
              {TEXTS.carta.kindInstitution}
            </h2>
            {selectedInstitution ? (
              <Button
                variant="ghost"
                size="icon"
                className="h-11 w-11"
                aria-label={TEXTS.carta.back}
                onClick={() => setSelectedInstitution(null)}
              >
                <X aria-hidden className="h-4 w-4" />
              </Button>
            ) : null}
          </div>
          {panel}
        </aside>
      </div>

      <div className="mt-4 lg:hidden">
        <Sheet open={panelOpen} onOpenChange={setPanelOpen}>
          <SheetContent
            side="bottom"
            className="portulano-motion max-h-[85vh] overflow-y-auto rounded-none border-line bg-paper"
          >
            <SheetHeader>
              <SheetTitle className="font-serif text-lg text-ink">
                {country ? country.name : TEXTS.carta.title}
              </SheetTitle>
            </SheetHeader>
            <div className="mt-4">{panel}</div>
          </SheetContent>
        </Sheet>
      </div>

      {carta.error ? (
        <div className="mt-6 flex flex-wrap items-center gap-3 border border-rust/50 bg-paper-deep px-4 py-3">
          <p className="text-xs text-rust">
            {carta.loading ? TEXTS.states.loading : TEXTS.states.errorBody}
          </p>
          <button
            type="button"
            onClick={carta.reload}
            className="min-h-[44px] px-2 text-xs uppercase tracking-[0.12em] text-brass"
          >
            {TEXTS.states.retry}
          </button>
        </div>
      ) : null}

      <p className="mt-8 text-xs text-ink-soft">
        <Link to={ROUTES.documentation} className="text-brass">
          {TEXTS.nav.documentation}
        </Link>
      </p>
    </div>
  )
}
