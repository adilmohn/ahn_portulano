/* PORTULANO — ÍNDICE DE RÓTULOS. O catálogo das fichas: cada veículo com praça,
   instituição, classe, CTP 5 anos e ILP na faixa publicada. Existe porque a
   ficha só tem sentido quando se pode escolher qual abrir; o item 1.11 da
   Instrução preserva "Rótulo" como ativo de marca. */
import { Link } from 'react-router-dom'
import EscalaAtrito from '@/components/portulano/EscalaAtrito'
import MarcaLacuna from '@/components/portulano/MarcaLacuna'
import { ROUTES, TEXTS, labelPath } from '@/lib/portulano/constants'
import { BAND_LOW, BAND_MID, frictionIndex } from '@/lib/portulano/friction'
import { VEHICLE_CLASS_LABEL, formatIndex, formatPercent } from '@/lib/portulano/format'
import { usePortulanoData } from '@/lib/portulano/usePortulanoData'

const bandOf = (index: number): string =>
  index >= BAND_LOW
    ? TEXTS.status.favorable
    : index >= BAND_MID
      ? TEXTS.status.attention
      : TEXTS.status.unfavorable

export default function LabelIndexPage() {
  const base = usePortulanoData()

  /* Ordena do maior ILP para o menor; sem dado vai para o fim, declarado. */
  const rows = [...base.vehicles]
    .map((vehicle) => ({ vehicle, result: frictionIndex(vehicle) }))
    .sort((a, b) => (b.result.index ?? -1) - (a.result.index ?? -1))

  return (
    <div className="mx-auto w-full max-w-4xl px-4 py-8">
      <header>
        <p className="text-[10px] uppercase tracking-[0.24em] text-brass">{TEXTS.label.title}</p>
        <h1 className="mt-1 font-serif text-3xl leading-tight text-ink md:text-4xl">
          {TEXTS.label.indexTitle}
        </h1>
        <p className="mt-2 max-w-2xl text-sm leading-relaxed text-ink-soft">
          {TEXTS.label.indexBody}
        </p>
        <p className="mt-3 text-[10px] uppercase tracking-[0.1em] text-ink-soft">
          {TEXTS.ilp.bands}
        </p>
      </header>

      {base.loading && rows.length === 0 ? (
        <ul className="mt-6 divide-y divide-line border-y border-line" aria-busy="true">
          {[0, 1, 2, 3, 4].map((item) => (
            <li key={item} className="py-4">
              <span className="block h-4 w-48 animate-pulse bg-line" />
              <span className="mt-2 block h-3 w-32 animate-pulse bg-line" />
            </li>
          ))}
        </ul>
      ) : rows.length === 0 ? (
        <p className="mt-6 border border-line bg-paper-deep px-4 py-6 text-sm text-ink-soft">
          {TEXTS.states.emptyBody}
        </p>
      ) : (
        <ol className="mt-6 divide-y divide-line border-y border-line">
          {rows.map(({ vehicle, result }) => {
            const ctp = result.breakdown?.totalCostOfOwnership ?? null
            const hasData = result.index !== null
            return (
              <li key={vehicle.id}>
                <Link
                  to={labelPath(vehicle.id)}
                  className="group grid grid-cols-[minmax(0,1fr)_auto] items-center gap-x-4 gap-y-1 py-3 transition-colors hover:bg-paper-deep focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-brass md:grid-cols-[minmax(0,1fr)_9rem_6rem]"
                >
                  <div className="min-w-0 pl-1">
                    <p className="truncate font-serif text-base text-ink">{vehicle.name}</p>
                    <p className="mt-0.5 truncate text-xs text-ink-soft">
                      {vehicle.institutionName} · {vehicle.cityName}, {vehicle.countryName}
                    </p>
                    <p className="mt-0.5 text-[10px] uppercase tracking-[0.1em] text-ink-soft">
                      {VEHICLE_CLASS_LABEL[vehicle.vehicleClass] ?? vehicle.vehicleClass}
                    </p>
                  </div>

                  <div className="hidden md:block">
                    <EscalaAtrito value={result.index} label={TEXTS.ilp.short} size="sm" />
                  </div>

                  <div className="text-right">
                    {hasData && ctp !== null ? (
                      <>
                        <p className="tabular text-base text-ink">{formatPercent(ctp)}</p>
                        <p className="text-[9px] uppercase tracking-[0.1em] text-ink-soft">
                          {TEXTS.label.lineTotal}
                        </p>
                      </>
                    ) : (
                      <MarcaLacuna size="sm" />
                    )}
                  </div>
                </Link>
              </li>
            )
          })}
        </ol>
      )}

      <p className="mt-4 text-[10px] uppercase tracking-[0.1em] text-ink-soft">
        {TEXTS.label.indexNote(rows.filter((row) => row.result.index === null).length)}
      </p>

      <p className="mt-6 text-xs leading-relaxed text-ink-soft">{TEXTS.footer.fictional}</p>

      <div className="mt-6">
        <Link to={ROUTES.map} className="inline-flex min-h-[44px] items-center text-sm text-brass">
          {TEXTS.nav.map} →
        </Link>
      </div>
    </div>
  )
}
