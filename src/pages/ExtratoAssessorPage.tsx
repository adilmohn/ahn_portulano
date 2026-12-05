/* PORTULANO — painel do assessor/gestor: carteira consolidada 3 perfis × 12 meses,
   agregados por agência e por mês, e as perguntas recebidas (portulano_telemetry).
   A carteira é pública; as perguntas exigem sessão autenticada. */
import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import pb from '@/lib/pocketbase/client'
import { TEXTS, ROUTES } from '@/lib/portulano/constants'
import { formatMoney, reconcile } from '@/lib/portulano/extrato'
import { allStatements } from '@/lib/portulano/extratoBuilder'
import { MONTHS, PROFILES } from '@/lib/portulano/extratoData'
import type { Statement } from '@/lib/portulano/extratoTypes'

interface TelemetryRow {
  id: string
  question: string
  result: string
  had_citation: boolean
  abstained: boolean
  created: string
}

type LoadState =
  | { status: 'loading' }
  | { status: 'ready'; rows: TelemetryRow[] }
  | { status: 'error' }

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

/** Log de negação: quem chega ao painel sem sessão deixa um registro em portulano_telemetry.
 *  Só registra quando não há sessão válida; falha do registro não quebra a tela. */
const logDenial = async (): Promise<void> => {
  if (pb.authStore.isValid) return
  try {
    await pb.collection('portulano_telemetry').create({
      question: 'Acesso negado ao painel do assessor (sem sessão)',
      result: 'negado por padrão',
      had_citation: false,
      abstained: true,
    })
  } catch {
    // Best-effort: o aviso de acesso restrito continua na tela.
  }
}

/** Carteira consolidada: um extrato de fechamento por perfil × mês. */
const portfolio = allStatements()

const walletRows = PROFILES.map((profile) => {
  const closing = portfolio.find(
    (statement) => statement.owner === profile.id && statement.monthIndex === MONTHS.length - 1,
  )
  const year = portfolio.filter((statement) => statement.owner === profile.id)
  const flows = year.reduce(
    (acc, statement) => {
      const rec = reconcile(statement)
      acc.aportes += rec.aportes
      acc.resgates += rec.resgates
      acc.taxas += rec.taxas
      return acc
    },
    { aportes: 0, resgates: 0, taxas: 0 },
  )
  const allFit = year.every((statement) => reconcile(statement).difference === 0)
  return {
    owner: profile.label,
    agency: closing?.agency ?? profile.id,
    patrimony: closing ? reconcile(closing).informed : 0,
    patrimonyUSD: closing?.closingUSD ?? 0,
    fxClose: closing?.fxClose ?? 1,
    aportes: flows.aportes,
    resgates: flows.resgates,
    taxas: flows.taxas,
    allFit,
  }
})

const agencyRows = Object.values(
  walletRows.reduce<
    Record<string, { agency: string; profiles: number; patrimony: number; patrimonyUSD: number }>
  >((acc, row) => {
    const current = acc[row.agency] ?? {
      agency: row.agency,
      profiles: 0,
      patrimony: 0,
      patrimonyUSD: 0,
    }
    acc[row.agency] = {
      agency: row.agency,
      profiles: current.profiles + 1,
      patrimony: current.patrimony + row.patrimony,
      patrimonyUSD: current.patrimonyUSD + row.patrimonyUSD,
    }
    return acc
  }, {}),
)

const monthRows = MONTHS.map((month, index) => {
  const statements = portfolio.filter((statement) => statement.monthIndex === index)
  const recs = statements.map((statement) => reconcile(statement))
  const informed = recs.reduce((sum, rec) => sum + rec.informed, 0)
  const patrimonyUSD = statements.reduce((sum, statement) => sum + statement.closingUSD, 0)
  const fx = statements[0]?.fxClose ?? 1
  return {
    month: month.label,
    patrimony: informed,
    patrimonyUSD,
    fx,
    aportes: recs.reduce((sum, rec) => sum + rec.aportes, 0),
    resgates: recs.reduce((sum, rec) => sum + rec.resgates, 0),
    taxas: recs.reduce((sum, rec) => sum + rec.taxas, 0),
    allFit: recs.every((rec) => rec.difference === 0),
  }
})

const allFit = walletRows.every((row) => row.allFit)

export default function ExtratoAssessorPage() {
  const [state, setState] = useState<LoadState>({ status: 'loading' })

  useEffect(() => {
    let active = true
    void (async () => {
      try {
        const list = await pb
          .collection('portulano_telemetry')
          .getList<TelemetryRow>(1, 50, { sort: '-created' })
        if (active) setState({ status: 'ready', rows: list.items })
      } catch {
        if (active) setState({ status: 'error' })
        void logDenial()
      }
    })()
    return () => {
      active = false
    }
  }, [])

  return (
    <div className="mx-auto w-full max-w-[1200px] px-4 py-12 md:py-16">
      <header className="max-w-3xl">
        <h1 className="font-serif text-3xl text-ink md:text-4xl">{TEXTS.extrato.desk.title}</h1>
        <p className="mt-3 text-base leading-relaxed text-ink-soft">{TEXTS.extrato.desk.body}</p>
      </header>

      <section aria-labelledby="painel-extratos" className="mt-10">
        <h2 id="painel-extratos" className="font-serif text-2xl text-ink">
          {TEXTS.extrato.desk.statements}
        </h2>
        <p className="mt-2 max-w-3xl text-sm leading-relaxed text-ink-soft">
          {TEXTS.extrato.desk.consolidatedBody}
        </p>
        <p className="mt-2 text-sm font-semibold text-ink" role="status">
          {allFit ? TEXTS.extrato.desk.allFit : ''}
        </p>
        <div className="mt-4 overflow-x-auto">
          <table className="w-full min-w-[760px] border-collapse text-sm">
            <caption className="sr-only">{TEXTS.extrato.desk.statements}</caption>
            <thead>
              <tr className="border-b border-line text-left text-ink-soft">
                <th scope="col" className="py-2 pr-3 font-normal">
                  {TEXTS.extrato.desk.colOwner}
                </th>
                <th scope="col" className="py-2 pr-3 font-normal">
                  {TEXTS.extrato.desk.colAgency}
                </th>
                <th scope="col" className="py-2 pr-3 text-right font-normal">
                  {TEXTS.extrato.desk.colPatrimony}
                </th>
                <th scope="col" className="py-2 pr-3 text-right font-normal">
                  {TEXTS.extrato.desk.colPatrimonyUSD}
                </th>
                <th scope="col" className="py-2 pr-3 text-right font-normal">
                  {TEXTS.extrato.desk.colAportes}
                </th>
                <th scope="col" className="py-2 pr-3 text-right font-normal">
                  {TEXTS.extrato.desk.colResgates}
                </th>
                <th scope="col" className="py-2 pr-3 text-right font-normal">
                  {TEXTS.extrato.desk.colTaxas}
                </th>
                <th scope="col" className="py-2 font-normal">
                  {TEXTS.extrato.desk.colSituation}
                </th>
              </tr>
            </thead>
            <tbody>
              {walletRows.map((row) => (
                <tr key={row.owner} className="border-b border-line text-ink">
                  <td className="py-2 pr-3">{row.owner}</td>
                  <td className="py-2 pr-3 text-ink-soft">{row.agency}</td>
                  <td className="py-2 pr-3 text-right tabular-nums">
                    {formatMoney(row.patrimony)}
                  </td>
                  <td className="py-2 pr-3 text-right tabular-nums text-ink-soft">
                    {formatUsd(row.patrimonyUSD)}
                  </td>
                  <td className="py-2 pr-3 text-right tabular-nums text-ink-soft">
                    {formatSigned(row.aportes)}
                  </td>
                  <td className="py-2 pr-3 text-right tabular-nums text-ink-soft">
                    {formatSigned(row.resgates)}
                  </td>
                  <td className="py-2 pr-3 text-right tabular-nums text-ink-soft">
                    {formatSigned(row.taxas)}
                  </td>
                  <td className="py-2">
                    {row.allFit ? TEXTS.extrato.desk.fits : TEXTS.extrato.desk.doesNotFit}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <section aria-labelledby="painel-agencias" className="mt-12">
        <h2 id="painel-agencias" className="font-serif text-2xl text-ink">
          {TEXTS.extrato.desk.byAgency}
        </h2>
        <div className="mt-4 overflow-x-auto">
          <table className="w-full min-w-[560px] border-collapse text-sm">
            <caption className="sr-only">{TEXTS.extrato.desk.byAgency}</caption>
            <thead>
              <tr className="border-b border-line text-left text-ink-soft">
                <th scope="col" className="py-2 pr-3 font-normal">
                  {TEXTS.extrato.desk.colAgency}
                </th>
                <th scope="col" className="py-2 pr-3 text-right font-normal">
                  {TEXTS.extrato.desk.colProfiles}
                </th>
                <th scope="col" className="py-2 pr-3 text-right font-normal">
                  {TEXTS.extrato.desk.colPatrimony}
                </th>
                <th scope="col" className="py-2 text-right font-normal">
                  {TEXTS.extrato.desk.colPatrimonyUSD}
                </th>
              </tr>
            </thead>
            <tbody>
              {agencyRows.map((row) => (
                <tr key={row.agency} className="border-b border-line text-ink">
                  <td className="py-2 pr-3">{row.agency}</td>
                  <td className="py-2 pr-3 text-right tabular-nums">{row.profiles}</td>
                  <td className="py-2 pr-3 text-right tabular-nums">
                    {formatMoney(row.patrimony)}
                  </td>
                  <td className="py-2 text-right tabular-nums text-ink-soft">
                    {formatUsd(row.patrimonyUSD)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <section aria-labelledby="painel-meses" className="mt-12">
        <h2 id="painel-meses" className="font-serif text-2xl text-ink">
          {TEXTS.extrato.desk.byMonth}
        </h2>
        <div className="mt-4 overflow-x-auto">
          <table className="w-full min-w-[680px] border-collapse text-sm">
            <caption className="sr-only">{TEXTS.extrato.desk.byMonth}</caption>
            <thead>
              <tr className="border-b border-line text-left text-ink-soft">
                <th scope="col" className="py-2 pr-3 font-normal">
                  {TEXTS.extrato.desk.colMonth}
                </th>
                <th scope="col" className="py-2 pr-3 text-right font-normal">
                  {TEXTS.extrato.desk.colPatrimony.replace(' (nov/2026)', '')}
                </th>
                <th scope="col" className="py-2 pr-3 text-right font-normal">
                  {TEXTS.extrato.desk.colPatrimonyUSD}
                </th>
                <th scope="col" className="py-2 pr-3 text-right font-normal">
                  {TEXTS.extrato.desk.colAportes.replace(' 12m', '')}
                </th>
                <th scope="col" className="py-2 pr-3 text-right font-normal">
                  {TEXTS.extrato.desk.colResgates.replace(' 12m', '')}
                </th>
                <th scope="col" className="py-2 pr-3 text-right font-normal">
                  {TEXTS.extrato.desk.colTaxas.replace(' 12m', '')}
                </th>
                <th scope="col" className="py-2 font-normal">
                  {TEXTS.extrato.desk.colSituation}
                </th>
              </tr>
            </thead>
            <tbody>
              {monthRows.map((row) => (
                <tr key={row.month} className="border-b border-line text-ink">
                  <td className="py-2 pr-3">{row.month}</td>
                  <td className="py-2 pr-3 text-right tabular-nums">
                    {formatMoney(row.patrimony)}
                  </td>
                  <td className="py-2 pr-3 text-right tabular-nums text-ink-soft">
                    {formatUsd(row.patrimonyUSD)}
                  </td>
                  <td className="py-2 pr-3 text-right tabular-nums text-ink-soft">
                    {formatSigned(row.aportes)}
                  </td>
                  <td className="py-2 pr-3 text-right tabular-nums text-ink-soft">
                    {formatSigned(row.resgates)}
                  </td>
                  <td className="py-2 pr-3 text-right tabular-nums text-ink-soft">
                    {formatSigned(row.taxas)}
                  </td>
                  <td className="py-2">
                    {row.allFit ? TEXTS.extrato.desk.fits : TEXTS.extrato.desk.doesNotFit}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <section aria-labelledby="painel-perguntas" className="mt-12">
        <h2 id="painel-perguntas" className="font-serif text-2xl text-ink">
          {TEXTS.extrato.desk.questions}
        </h2>

        {state.status === 'loading' && (
          <p role="status" className="mt-4 text-sm text-ink-soft">
            {TEXTS.states.loading}
          </p>
        )}

        {state.status === 'error' && (
          <div className="mt-4 max-w-2xl">
            <p className="text-sm leading-relaxed text-ink-soft" role="alert">
              {TEXTS.extrato.desk.loginNeeded}
            </p>
            <Link
              to={ROUTES.access}
              className="mt-3 inline-block text-sm underline underline-offset-4"
            >
              {TEXTS.extrato.desk.loginAction}
            </Link>
          </div>
        )}

        {state.status === 'ready' && state.rows.length === 0 && (
          <p className="mt-4 text-sm text-ink-soft">{TEXTS.extrato.desk.empty}</p>
        )}

        {state.status === 'ready' && state.rows.length > 0 && (
          <div className="mt-4 overflow-x-auto">
            <table className="w-full min-w-[640px] border-collapse text-sm">
              <caption className="sr-only">{TEXTS.extrato.desk.questions}</caption>
              <thead>
                <tr className="border-b border-line text-left text-ink-soft">
                  <th scope="col" className="py-2 pr-3 font-normal">
                    {TEXTS.extrato.desk.colQuestion}
                  </th>
                  <th scope="col" className="py-2 pr-3 font-normal">
                    {TEXTS.extrato.desk.colResult}
                  </th>
                  <th scope="col" className="py-2 font-normal">
                    {TEXTS.extrato.desk.colStatus}
                  </th>
                </tr>
              </thead>
              <tbody>
                {state.rows.map((row) => (
                  <tr key={row.id} className="border-b border-line align-top text-ink">
                    <td className="py-2 pr-3">{row.question}</td>
                    <td className="py-2 pr-3 text-ink-soft">{row.result}</td>
                    <td className="py-2">
                      {row.abstained ? TEXTS.extrato.desk.abstained : TEXTS.extrato.desk.answered}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      <p className="mt-12 border-t border-line pt-4 text-xs text-ink-soft">
        <Link to={ROUTES.extrato} className="underline underline-offset-4">
          {TEXTS.extrato.title}
        </Link>
      </p>
    </div>
  )
}
