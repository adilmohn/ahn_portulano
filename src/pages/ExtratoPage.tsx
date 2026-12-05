/* PORTULANO — módulo Extrato: seletores perfil × mês, resumo BRL/USD, conciliação,
   decomposição de efeitos, resumo da Lina rastreável e assistente. Dados fictícios;
   a demonstração é pública (sem conta). */
import { useState } from 'react'
import { Link } from 'react-router-dom'
import { Button } from '@/components/ui/button'
import { Label } from '@/components/ui/label'
import { TEXTS, ROUTES } from '@/lib/portulano/constants'
import {
  categoryLabel,
  effectsOf,
  formatLineDate,
  formatMoney,
  lineNumber,
  narrativeOf,
  reconcile,
} from '@/lib/portulano/extrato'
import type { ProfileId } from '@/lib/portulano/extrato'
import { MONTHS, PROFILES } from '@/lib/portulano/extratoData'
import { statementOf } from '@/lib/portulano/extratoBuilder'
import ExtratoAssistente from '@/components/portulano/ExtratoAssistente'
import ExtratoIntervalo from '@/components/portulano/ExtratoIntervalo'
import { ExtratoModoTempo, ExtratoPeriodo } from '@/components/portulano/ExtratoFiltroTempo'
import type { ModoTempo } from '@/lib/portulano/extratoRange'
import { downloadCotacoesCsv, downloadMovimentosCsv } from '@/lib/portulano/extratoCsv'

const formatFx = (value: number): string => value.toFixed(2).replace('.', ',')

const SEM_CALCULO = 'Não foi possível calcular'

const formatUsd = (value: number): string =>
  `US$ ${value.toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`

const formatSigned = (value: number): string => {
  const body = Math.abs(value).toLocaleString('pt-BR', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })
  if (value > 0) return `+R$ ${body}`
  if (value < 0) return `−R$ ${body}`
  return 'R$ 0,00'
}

const formatVariation = (value: number, base: number): string => {
  if (base === 0) return 'N/D'
  const pct = (value / base) * 100
  const body = Math.abs(pct).toFixed(1).replace('.', ',')
  if (pct > 0) return `+${body}%`
  if (pct < 0) return `−${body}%`
  return '0,0%'
}

export default function ExtratoPage() {
  const [profile, setProfile] = useState<ProfileId>('P1')
  const [monthIndex, setMonthIndex] = useState(0)
  const [highlight, setHighlight] = useState<string[]>([])
  // Filtro de tempo: Mês (visão atual), 12 meses (ano inteiro) ou Período (inicial a final).
  const [modo, setModo] = useState<ModoTempo>('mes')
  const [inicio, setInicio] = useState(0)
  const [fim, setFim] = useState(MONTHS.length - 1)
  const intervaloDe = modo === 'periodo' ? inicio : 0
  const intervaloAte = modo === 'periodo' ? fim : MONTHS.length - 1

  const statement = statementOf(profile, monthIndex)
  const rec = reconcile(statement)
  const breakdown = effectsOf(statement, rec)
  const narrative = narrativeOf(statement, rec, breakdown)

  const variation = rec.informed - rec.opening
  const openingUSD = statement.lines[0].value / statement.fxOpen
  const closingUSD = rec.informed / statement.fxClose
  const variationUSD = closingUSD - openingUSD
  // Lacuna declarada (ex.: câmbio do mês ausente): a tela mostra o aviso, nunca um número.
  const gapped = statement.gaps.length > 0
  const money = (value: number): string => (gapped ? SEM_CALCULO : formatMoney(value))

  // Destaca as linhas citadas e leva o foco visual até a primeira delas.
  const focusLines = (ids: string[]) => {
    const clean = ids.filter((id) => id !== '')
    setHighlight(clean)
    const first = clean[0]
    if (first) {
      window.setTimeout(() => {
        document
          .getElementById(`linha-${first}`)
          ?.scrollIntoView({ block: 'center', behavior: 'auto' })
      }, 0)
    }
  }

  const isHighlighted = (id: string) => highlight.includes(id)

  const recRows: Array<{ label: string; value: number }> = [
    { label: TEXTS.extrato.reconRows.abertura, value: rec.opening },
    { label: TEXTS.extrato.reconRows.aportes, value: rec.aportes },
    { label: TEXTS.extrato.reconRows.resgates, value: rec.resgates },
    { label: TEXTS.extrato.reconRows.mercado, value: rec.assetEffect },
    { label: TEXTS.extrato.effects.cambio.label, value: rec.changeEffect },
    { label: TEXTS.extrato.reconRows.custos, value: rec.taxas },
  ]

  return (
    <div className="mx-auto w-full max-w-[1200px] px-4 py-12 md:py-16">
      <header className="max-w-3xl">
        <h1 className="font-serif text-3xl text-ink md:text-4xl">{TEXTS.extrato.title}</h1>
        <p className="mt-3 text-base leading-relaxed text-ink-soft">{TEXTS.extrato.intro}</p>
        <p className="mt-3 text-sm leading-relaxed text-ink-soft">{TEXTS.extrato.persona}</p>
        <p className="mt-3 text-xs leading-relaxed text-ink-soft">{TEXTS.extrato.demoNotice}</p>
      </header>

      {/* Seletores de perfil e mês */}
      <section aria-labelledby="extrato-seletores-titulo" className="mt-8">
        <h2 id="extrato-seletores-titulo" className="sr-only">
          Seleção do extrato
        </h2>
        <div className="grid gap-4 md:grid-cols-2">
          <div>
            <Label htmlFor="seletor-perfil">{TEXTS.extrato.profileSelector}</Label>
            <select
              id="seletor-perfil"
              value={profile}
              onChange={(event) => {
                setProfile(event.target.value as ProfileId)
                setHighlight([])
              }}
              className="mt-1 w-full max-w-md border border-line bg-paper-deep px-3 py-2 text-sm text-ink focus-visible:outline focus-visible:outline-2 focus-visible:outline-brass"
            >
              {PROFILES.map((candidate) => (
                <option key={candidate.id} value={candidate.id}>
                  {candidate.label}
                </option>
              ))}
            </select>
            <p className="mt-1 text-xs text-ink-soft">
              {PROFILES.find((candidate) => candidate.id === profile)?.description}
            </p>
          </div>
          <div>
            <ExtratoModoTempo
              modo={modo}
              onModo={(next) => {
                setModo(next)
                setHighlight([])
              }}
            />
            {modo === 'periodo' && (
              <ExtratoPeriodo inicio={inicio} fim={fim} onInicio={setInicio} onFim={setFim} />
            )}
            {modo === 'doze' && (
              <p className="text-xs text-ink-soft">
                {TEXTS.extrato.dozeHint} {MONTHS[0].label} a {MONTHS[MONTHS.length - 1].label}.
              </p>
            )}
            {modo === 'mes' && (
              <>
                <Label htmlFor="seletor-mes">{TEXTS.extrato.monthSelector}</Label>
                <div className="flex items-center gap-2">
                  <Button
                    type="button"
                    variant="outline"
                    size="icon"
                    aria-label={TEXTS.extrato.prevMonth}
                    disabled={monthIndex === 0}
                    onClick={() => {
                      setMonthIndex(monthIndex - 1)
                      setHighlight([])
                    }}
                  >
                    ‹
                  </Button>
                  <select
                    id="seletor-mes"
                    value={monthIndex}
                    onChange={(event) => {
                      setMonthIndex(Number(event.target.value))
                      setHighlight([])
                    }}
                    className="mt-0 w-full border border-line bg-paper-deep px-3 py-2 text-sm text-ink focus-visible:outline focus-visible:outline-2 focus-visible:outline-brass"
                  >
                    {MONTHS.map((month, index) => (
                      <option key={month.iso} value={index}>
                        {month.label}
                      </option>
                    ))}
                  </select>
                  <Button
                    type="button"
                    variant="outline"
                    size="icon"
                    aria-label={TEXTS.extrato.nextMonth}
                    disabled={monthIndex === MONTHS.length - 1}
                    onClick={() => {
                      setMonthIndex(monthIndex + 1)
                      setHighlight([])
                    }}
                  >
                    ›
                  </Button>
                </div>
              </>
            )}
          </div>
        </div>
      </section>

      {modo === 'mes' && (
        <>
          {/* Resumo do mês: patrimônio BRL e USD, variação em destaque */}
          <section aria-labelledby="extrato-resumo-titulo" className="mt-10">
            <h2 id="extrato-resumo-titulo" className="font-serif text-2xl text-ink">
              {TEXTS.extrato.summaryTitle}
            </h2>
            <p className="mt-2 text-sm text-ink-soft">
              {statement.title} · {statement.period} · Câmbio de fechamento:{' '}
              {gapped ? SEM_CALCULO : `R$ ${formatFx(statement.fxClose)}`}
            </p>
            {gapped && (
              <div role="alert" className="mt-4 max-w-3xl border-l-2 border-brass pl-4">
                {statement.gaps.map((gap) => (
                  <p key={gap} className="text-sm leading-relaxed text-ink">
                    {gap}
                  </p>
                ))}
              </div>
            )}
            <dl className="mt-4 grid gap-4 sm:grid-cols-3">
              <div className="border border-line bg-paper-deep p-4">
                <dt className="text-xs uppercase tracking-[0.12em] text-ink-soft">
                  {TEXTS.extrato.patrimonyBRL}
                </dt>
                <dd className="mt-1 font-serif text-2xl tabular-nums text-ink">
                  {money(rec.informed)}
                </dd>
              </div>
              <div className="border border-line bg-paper-deep p-4">
                <dt className="text-xs uppercase tracking-[0.12em] text-ink-soft">
                  {TEXTS.extrato.patrimonyUSD}
                </dt>
                <dd className="mt-1 font-serif text-2xl tabular-nums text-ink">
                  {gapped ? SEM_CALCULO : formatUsd(closingUSD)}
                </dd>
              </div>{' '}
              <div className="border border-line bg-paper-deep p-4">
                <dt className="text-xs uppercase tracking-[0.12em] text-ink-soft">
                  {TEXTS.extrato.variation}
                </dt>
                <dd
                  className={`mt-1 font-serif text-2xl tabular-nums ${
                    variation > 0 ? 'text-ink' : variation < 0 ? 'text-rust' : 'text-ink-soft'
                  }`}
                >
                  {gapped
                    ? SEM_CALCULO
                    : `${formatSigned(variation)} (${formatVariation(variation, rec.opening)})`}
                </dd>
              </div>
              <div className="border border-line bg-paper-deep p-4">
                <dt className="text-xs uppercase tracking-[0.12em] text-ink-soft">
                  {TEXTS.extrato.fxRate}
                </dt>
                <dd className="mt-1 font-serif text-2xl tabular-nums text-ink">
                  {gapped ? SEM_CALCULO : `R$ ${formatFx(statement.fxClose)}`}
                </dd>
              </div>
            </dl>
          </section>
          <p className="mt-3 max-w-3xl text-xs leading-relaxed text-ink-soft">
            {TEXTS.extrato.methodNote}
          </p>
          {(rec.aportes !== 0 || rec.resgates !== 0) && (
            <p className="mt-2 max-w-3xl border-l-2 border-brass pl-3 text-xs leading-relaxed text-ink">
              Nota de método: neste mês houve aporte ou resgate. A variação percentual isola o
              rendimento dos fluxos, conforme o cadastro: aportes e resgates não contam como ganho
              ou perda do ativo.
            </p>
          )}

          {/* Conciliação */}
          <section aria-labelledby="extrato-recon-titulo" className="mt-12">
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
                  {recRows.map((row) => (
                    <tr key={row.label} className="border-b border-line">
                      <th scope="row" className="py-2 pr-4 text-left font-normal text-ink">
                        {row.label}
                      </th>
                      <td className="py-2 text-right tabular-nums text-ink">{money(row.value)}</td>
                    </tr>
                  ))}
                  <tr className="border-b border-line font-semibold">
                    <th scope="row" className="py-2 pr-4 text-left text-ink">
                      {TEXTS.extrato.reconRows.calculado}
                    </th>
                    <td className="py-2 text-right tabular-nums text-ink">
                      {money(rec.calculated)}
                    </td>
                  </tr>
                  <tr className="border-b border-line">
                    <th scope="row" className="py-2 pr-4 text-left font-normal text-ink">
                      {TEXTS.extrato.reconRows.informado}
                    </th>
                    <td className="py-2 text-right tabular-nums text-ink">{money(rec.informed)}</td>
                  </tr>
                  <tr>
                    <th scope="row" className="py-2 pr-4 text-left font-normal text-ink">
                      {TEXTS.extrato.reconRows.diferenca}
                    </th>
                    <td className="py-2 text-right tabular-nums text-ink">
                      {money(rec.difference)}
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>
            <p className="mt-3 text-sm font-semibold text-ink" role="status">
              {gapped
                ? SEM_CALCULO
                : rec.difference === 0
                  ? TEXTS.extrato.reconOk
                  : TEXTS.extrato.reconFail}
            </p>
          </section>

          {/* Decomposição de efeitos cards */}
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
                    <span className="tabular-nums text-ink">{money(effect.value)}</span>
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
                      {effect.lineIds.map((id) => lineNumber(statement, id)).join(', ')}
                    </Button>
                  )}
                </li>
              ))}
            </ul>
            <dl className="mt-4 grid max-w-2xl grid-cols-[1fr_auto] gap-x-4 text-sm">
              <dt className="text-ink">{TEXTS.extrato.effectsTotal}</dt>
              <dd className="tabular-nums text-ink">{money(breakdown.total)}</dd>
              <dt className="text-ink-soft">{TEXTS.extrato.effectsUnexplained}</dt>
              <dd className="tabular-nums text-ink-soft">{money(breakdown.unexplained)}</dd>
            </dl>
            <p className="mt-4 max-w-3xl border-l-2 border-brass pl-4 text-xs leading-relaxed text-ink">
              Convenção de decomposição: o rendimento do ativo é medido primeiro, ao câmbio inicial
              do período, e o rendimento do câmbio é o residual. Exemplo do cadastro, com 100 cotas:
              rendimento do ativo +R$ 250; rendimento do câmbio −R$ 210; total +R$ 40.
            </p>
          </section>

          {/* Resumo para a Lina: rastreável frase → linha */}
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
                        {sentence.refs.map((id) => lineNumber(statement, id)).join(', ')}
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

          {/* Lançamentos do período */}
          <section aria-labelledby="extrato-linhas-titulo" className="mt-12">
            <h2 id="extrato-linhas-titulo" className="font-serif text-2xl text-ink">
              {TEXTS.extrato.lineTitle}
            </h2>
            <p className="mt-2 max-w-3xl text-sm text-ink-soft">{TEXTS.extrato.lineCaption}</p>
            <div className="mt-3 flex flex-wrap gap-2">
              <Button type="button" variant="outline" size="sm" onClick={downloadMovimentosCsv}>
                Baixar movimentos (CSV)
              </Button>
              <Button type="button" variant="outline" size="sm" onClick={downloadCotacoesCsv}>
                Baixar cotações (CSV)
              </Button>
            </div>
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
                  {statement.lines.map((line) => (
                    <tr
                      key={line.id}
                      id={`linha-${line.id}`}
                      data-highlighted={isHighlighted(line.id) ? 'true' : undefined}
                      className={`border-b border-line text-ink ${
                        isHighlighted(line.id) ? 'bg-brass/15 font-semibold' : ''
                      }`}
                    >
                      <td className="py-2 pr-3">
                        {lineNumber(statement, line.id)}
                        {isHighlighted(line.id) && (
                          <span className="sr-only"> ({TEXTS.extrato.highlighted})</span>
                        )}
                      </td>
                      <td className="py-2 pr-3 whitespace-nowrap">{formatLineDate(line.date)}</td>
                      <td className="py-2 pr-3">{line.description}</td>
                      <td className="py-2 pr-3">{categoryLabel(line.category)}</td>
                      <td className="py-2 pr-3 text-ink-soft">{line.source}</td>
                      <td className="py-2 text-right tabular-nums">{formatMoney(line.value)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>

          {/* Assistente do extrato — títulos e labels verbatim preservados */}
          <ExtratoAssistente profile={profile} monthIndex={monthIndex} />
        </>
      )}

      {/* Visões de intervalo: 12 meses e Período */}
      {modo !== 'mes' && intervaloDe <= intervaloAte && (
        <ExtratoIntervalo profile={profile} from={intervaloDe} to={intervaloAte} modo={modo} />
      )}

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
