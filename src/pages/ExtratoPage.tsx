/* PORTULANO — módulo Extrato: reconciliação, efeitos do período, resumo da Lina com rastreabilidade
   e assistente. Dados fictícios; a demonstração é pública (sem conta). */
import { useState } from 'react'
import { Link } from 'react-router-dom'
import { Button } from '@/components/ui/button'
import { TEXTS, ROUTES } from '@/lib/portulano/constants'
import {
  LINA_STATEMENT,
  effectsOf,
  formatLineDate,
  formatMoney,
  lineNumber,
  narrativeOf,
  reconcile,
} from '@/lib/portulano/extrato'
import ExtratoAssistente from '@/components/portulano/ExtratoAssistente'

const rec = reconcile(LINA_STATEMENT)
const breakdown = effectsOf(LINA_STATEMENT, rec)
const narrative = narrativeOf(LINA_STATEMENT, rec, breakdown)

const RECON_ROWS: Array<{ label: string; value: number }> = [
  { label: TEXTS.extrato.reconRows.abertura, value: rec.opening },
  { label: TEXTS.extrato.reconRows.aportes, value: rec.aportes },
  { label: TEXTS.extrato.reconRows.resgates, value: rec.resgates },
  { label: TEXTS.extrato.reconRows.rendimentos, value: rec.rendimentos },
  { label: TEXTS.extrato.reconRows.mercado, value: rec.mercado },
  { label: TEXTS.extrato.reconRows.custos, value: rec.custos },
  { label: TEXTS.extrato.reconRows.impostos, value: rec.impostos },
]

export default function ExtratoPage() {
  const [highlight, setHighlight] = useState<string[]>([])

  // Destaca as linhas citadas e leva o foco visual até a primeira delas.
  const focusLines = (ids: string[]) => {
    setHighlight(ids)
    const first = ids[0]
    if (first) {
      document
        .getElementById(`linha-${first}`)
        ?.scrollIntoView({ block: 'nearest', behavior: 'auto' })
    }
  }

  const isHighlighted = (id: string) => highlight.includes(id)

  return (
    <div className="mx-auto w-full max-w-[1200px] px-4 py-12 md:py-16">
      <header className="max-w-3xl">
        <h1 className="font-serif text-3xl text-ink md:text-4xl">{TEXTS.extrato.title}</h1>
        <p className="mt-3 text-base leading-relaxed text-ink-soft">{TEXTS.extrato.intro}</p>
        <p className="mt-3 text-sm leading-relaxed text-ink-soft">{TEXTS.extrato.persona}</p>
        <p className="mt-3 text-xs leading-relaxed text-ink-soft">{TEXTS.extrato.demoNotice}</p>
        <p className="mt-2 text-xs text-ink-soft">
          {LINA_STATEMENT.title} · {LINA_STATEMENT.period} · {LINA_STATEMENT.owner}
        </p>
      </header>

      {/* Reconciliação: abertura, cada categoria e o fechamento calculado contra o informado */}
      <section aria-labelledby="extrato-recon-titulo" className="mt-10">
        <h2 id="extrato-recon-titulo" className="font-serif text-2xl text-ink">
          {TEXTS.extrato.reconTitle}
        </h2>
        <p className="mt-2 max-w-3xl text-sm leading-relaxed text-ink-soft">
          {TEXTS.extrato.reconBody}
        </p>
        <div className="mt-4 max-w-2xl overflow-x-auto">
          <table className="w-full border-collapse text-sm">
            <caption className="sr-only">{TEXTS.extrato.reconTitle}</caption>
            <tbody>
              {RECON_ROWS.map((row) => (
                <tr key={row.label} className="border-b border-line">
                  <th scope="row" className="py-2 pr-4 text-left font-normal text-ink">
                    {row.label}
                  </th>
                  <td className="py-2 text-right tabular-nums text-ink">
                    {formatMoney(row.value)}
                  </td>
                </tr>
              ))}
              <tr className="border-b border-line font-semibold">
                <th scope="row" className="py-2 pr-4 text-left text-ink">
                  {TEXTS.extrato.reconRows.calculado}
                </th>
                <td className="py-2 text-right tabular-nums text-ink">
                  {formatMoney(rec.calculated)}
                </td>
              </tr>
              <tr className="border-b border-line">
                <th scope="row" className="py-2 pr-4 text-left font-normal text-ink">
                  {TEXTS.extrato.reconRows.informado}
                </th>
                <td className="py-2 text-right tabular-nums text-ink">
                  {formatMoney(rec.informed)}
                </td>
              </tr>
              <tr>
                <th scope="row" className="py-2 pr-4 text-left font-normal text-ink">
                  {TEXTS.extrato.reconRows.diferenca}
                </th>
                <td className="py-2 text-right tabular-nums text-ink">
                  {formatMoney(rec.difference)}
                </td>
              </tr>
            </tbody>
          </table>
        </div>
        <p className="mt-3 text-sm font-semibold text-ink" role="status">
          {rec.fits ? TEXTS.extrato.reconOk : TEXTS.extrato.reconFail}
        </p>
      </section>

      {/* Decomposição de efeitos: cada efeito com valor, linhas e explicação */}
      <section aria-labelledby="extrato-efeitos-titulo" className="mt-12">
        <h2 id="extrato-efeitos-titulo" className="font-serif text-2xl text-ink">
          {TEXTS.extrato.effectsTitle}
        </h2>
        <p className="mt-2 max-w-3xl text-sm leading-relaxed text-ink-soft">
          {TEXTS.extrato.effectsBody}
        </p>
        <ul className="mt-4 grid gap-3 md:grid-cols-2">
          {breakdown.effects.map((effect) => (
            <li key={effect.key} className="border border-line bg-paper-deep p-4">
              <div className="flex items-baseline justify-between gap-4">
                <h3 className="font-serif text-lg text-ink">
                  {TEXTS.extrato.effects[effect.key].label}
                </h3>
                <span className="tabular-nums text-ink">{formatMoney(effect.value)}</span>
              </div>
              <p className="mt-2 text-sm leading-relaxed text-ink-soft">
                {TEXTS.extrato.effects[effect.key].explain}
              </p>
              {effect.lineIds.length > 0 && (
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  className="mt-2 px-0"
                  aria-pressed={effect.lineIds.every(isHighlighted)}
                  onClick={() => focusLines(effect.lineIds)}
                >
                  {TEXTS.extrato.narrativeRefs}:{' '}
                  {effect.lineIds.map((id) => lineNumber(LINA_STATEMENT, id)).join(', ')}
                </Button>
              )}
            </li>
          ))}
        </ul>
        <dl className="mt-4 grid max-w-2xl grid-cols-[1fr_auto] gap-x-4 text-sm">
          <dt className="text-ink">{TEXTS.extrato.effectsTotal}</dt>
          <dd className="tabular-nums text-ink">{formatMoney(breakdown.variation)}</dd>
          <dt className="text-ink-soft">{TEXTS.extrato.effectsUnexplained}</dt>
          <dd className="tabular-nums text-ink-soft">{formatMoney(breakdown.unexplained)}</dd>
        </dl>
      </section>

      {/* Resumo em três frases: cada frase aponta as linhas que a sustentam */}
      <section aria-labelledby="extrato-narrativa-titulo" className="mt-12">
        <h2 id="extrato-narrativa-titulo" className="font-serif text-2xl text-ink">
          {TEXTS.extrato.narrativeTitle}
        </h2>
        <p className="mt-2 max-w-3xl text-sm leading-relaxed text-ink-soft">
          {TEXTS.extrato.narrativeBody}
        </p>
        <ol className="mt-4 flex max-w-3xl flex-col gap-3">
          {narrative.map((sentence) => {
            const active = sentence.refs.length > 0 && sentence.refs.every(isHighlighted)
            return (
              <li key={sentence.text}>
                <button
                  type="button"
                  aria-pressed={active}
                  onClick={() => focusLines(sentence.refs)}
                  className={`w-full border-l-2 p-3 text-left text-sm leading-relaxed text-ink transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-brass ${
                    active ? 'border-brass bg-paper-deep' : 'border-line hover:bg-paper-deep'
                  }`}
                >
                  {sentence.text}
                  <span className="mt-1 block text-xs text-ink-soft">
                    {TEXTS.extrato.narrativeRefs}:{' '}
                    {sentence.refs.map((id) => lineNumber(LINA_STATEMENT, id)).join(', ')}
                  </span>
                </button>
              </li>
            )
          })}
        </ol>
        {highlight.length > 0 && (
          <Button
            type="button"
            variant="outline"
            size="sm"
            className="mt-3"
            onClick={() => setHighlight([])}
          >
            {TEXTS.extrato.clearHighlight}
          </Button>
        )}
      </section>

      {/* Lançamentos do período: a fonte de todas as frases e efeitos */}
      <section aria-labelledby="extrato-linhas-titulo" className="mt-12">
        <h2 id="extrato-linhas-titulo" className="font-serif text-2xl text-ink">
          {TEXTS.extrato.lineTitle}
        </h2>
        <p className="mt-2 max-w-3xl text-sm leading-relaxed text-ink-soft">
          {TEXTS.extrato.lineCaption}
        </p>
        <div className="mt-4 overflow-x-auto">
          <table className="w-full min-w-[640px] border-collapse text-sm">
            <caption className="sr-only">{TEXTS.extrato.linesLabel}</caption>
            <thead>
              <tr className="border-b border-line text-left text-ink-soft">
                <th scope="col" className="py-2 pr-3 font-normal">
                  {TEXTS.extrato.colLine}
                </th>
                <th scope="col" className="py-2 pr-3 font-normal">
                  {TEXTS.extrato.colDate}
                </th>
                <th scope="col" className="py-2 pr-3 font-normal">
                  {TEXTS.extrato.colDescription}
                </th>
                <th scope="col" className="py-2 pr-3 font-normal">
                  {TEXTS.extrato.colType}
                </th>
                <th scope="col" className="py-2 pr-3 font-normal">
                  {TEXTS.extrato.colSource}
                </th>
                <th scope="col" className="py-2 text-right font-normal">
                  {TEXTS.extrato.colValue}
                </th>
              </tr>
            </thead>
            <tbody>
              {LINA_STATEMENT.lines.map((line) => (
                <tr
                  key={line.id}
                  id={`linha-${line.id}`}
                  data-highlighted={isHighlighted(line.id) ? 'true' : undefined}
                  className={`border-b border-line text-ink ${
                    isHighlighted(line.id) ? 'bg-paper-deep font-semibold' : ''
                  }`}
                >
                  <td className="py-2 pr-3">
                    {lineNumber(LINA_STATEMENT, line.id)}
                    {isHighlighted(line.id) && (
                      <span className="sr-only"> ({TEXTS.extrato.highlighted})</span>
                    )}
                  </td>
                  <td className="py-2 pr-3 whitespace-nowrap">{formatLineDate(line.date)}</td>
                  <td className="py-2 pr-3">{line.description}</td>
                  <td className="py-2 pr-3">{TEXTS.extrato.categories[line.category]}</td>
                  <td className="py-2 pr-3 text-ink-soft">{line.source}</td>
                  <td className="py-2 text-right tabular-nums">{formatMoney(line.value)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <ExtratoAssistente />

      <p className="mt-12 border-t border-line pt-4 text-xs text-ink-soft">
        <Link to={ROUTES.documentation} className="underline underline-offset-4">
          {TEXTS.nav.documentation}
        </Link>
        {' · '}
        <Link to={ROUTES.extratoDesk} className="underline underline-offset-4">
          {TEXTS.extrato.desk.link}
        </Link>
      </p>
    </div>
  )
}
