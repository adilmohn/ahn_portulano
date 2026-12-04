/* PORTULANO — painel do assessor/gestor: extratos do período e perguntas recebidas.
   As perguntas ficam em portulano_telemetry; sem acesso, o painel explica o que falta. */
import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import pb from '@/lib/pocketbase/client'
import { TEXTS, ROUTES } from '@/lib/portulano/constants'
import { LINA_STATEMENT, formatMoney, reconcile } from '@/lib/portulano/extrato'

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

const rec = reconcile(LINA_STATEMENT)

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
        <div className="mt-4 overflow-x-auto">
          <table className="w-full min-w-[640px] border-collapse text-sm">
            <caption className="sr-only">{TEXTS.extrato.desk.statements}</caption>
            <thead>
              <tr className="border-b border-line text-left text-ink-soft">
                <th scope="col" className="py-2 pr-3 font-normal">
                  {TEXTS.extrato.desk.colOwner}
                </th>
                <th scope="col" className="py-2 pr-3 font-normal">
                  {TEXTS.extrato.desk.colPeriod}
                </th>
                <th scope="col" className="py-2 pr-3 text-right font-normal">
                  {TEXTS.extrato.desk.colClosing}
                </th>
                <th scope="col" className="py-2 pr-3 font-normal">
                  {TEXTS.extrato.desk.colSituation}
                </th>
                <th scope="col" className="py-2 font-normal">
                  <span className="sr-only">{TEXTS.extrato.desk.openStatement}</span>
                </th>
              </tr>
            </thead>
            <tbody>
              <tr className="border-b border-line text-ink">
                <td className="py-2 pr-3">{LINA_STATEMENT.owner}</td>
                <td className="py-2 pr-3">{LINA_STATEMENT.period}</td>
                <td className="py-2 pr-3 text-right tabular-nums">{formatMoney(rec.informed)}</td>
                <td className="py-2 pr-3">
                  {rec.fits ? TEXTS.extrato.desk.fits : TEXTS.extrato.desk.doesNotFit}
                </td>
                <td className="py-2">
                  <Link to={ROUTES.extrato} className="underline underline-offset-4">
                    {TEXTS.extrato.desk.openStatement}
                  </Link>
                </td>
              </tr>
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
    </div>
  )
}
