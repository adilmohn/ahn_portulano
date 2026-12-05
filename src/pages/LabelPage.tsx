/* PORTULANO — RÓTULO. Six fixed fields, two reading levels, the calculation memory
   open and a permanent notice. One vehicle per page, read by identifier. */

import { useMemo, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { Button } from '@/components/ui/button'
import BlocoEfeitoFiscal from '@/components/portulano/BlocoEfeitoFiscal'
import CorteCusto from '@/components/portulano/CorteCusto'
import EscalaAtrito from '@/components/portulano/EscalaAtrito'
import EvolucaoCusto from '@/components/portulano/EvolucaoCusto'
import { ROUTES, TEXTS, advisorPath } from '@/lib/portulano/constants'
import { breakdownOf, frictionIndex, missingCostFields } from '@/lib/portulano/friction'
import { costEvolution } from '@/lib/portulano/evolution'
import {
  INSTITUTION_TYPE_LABEL,
  VEHICLE_CLASS_LABEL,
  formatIndex,
  formatDate,
  formatPercent,
} from '@/lib/portulano/format'
import { usePortulanoData } from '@/lib/portulano/usePortulanoData'
import type { IndexReading } from '@/lib/portulano/types'
import { cn } from '@/lib/utils'

const REFERENCE_JURISDICTION = 'Irlanda'
const REFERENCE_WITHHOLDING = 15
const FIVE_YEARS = 5
const ANNUAL_YIELD = 4

const STATE_TEXT: Record<IndexReading, string> = {
  favorable: 'text-teal',
  attention: 'text-amber',
  unfavorable: 'text-rust',
  missing: 'text-slate',
}

type FieldKey = 'lastro' | 'custodiante' | 'jurisdicao' | 'resgate' | 'sucessao' | 'custoEfetivo'

interface LabelField {
  key: FieldKey
  name: string
  value: string
  status: 'present' | 'absent' | 'high' | 'mid' | 'low'
  levelOne: string
}

const EVIDENCE_TEXT = {
  present: TEXTS.evidence.present,
  absent: TEXTS.evidence.absent,
  high: TEXTS.status.unfavorable,
  mid: TEXTS.status.attention,
  low: TEXTS.status.favorable,
} as const

const EVIDENCE_TONE: Record<string, string> = {
  present: 'text-ink-soft',
  absent: 'text-slate',
  high: 'text-rust',
  mid: 'text-amber',
  low: 'text-teal',
}

export default function LabelPage() {
  const { vehicleId } = useParams<{ vehicleId: string }>()
  const base = usePortulanoData()
  const [level, setLevel] = useState<'one' | 'two'>('one')

  const vehicle = useMemo(
    () => (vehicleId ? base.vehicles.find((item) => item.id === vehicleId) : undefined),
    [base.vehicles, vehicleId],
  )

  if (!vehicle) {
    if (base.loading) {
      return (
        <section className="mx-auto w-full max-w-3xl px-4 py-16" aria-busy="true">
          <span className="block h-4 w-40 animate-pulse bg-line" />
          <span className="mt-4 block h-8 w-72 animate-pulse bg-line" />
          <span className="mt-8 block h-24 w-full animate-pulse bg-line" />
        </section>
      )
    }

    return (
      <section className="mx-auto w-full max-w-3xl px-4 py-16">
        <h1 className="font-serif text-2xl text-ink">{TEXTS.label.notFoundTitle}</h1>
        <p className="mt-2 text-sm text-ink-soft">{TEXTS.label.notFoundBody}</p>
        <Link
          to={ROUTES.map}
          className="mt-6 inline-flex min-h-[44px] items-center text-sm text-brass"
        >
          {TEXTS.nav.map}
        </Link>
      </section>
    )
  }

  const result = frictionIndex(vehicle)
  const breakdown = breakdownOf(vehicle.costs as Required<typeof vehicle.costs>)
  const missing = missingCostFields(vehicle.costs)
  const hasEvidence = Boolean(vehicle.source && vehicle.version && vehicle.date)
  const evidenceStatus: 'present' | 'absent' = hasEvidence ? 'present' : 'absent'
  const withholding = vehicle.costs.withholding
  const difference = withholding === null ? null : withholding - REFERENCE_WITHHOLDING
  const capitalEffect = difference === null ? null : (FIVE_YEARS * difference * ANNUAL_YIELD) / 100

  const fields: LabelField[] = [
    {
      key: 'lastro',
      name: TEXTS.label.fields.lastro,
      value: VEHICLE_CLASS_LABEL[vehicle.vehicleClass] ?? vehicle.vehicleClass,
      status: evidenceStatus,
      levelOne: `Este ativo é da classe ${VEHICLE_CLASS_LABEL[vehicle.vehicleClass] ?? vehicle.vehicleClass}, descrita na ficha técnica da instituição.`,
    },
    {
      key: 'custodiante',
      name: TEXTS.label.fields.custodiante,
      value: vehicle.institutionName,
      status: evidenceStatus,
      levelOne: `Quem guarda os ativos é ${vehicle.institutionName}, em ${vehicle.cityName}.`,
    },
    {
      key: 'jurisdicao',
      name: TEXTS.label.fields.jurisdicao,
      value: `${vehicle.countryName} · ${vehicle.cityName}`,
      status: evidenceStatus,
      levelOne: `A jurisdição do ativo é ${vehicle.countryName}, na praça de ${vehicle.cityName}.`,
    },
    {
      key: 'resgate',
      name: TEXTS.label.fields.resgate,
      value:
        vehicle.costs.exitPenalty === null
          ? TEXTS.status.missing
          : formatPercent(vehicle.costs.exitPenalty),
      status: vehicle.costs.exitPenalty === null ? 'absent' : 'mid',
      levelOne:
        vehicle.costs.exitPenalty === null
          ? TEXTS.label.noEvidence
          : `Sair antes do prazo custa ${formatPercent(vehicle.costs.exitPenalty)} do capital.`,
    },
    {
      key: 'sucessao',
      name: TEXTS.label.fields.sucessao,
      value: INSTITUTION_TYPE_LABEL[vehicle.institutionType] ?? vehicle.institutionType,
      status: evidenceStatus,
      levelOne: `O caminho documental de inventário passa pela instituição ${INSTITUTION_TYPE_LABEL[vehicle.institutionType] ?? vehicle.institutionType} e pelo reconhecimento no exterior.`,
    },
    {
      key: 'custoEfetivo',
      name: TEXTS.ilp.short,
      value: result.index === null ? TEXTS.status.missing : formatIndex(result.index),
      status:
        result.reading === 'missing'
          ? 'absent'
          : result.reading === 'favorable'
            ? 'low'
            : result.reading === 'attention'
              ? 'mid'
              : 'high',
      levelOne:
        result.index === null
          ? TEXTS.label.missingBlock
          : `${TEXTS.ilp.name} ${formatIndex(result.index)}${TEXTS.ilp.scale}: ${TEXTS.status[result.reading]}.`,
    },
  ]

  return (
    <div className="mx-auto w-full max-w-4xl px-4 py-8">
      <header className="border border-b-0 border-line bg-paper-deep px-5 py-4">
        <p className="text-[10px] uppercase tracking-[0.24em] text-ink-soft">{TEXTS.label.title}</p>
        <h1 className="mt-1 max-w-[24ch] font-serif text-2xl leading-tight text-ink md:text-3xl">
          {vehicle.vehicleName}
        </h1>
        <p className="mt-1 text-xs text-ink-soft">
          {vehicle.institutionName} · {vehicle.cityName}, {vehicle.countryName}
        </p>
      </header>

      {/* status band: the ILP on its published scale, never three colour buckets */}
      <div className="border border-line bg-paper px-5 py-3">
        <div className="flex flex-wrap items-start gap-4">
          <div className="min-w-[220px] flex-1">
            <EscalaAtrito value={result.index} label={TEXTS.ilp.name} measuredAt={vehicle.date} />
          </div>
          <span className="max-w-[24ch] text-[10px] leading-snug text-ink-soft">
            {TEXTS.label.notice}
          </span>
        </div>
      </div>

      <div className="mt-4 flex items-center gap-2">
        <span className="text-[11px] uppercase tracking-[0.12em] text-ink-soft">
          {TEXTS.label.levelControlLabel}
        </span>
        <div
          role="group"
          aria-label={TEXTS.label.levelControlLabel}
          className="flex border border-line"
        >
          <Button
            type="button"
            variant={level === 'one' ? 'default' : 'ghost'}
            className="min-h-[44px] rounded-none px-4 text-[10px] uppercase tracking-[0.14em]"
            aria-pressed={level === 'one'}
            onClick={() => setLevel('one')}
          >
            {TEXTS.label.levelOne}
          </Button>
          <Button
            type="button"
            variant={level === 'two' ? 'default' : 'ghost'}
            className="min-h-[44px] rounded-none px-4 text-xs uppercase tracking-[0.1em]"
            aria-pressed={level === 'two'}
            onClick={() => setLevel('two')}
          >
            {TEXTS.label.levelTwo}
          </Button>
        </div>
      </div>

      <div className="mt-4 grid gap-3 md:grid-cols-2">
        {fields.map((field) => (
          <article key={field.key} className="rounded-none border border-line bg-paper-deep p-4">
            <p className="text-[10px] uppercase tracking-[0.22em] text-ink-soft">{field.name}</p>
            <p className="mt-1 flex flex-wrap items-baseline gap-2">
              <span className="font-serif text-xl text-ink">{field.value}</span>
              {field.status === 'present' ? null : (
                <span
                  className={cn(
                    'text-[10px] uppercase tracking-[0.14em]',
                    EVIDENCE_TONE[field.status],
                  )}
                >
                  {EVIDENCE_TEXT[field.status]}
                </span>
              )}
            </p>
            <p
              className={cn(
                'mt-2 text-sm leading-relaxed text-ink-soft',
                level === 'one' && 'line-clamp-2',
              )}
            >
              {level === 'one' ? field.levelOne : null}
              {level === 'two' ? (
                <>
                  <span className="block">
                    {TEXTS.label.clause}: {field.levelOne}
                  </span>
                  <span className="mt-1 block">
                    {TEXTS.label.source}: {vehicle.source || TEXTS.label.noEvidence} ·{' '}
                    {TEXTS.label.version} {vehicle.version} · {TEXTS.label.date}{' '}
                    {formatDate(vehicle.date)}
                  </span>
                </>
              ) : null}
            </p>
          </article>
        ))}
      </div>

      {/* O objeto-assinatura: corte longitudinal do custo, com o ILP no topo */}
      <div className="mt-6">
        <CorteCusto
          strata={[
            { key: 'iof', label: TEXTS.label.lineIof, value: breakdown.iof },
            { key: 'entry', label: TEXTS.label.lineEntry, value: breakdown.entrySpread },
            { key: 'annual', label: TEXTS.label.lineAnnual, value: breakdown.annualCosts },
            { key: 'exit', label: TEXTS.label.lineExit, value: breakdown.exitPenalty },
            {
              key: 'withholding',
              label: TEXTS.label.lineWithholding,
              value: breakdown.withholdingEffect,
            },
          ]}
          ctp={result.index === null ? null : breakdown.totalCostOfOwnership}
          ilp={result.index}
          costPenalty={result.index === null ? null : breakdown.costPenalty}
          costCap={60}
          complexityPenalty={result.index === null ? null : breakdown.complexityPenalty}
          complexityCap={25}
          measuredAt={vehicle.date}
        />
      </div>

      {/* Evolução do custo: o mesmo CTP da memória de cálculo, visto ano a ano */}
      <div className="mt-6">
        <EvolucaoCusto evolution={costEvolution(vehicle.costs)} vehicleName={vehicle.vehicleName} />
      </div>

      {result.index === null ? (
        <p className="mt-2 border border-dashed border-slate px-4 py-3 text-xs text-ink-soft">
          {TEXTS.label.missingBlock} {TEXTS.label.missingFields}: {missing.join(', ')}
        </p>
      ) : null}

      <div className="mt-6">
        <BlocoEfeitoFiscal
          referenceName={REFERENCE_JURISDICTION}
          referenceRate={REFERENCE_WITHHOLDING}
          practiceRate={withholding}
          years={FIVE_YEARS}
        />
      </div>

      <div className="mt-6 flex flex-wrap items-center gap-3">
        <Button asChild className="min-h-[44px]">
          <Link to={advisorPath(vehicle.id)}>{TEXTS.label.askAdvisor}</Link>
        </Button>
        <Link to={ROUTES.map} className="inline-flex min-h-[44px] items-center text-sm text-brass">
          {TEXTS.nav.map}
        </Link>
      </div>
    </div>
  )
}
