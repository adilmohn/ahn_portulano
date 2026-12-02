/* ATLAS mark — an inline SVG built from three incomplete concentric arcs and one diagonal stroke. */
import type { JSX } from 'react'

type AtlasMarkProps = {
  /** Size in pixels. */
  size?: number
  /** Surface the mark sits on. */
  variant?: 'light' | 'dark'
  /** When the mark sits next to the wordmark it is decorative. */
  decorative?: boolean
  className?: string
}

export default function AtlasMark({
  size = 28,
  variant = 'light',
  decorative = true,
  className,
}: AtlasMarkProps): JSX.Element {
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
      aria-label={decorative ? undefined : 'ATLAS'}
      focusable="false"
    >
      <g stroke={stroke} strokeWidth={1.6} strokeLinecap="round" fill="none">
        <path d="M24 3.2a20.8 20.8 0 1 0 0 41.6a20.8 20.8 0 0 0 14.7-6.1" />
        <path d="M24 9.6a14.4 14.4 0 1 0 10.2 24.6" />
        <path d="M24 16a8 8 0 1 0 5.7 13.6" />
      </g>
      <path
        d="M17.6 34.4L24 13.6l6.4 20.8"
        stroke="hsl(var(--brass))"
        strokeWidth={1.8}
        strokeLinecap="round"
      />
    </svg>
  )
}
