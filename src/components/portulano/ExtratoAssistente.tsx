/* PORTULANO — assistente do extrato: pergunta, resposta com fonte, versão e item, ou abstenção declarada. */
import { useState, type FormEvent } from 'react'
import { useSearchParams } from 'react-router-dom'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { TEXTS } from '@/lib/portulano/constants'
import { LINA_STATEMENT } from '@/lib/portulano/extrato'
import { answerStatementQuestion, recordQuestion } from '@/lib/portulano/extratoAssistant'
import type { Answer } from '@/pages/AdvisorPage'

export default function ExtratoAssistente() {
  const [searchParams] = useSearchParams()
  const [question, setQuestion] = useState(() => searchParams.get('pergunta') ?? '')
  const [history, setHistory] = useState<Answer[]>([])

  const submit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    const text = question.trim()
    if (!text) return
    const answer = answerStatementQuestion(text, LINA_STATEMENT)
    setHistory((previous) => [answer, ...previous])
    setQuestion('')
    // Registro para o painel do assessor; a resposta não depende dele.
    void recordQuestion(answer)
  }

  return (
    <section
      aria-labelledby="extrato-assistente-titulo"
      className="mt-12 border-t border-line pt-8"
    >
      <h2 id="extrato-assistente-titulo" className="font-serif text-2xl text-ink">
        {TEXTS.extrato.assistantTitle}
      </h2>
      <p className="mt-2 max-w-3xl text-sm leading-relaxed text-ink-soft">
        {TEXTS.extrato.assistantBody}
      </p>

      <form
        onSubmit={submit}
        className="mt-4 flex max-w-2xl flex-col gap-2 sm:flex-row sm:items-end"
      >
        <div className="flex-1">
          <Label htmlFor="extrato-pergunta">{TEXTS.extrato.assistantInput}</Label>
          <Input
            id="extrato-pergunta"
            type="text"
            autoComplete="off"
            value={question}
            placeholder={TEXTS.extrato.assistantPlaceholder}
            onChange={(event) => setQuestion(event.target.value)}
            className="mt-1"
          />
        </div>
        <Button type="submit">{TEXTS.extrato.assistantSend}</Button>
      </form>

      <div role="log" aria-live="polite" className="mt-6 flex max-w-3xl flex-col gap-4">
        {history.length === 0 && (
          <p className="text-sm text-ink-soft">{TEXTS.extrato.assistantEmpty}</p>
        )}
        {history.map((answer, index) => (
          <article
            key={`${answer.question}-${index}`}
            className="border border-line bg-paper-deep p-4"
          >
            <p className="text-sm font-semibold text-ink">{answer.question}</p>
            <p className="mt-2 text-sm leading-relaxed text-ink">{answer.text}</p>
            {answer.abstained && (
              <p className="mt-2 text-xs uppercase tracking-[0.14em] text-brass">
                {TEXTS.extrato.desk.abstained}
              </p>
            )}
            {answer.citation && (
              <p className="mt-2 text-xs leading-relaxed text-ink-soft">
                {TEXTS.extrato.assistantSource}: {answer.citation.title} ·{' '}
                {TEXTS.extrato.assistantVersion} {answer.citation.version} ·{' '}
                {TEXTS.extrato.assistantItem} {answer.citation.item}
              </p>
            )}
            {answer.notice && <p className="mt-2 text-xs text-ink-soft">{answer.notice}</p>}
          </article>
        ))}
      </div>
    </section>
  )
}
