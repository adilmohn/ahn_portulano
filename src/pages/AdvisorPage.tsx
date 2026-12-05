/* PORTULANO — Sr. Investidor: o mesmo motor do assistente do extrato
   (biblioteca de perguntas, citação documento/versão/linha, recusa declarada),
   com seleção própria de perfil × mês e telemetria das perguntas recebidas. */
import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { Button } from '@/components/ui/button'
import { Label } from '@/components/ui/label'
import { TEXTS, ROUTES } from '@/lib/portulano/constants'
import { QUESTION_LIBRARY, type StatementAnswer } from '@/lib/portulano/extratoAssistant'
import { MONTHS, PROFILES } from '@/lib/portulano/extratoData'
import type { ProfileId } from '@/lib/portulano/extratoTypes'
import pb from '@/lib/pocketbase/client'
import { StatementAskForm, useStatementAsk } from '@/components/portulano/ExtratoAssistente'
import { StatementAnswerCard } from '@/components/portulano/ExtratoAnswerCard'

export default function AdvisorPage() {
  const [profile, setProfile] = useState<ProfileId>('P1')
  const [monthIndex, setMonthIndex] = useState(0)
  const [telemetryError, setTelemetryError] = useState(false)
  const answerRef = useRef<HTMLDivElement>(null)

  // Trocar perfil ou mês no seletor local também invalida a resposta exibida.
  useEffect(() => {
    setTelemetryError(false)
  }, [profile, monthIndex])

  // Toda pergunta recebida é registrada na telemetria (coleção portulano_telemetry).
  const onAnswered = (answer: StatementAnswer) => {
    void pb
      .collection('portulano_telemetry')
      .create({
        question: answer.question,
        result: answer.text,
        had_citation: answer.citation !== null,
        abstained: answer.abstained,
      })
      .then(() => setTelemetryError(false))
      .catch(() => setTelemetryError(true))
  }

  const { answer, form, ask } = useStatementAsk(profile, monthIndex, onAnswered)

  return (
    <div className="mx-auto w-full max-w-3xl px-4 py-8 md:py-12">
      <header className="max-w-3xl">
        <h1 className="font-serif text-3xl text-ink md:text-4xl">{TEXTS.advisor.title}</h1>
        <p className="mt-3 text-base leading-relaxed text-ink-soft">{TEXTS.advisor.subtitle}</p>
        <p className="mt-3 text-sm leading-relaxed text-ink-soft">{TEXTS.extrato.assistantBody}</p>
      </header>

      {/* Seleção do extrato em foco: as respostas citam as linhas deste extrato */}
      <section aria-labelledby="advisor-seletores-titulo" className="mt-8">
        <h2 id="advisor-seletores-titulo" className="sr-only">
          {TEXTS.extrato.activeStatement}
        </h2>
        <p className="max-w-3xl text-sm leading-relaxed text-ink-soft">{TEXTS.extrato.focusBody}</p>
        <div className="mt-4 grid gap-4 md:grid-cols-2">
          <div>
            <Label htmlFor="advisor-perfil">{TEXTS.extrato.profileSelector}</Label>
            <select
              id="advisor-perfil"
              value={profile}
              onChange={(event) => setProfile(event.target.value as ProfileId)}
              className="mt-1 w-full border border-line bg-paper-deep px-3 py-2 text-sm text-ink focus-visible:outline focus-visible:outline-2 focus-visible:outline-brass"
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
            <Label htmlFor="advisor-mes">{TEXTS.extrato.monthSelector}</Label>
            <select
              id="advisor-mes"
              value={monthIndex}
              onChange={(event) => setMonthIndex(Number(event.target.value))}
              className="mt-1 w-full border border-line bg-paper-deep px-3 py-2 text-sm text-ink focus-visible:outline focus-visible:outline-2 focus-visible:outline-brass"
            >
              {MONTHS.map((month, index) => (
                <option key={month.iso} value={index}>
                  {month.label}
                </option>
              ))}
            </select>
            <p className="mt-1 text-xs text-ink-soft">
              <Link to={ROUTES.extrato} className="underline underline-offset-4">
                {TEXTS.extrato.changeSelection}
              </Link>
            </p>
          </div>
        </div>
      </section>

      <StatementAskForm form={form} onAsk={ask} />

      <h3 className="mt-6 text-sm font-semibold text-ink">{TEXTS.extrato.assistantSuggestions}</h3>
      <ul className="mt-2 flex flex-wrap gap-2">
        {QUESTION_LIBRARY.map((item) => (
          <li key={item}>
            <Button type="button" variant="outline" size="sm" onClick={() => ask(item)}>
              {item}
            </Button>
          </li>
        ))}
      </ul>

      <h3 className="mt-6 text-sm font-semibold text-ink">{TEXTS.extrato.refusalExamples}</h3>
      <ul className="mt-2 flex flex-wrap gap-2">
        {(['projection', 'recommendation', 'otherClient'] as const).map((key) => (
          <li key={key}>
            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={() => ask(TEXTS.extrato.refusalQuestions[key])}
            >
              {TEXTS.extrato.refusalQuestions[key]}
            </Button>
          </li>
        ))}
      </ul>

      <div ref={answerRef} tabIndex={-1} aria-live="polite">
        {answer === null && (
          <p className="mt-6 text-sm text-ink-soft">{TEXTS.extrato.assistantEmpty}</p>
        )}
        {answer !== null && (
          <>
            <StatementAnswerCard
              answer={answer}
              profile={profile}
              monthIndex={monthIndex}
              showPeriod
              showSelectionHint
            />
            {answer.abstained && answer.citation === null && (
              <p className="mt-2 text-xs text-ink-soft">
                <Link to={ROUTES.extrato} className="underline underline-offset-4">
                  {TEXTS.extrato.changeSelection}
                </Link>
              </p>
            )}
          </>
        )}
      </div>

      {telemetryError && <p className="mt-4 text-xs text-rust">{TEXTS.advisor.offline}</p>}
    </div>
  )
}
