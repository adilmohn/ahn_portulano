/* PORTULANO — filtro de tempo do extrato: Mês, 12 meses e Período (mês inicial e final). */
import { Button } from '@/components/ui/button'
import { Label } from '@/components/ui/label'
import { TEXTS } from '@/lib/portulano/constants'
import { MONTHS } from '@/lib/portulano/extratoData'
import type { ModoTempo } from '@/lib/portulano/extratoRange'

const MODOS: ModoTempo[] = ['mes', 'doze', 'periodo']

const SELECT_CLASS =
  'mt-1 w-full border border-line bg-paper-deep px-3 py-2 text-sm text-ink focus-visible:outline focus-visible:outline-2 focus-visible:outline-brass'

interface ModoProps {
  modo: ModoTempo
  onModo: (next: ModoTempo) => void
}

/** Três modos de visão do tempo, cada um com botão de estado (aria-pressed). */
export function ExtratoModoTempo({ modo, onModo }: ModoProps) {
  return (
    <div className="mb-2">
      <p id="filtro-tempo-rotulo" className="text-sm font-medium text-ink">
        {TEXTS.extrato.timeFilter}
      </p>
      <div role="group" aria-labelledby="filtro-tempo-rotulo" className="mt-1 flex flex-wrap gap-2">
        {MODOS.map((item) => (
          <Button
            key={item}
            type="button"
            size="sm"
            variant={modo === item ? 'default' : 'outline'}
            aria-pressed={modo === item}
            onClick={() => onModo(item)}
          >
            {TEXTS.extrato.timeModes[item]}
          </Button>
        ))}
      </div>
    </div>
  )
}

interface PeriodoProps {
  inicio: number
  fim: number
  onInicio: (index: number) => void
  onFim: (index: number) => void
}

/** Mês inicial e mês final dentro dos 12 meses; avisa quando inicial > final. */
export function ExtratoPeriodo({ inicio, fim, onInicio, onFim }: PeriodoProps) {
  const invalido = inicio > fim
  return (
    <div className="mt-3">
      <div className="grid gap-3 sm:grid-cols-2">
        <div>
          <Label htmlFor="periodo-inicio">{TEXTS.extrato.periodStart}</Label>
          <select
            id="periodo-inicio"
            value={inicio}
            aria-invalid={invalido}
            onChange={(event) => onInicio(Number(event.target.value))}
            className={SELECT_CLASS}
          >
            {MONTHS.map((month, index) => (
              <option key={month.iso} value={index}>
                {month.label}
              </option>
            ))}
          </select>
        </div>
        <div>
          <Label htmlFor="periodo-fim">{TEXTS.extrato.periodEnd}</Label>
          <select
            id="periodo-fim"
            value={fim}
            aria-invalid={invalido}
            onChange={(event) => onFim(Number(event.target.value))}
            className={SELECT_CLASS}
          >
            {MONTHS.map((month, index) => (
              <option key={month.iso} value={index}>
                {month.label}
              </option>
            ))}
          </select>
        </div>
      </div>
      {invalido ? (
        <p role="alert" className="mt-2 text-sm text-rust">
          {TEXTS.extrato.periodInvalid}
        </p>
      ) : (
        <p className="mt-2 text-xs text-ink-soft">{TEXTS.extrato.periodHint}</p>
      )}
    </div>
  )
}
