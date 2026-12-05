/* PORTULANO — assistente do extrato: biblioteca de perguntas de teste e respostas
   com citação (documento, versão, item) ou abstenção/recusa declarada.
   Toda pergunta também é registrada na telemetria quando há sessão válida. */
import { useEffect, useRef, useState } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { Button } from '@/components/ui/button'
import { Form, FormControl, FormField, FormItem, FormLabel } from '@/components/ui/form'
import { Input } from '@/components/ui/input'
import { Badge } from '@/components/ui/badge'
import { TEXTS } from '@/lib/portulano/constants'
import {
  QUESTION_LIBRARY,
  answerStatementQuestion,
  type StatementAnswer,
} from '@/lib/portulano/extratoAssistant'
import { statementOf } from '@/lib/portulano/extratoBuilder'
import type { ProfileId } from '@/lib/portulano/extratoTypes'

const askSchema = z.object({
  question: z.string().trim().min(1),
})

type AskForm = z.infer<typeof askSchema>

const emptyAsk: AskForm = { question: '' }

interface AssistantProps {
  profile: ProfileId
  monthIndex: number
}

export default function ExtratoAssistente({ profile, monthIndex }: AssistantProps) {
  const [answer, setAnswer] = useState<StatementAnswer | null>(null)
  const answerRef = useRef<HTMLDivElement>(null)
  const form = useForm<AskForm>({
    resolver: zodResolver(askSchema),
    defaultValues: emptyAsk,
  })

  const ask = (question: string) => {
    const clean = question.trim()
    if (!clean) return
    const result = answerStatementQuestion(clean, profile, monthIndex)
    setAnswer(result)
    requestAnimationFrame(() => {
      answerRef.current?.focus()
    })
  }

  // Trocar perfil ou mês invalida a resposta, que pertence ao extrato ativo.
  useEffect(() => {
    setAnswer(null)
    form.reset({ question: '' })
  }, [profile, monthIndex])

  const statement = statementOf(profile, monthIndex)

  return (
    <section aria-labelledby="extrato-assistente-titulo" className="mt-12">
      <h2 id="extrato-assistente-titulo" className="font-serif text-2xl text-ink" tabIndex={-1}>
        {TEXTS.extrato.assistantTitle}
      </h2>
      <p className="mt-2 max-w-3xl text-sm leading-relaxed text-ink-soft">
        {TEXTS.extrato.assistantBody}
      </p>

      <Form {...form}>
        <form
          className="mt-4 max-w-3xl"
          onSubmit={form.handleSubmit((values) => ask(values.question))}
          noValidate
        >
          <FormField
            control={form.control}
            name="question"
            render={({ field }) => (
              <FormItem>
                <FormLabel htmlFor="extrato-pergunta">{TEXTS.extrato.assistantInput}</FormLabel>
                <FormControl>
                  <Input
                    id="extrato-pergunta"
                    placeholder={TEXTS.extrato.assistantPlaceholder}
                    autoComplete="off"
                    {...field}
                  />
                </FormControl>
              </FormItem>
            )}
          />
          <Button type="submit" className="mt-3">
            {TEXTS.extrato.assistantSend}
          </Button>
        </form>
      </Form>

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

      <div ref={answerRef} tabIndex={-1} aria-live="polite">
        {answer === null && (
          <p className="mt-6 text-sm text-ink-soft">{TEXTS.extrato.assistantEmpty}</p>
        )}
        {answer !== null && (
          <div className="mt-6 border border-line bg-paper-deep p-4">
            <p className="text-sm font-semibold text-ink">{answer.question}</p>
            <p className="mt-2 text-sm leading-relaxed text-ink">{answer.text}</p>
            {answer.notice !== null && (
              <p className="mt-2 text-sm leading-relaxed text-ink-soft">{answer.notice}</p>
            )}
            {answer.citation !== null && (
              <p className="mt-3 flex flex-wrap items-center gap-2 text-xs text-ink-soft">
                <Badge variant="outline">{TEXTS.extrato.assistantSource}</Badge>
                <span>
                  {answer.citation.title} ({TEXTS.extrato.assistantVersion}{' '}
                  {answer.citation.version})
                </span>
                {answer.citation.item !== null && (
                  <span>
                    · {TEXTS.extrato.assistantItem} {answer.citation.item}
                  </span>
                )}
              </p>
            )}
            {answer.abstained && (
              <p className="mt-3 text-xs text-ink-soft">
                {statement.owner} · {statement.month}
              </p>
            )}
          </div>
        )}
      </div>
    </section>
  )
}
