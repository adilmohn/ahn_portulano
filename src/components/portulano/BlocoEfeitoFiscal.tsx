/* PORTULANO — BlocoEfeitoFiscal (Instrução §1.4 e §6.1). Mede o efeito fiscal da
   retenção: a diferença de retenção contra a jurisdição de referência e o
   efeito estimado sobre o capital em cinco anos.
   Regra: não exibir sem a jurisdição de referência nomeada. */
import type { JSX } from 'react'
import { TEXTS } from '@/lib/portulano/constants'
import { formatPercent, formatPoints } from '@/lib/portulano/format'
import MarcaLacuna from './MarcaLacuna'
import { cn } from '@/lib/utils'

export interface EfeitoFiscalProps {
  /** Nome da jurisdição de referência. Sem ele, o bloco não é exibido. */
  referenceName: string
  /** Retenção da jurisdição de referência, em percentual. */
  referenceRate: number | null
  /** Retenção da praça do veículo, em percentual. */
  practiceRate: number | null
  /** Prazo do efeito, em anos. */
  years: number
  className?: string
}

export default function BlocoEfeitoFiscal({
  referenceName,
  referenceRate,
  practiceRate,
  years,
  className,
}: EfeitoFiscalProps): JSX.Element | null {
  /* Guardrail: sem jurisdição de referência nomeada, não há o que comparar. */
  if (!referenceName) return null

  const difference =
    referenceRate === null || practiceRate === null ? null : practiceRate - referenceRate
  /* Efeito no capital: a diferença de retenção aplicada ao rendimento anual
     premissa, acumulada no prazo — a mesma aritmética da memória de cálculo. */
  const capitalEffect = difference === null ? null : (years * difference * 4) / 100

  return (
    <section className={cn('border border-line bg-paper-deep p-5', className)}>
      <h2 className="font-serif text-lg text-ink">{TEXTS.label.effectiveTitle}</h2>
      <p className="mt-1 text-xs text-ink-soft">{TEXTS.label.effectiveBody}</p>

      <dl className="mt-4 grid gap-3 sm:grid-cols-3">
        <div>
          <dt className="text-[11px] uppercase tracking-[0.12em] text-ink-soft">
            {TEXTS.label.effectiveReference}
          </dt>
          <dd className="tabular text-lg text-ink">
            {referenceName} ·{' '}
            {referenceRate === null ? (
              <MarcaLacuna size="sm" withLabel={false} label={TEXTS.status.missing} />
            ) : (
              formatPercent(referenceRate)
            )}
          </dd>
        </div>

        <div>
          <dt className="text-[11px] uppercase tracking-[0.12em] text-ink-soft">
            {TEXTS.label.effectiveDifference}
          </dt>
          <dd className="tabular text-lg text-ink">
            {difference === null ? <MarcaLacuna size="sm" /> : formatPoints(difference)}
          </dd>
        </div>

        <div>
          <dt className="text-[11px] uppercase tracking-[0.12em] text-ink-soft">
            {TEXTS.label.effectiveCapital}
          </dt>
          <dd className="tabular text-lg text-ink">
            {capitalEffect === null ? (
              <MarcaLacuna size="sm" />
            ) : (
              `${capitalEffect > 0 ? '+' : ''}${formatPercent(capitalEffect)}`
            )}
          </dd>
        </div>
      </dl>

      <p className="mt-4 text-[10px] text-ink-soft">{TEXTS.label.notice}</p>
    </section>
  )
}
