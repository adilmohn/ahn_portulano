/* PORTULANO — MarcaLacuna (Instrução §6.1). Objeto de primeira classe: a marca
   vazia com contorno tracejado e a etiqueta "sem dado". Nunca oculta, nunca
   preenchida por interpolação, nunca renderizada como zero ou travessão solto. */
import type { JSX } from 'react'
import { TEXTS } from '@/lib/portulano/constants'
import { cn } from '@/lib/utils'

interface MarcaLacunaProps {
  /** Rótulo da etiqueta. Default: "sem dado". */
  label?: string
  /** Tamanho da marca. */
  size?: 'sm' | 'md'
  /** Mostra a etiqueta ao lado da marca. */
  withLabel?: boolean
  /** Motivo declarado, impresso como texto auxiliar. */
  reason?: string
  className?: string
}

export default function MarcaLacuna({
  label = TEXTS.status.missing,
  size = 'md',
  withLabel = true,
  reason,
  className,
}: MarcaLacunaProps): JSX.Element {
  return (
    <span className={cn('inline-flex items-center gap-2', className)}>
      <span
        aria-hidden
        className={cn(
          'portulano-hatch inline-block shrink-0 border border-dashed border-slate',
          size === 'sm' ? 'h-3 w-3' : 'h-4 w-4',
        )}
      />
      {withLabel ? (
        <span
          className={cn(
            'uppercase tracking-[0.12em] text-slate',
            size === 'sm' ? 'text-[9px]' : 'text-[10px]',
          )}
        >
          {label}
        </span>
      ) : (
        <span className="sr-only">{label}</span>
      )}
      {reason ? <span className="text-[10px] text-ink-soft">· {reason}</span> : null}
    </span>
  )
}
