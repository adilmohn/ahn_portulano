/* PORTULANO mark — rhumb lines (linhas de romaria) crossed by a graduated scale,
   in thin strokes, per the brand document §6.2. Inline SVG, works in 16 px and monochrome. */
import type { JSX } from 'react'

type PortulanoMarkProps = {
  /** Size in pixels. */
  size?: number
  /** Surface the mark sits on. */
  variant?: 'light' | 'dark'
  /** When the mark sits next to the wordmark it is decorative. */
  decorative?: boolean
  className?: string
}

export default function PortulanoMark({
  size = 28,
  variant = 'light',
  decorative = true,
  className,
}: PortulanoMarkProps): JSX.Element {
  const stroke = variant === 'dark' ? 'hsl(var(--paper))' : 'hsl(var(--ink))'

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 48 48"
      fill="none"
      className={className}
      role={decorative ? undefined : 'img'}
      aria-hidden={decorative ? true : undefined}
      aria-label={decorative ? undefined : 'PORTULANO'}
      focusable="false"
    >
      {/* duas linhas de rumo cruzadas (eixo de leitura) */}
      <g stroke={stroke} strokeWidth={1.4} strokeLinecap="round" fill="none">
        <path d="M4 44C14 34 34 14 44 4" />
        <path d="M4 4C14 14 34 34 44 44" />
        {/* rosa dos ventos reduzida a traços finos */}
        <circle cx="24" cy="24" r="13" strokeWidth={1} />
        <path d="M24 11v26M11 24h26" strokeWidth={1} />
        <path d="M24 17l2.4 4.8L24 31l-2.4-9.2L24 17Z" strokeWidth={1} />
      </g>
      {/* escala graduada, na cor de sinal */}
      <path
        d="M24 5v6M24 37v6"
        stroke="hsl(var(--brass))"
        strokeWidth={1.8}
        strokeLinecap="round"
      />
    </svg>
  )
}
