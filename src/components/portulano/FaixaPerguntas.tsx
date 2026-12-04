/* PORTULANO — faixa rolante de perguntas e respostas da home (ticker). Pausável pelo botão. */
import { useRef, useState } from 'react'
import { Pause, Play } from 'lucide-react'
import { TEXTS } from '@/lib/portulano/constants'
import { prefersReducedMotion, useFrameLoop } from '@/lib/portulano/useFrameLoop'

const PIXELS_PER_SECOND = 40

function QaList({ duplicate = false }: { duplicate?: boolean }) {
  return (
    <ul className="flex gap-10" aria-hidden={duplicate || undefined}>
      {TEXTS.home.qa.map((item) => (
        <li key={item.q} className="text-sm">
          <span className="font-semibold text-ink">{item.q}</span>{' '}
          <span className="text-ink-soft">{item.a}</span>
        </li>
      ))}
    </ul>
  )
}

export default function FaixaPerguntas() {
  const [paused, setPaused] = useState<boolean>(prefersReducedMotion)
  const offset = useRef(0)
  const track = useRef<HTMLDivElement>(null)

  useFrameLoop(paused, (seconds) => {
    const element = track.current
    if (!element) return
    // A lista está duplicada: ao chegar na metade, o laço recomeça sem salto visível.
    const loop = element.scrollWidth / 2
    offset.current = loop > 0 ? (offset.current + PIXELS_PER_SECOND * seconds) % loop : 0
    element.style.transform = `translate3d(${-offset.current}px,0,0)`
  })

  return (
    <section
      aria-labelledby="faixa-perguntas-titulo"
      className="overflow-hidden border-b border-line bg-paper-deep/60"
    >
      <div className="mx-auto flex w-full max-w-[1200px] items-center gap-4 px-4 py-2">
        <h2
          id="faixa-perguntas-titulo"
          className="shrink-0 font-serif text-xs uppercase tracking-[0.18em] text-ink"
        >
          {TEXTS.home.qaTitle}
        </h2>
        <div className="min-w-0 flex-1 overflow-hidden">
          <div ref={track} className="flex w-max whitespace-nowrap will-change-transform">
            <QaList />
            <QaList duplicate />
          </div>
        </div>
        <button
          type="button"
          onClick={() => setPaused((value) => !value)}
          aria-label={paused ? TEXTS.home.qaPlay : TEXTS.home.qaPause}
          className="flex h-11 w-11 shrink-0 items-center justify-center text-ink-soft hover:text-brass focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brass"
        >
          {paused ? (
            <Play aria-hidden className="h-4 w-4" />
          ) : (
            <Pause aria-hidden className="h-4 w-4" />
          )}
        </button>
      </div>
    </section>
  )
}
