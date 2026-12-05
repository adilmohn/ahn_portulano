/* PORTULANO — assistente do extrato: biblioteca de perguntas de teste e respostas
   com citação (documento, versão, item) ou abstenção/recusa declarada.
   Toda pergunta (digitada ou sugerida) é registrada na telemetria. */
import { useEffect, useRef, useState } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { Button } from '@/components/ui/button'
import { Form, FormControl, FormField, FormItem, FormLabel } from '@/components/ui/form'
import { Input } from '@/components/ui/input'
import { TEXTS } from '@/lib/portulano/constants'
import {
  QUESTION_LIBRARY,
  answerStatementQuestion,
  type StatementAnswer,
} from '@/lib/portulano/extratoAssistant'
import { statementOf } from '@/lib/portulano/extratoBuilder'
import type { ProfileId } from '@/lib/portulano/extratoTypes'
import { registrarPergunta } from '@/lib/portulano/telemetria'
import { StatementAnswerCard } from './ExtratoAnswerCard'

const askSchema = z.object({
  question: z.string().trim().min(1),
})

type AskForm = z.infer<typeof askSchema>

const emptyAsk: AskForm = { question: '' }

interface AssistantProps {
  profile: ProfileId
  monthIndex: number
}

/** Hook compartilhado com a página do Sr. Investidor: pergunta, resposta e foco.
   `onAnswered` recebe cada resposta calculada (a página do Sr. Investidor usa
   para a telemetria, sem recalcular). */
export const useStatementAsk = (
  profile: ProfileId,
  monthIndex: number,
  onAnswered?: (answer: StatementAnswer) => void,
) => {
  const [answer, setAnswer] = useState<StatementAnswer | null>(null)
  const answerRef = useRef<HTMLDivElement>(null)
  const form = useForm<AskForm>({
    resolver: zodResolver(askSchema),
    defaultValues: emptyAsk,
  })

  const ask = (question: string) => {
    const clean = question.trim()
    if (!clean) return
    const next = answerStatementQuestion(clean, profile, monthIndex)
    setAnswer(next)
    onAnswered?.(next)
    requestAnimationFrame(() => {
      answerRef.current?.focus()
    })
  }

  // Trocar perfil ou mês invalida a resposta, que pertence ao extrato ativo.
  useEffect(() => {
    setAnswer(null)
    form.reset({ question: '' })
  }, [profile, monthIndex])

  return { answer, answerRef, form, ask }
}

/** Campo de pergunta, compartilhado com a página do Sr. Investidor. */
export const StatementAskForm = ({
  form,
  onAsk,
}: {
  form: ReturnType<typeof useStatementAsk>['form']
  onAsk: (question: string) => void
}) => (
  <Form {...form}>
    <form
      className="mt-4 max-w-3xl"
      onSubmit={form.handleSubmit((values) => onAsk(values.question))}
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
)

export default function ExtratoAssistente({ profile, monthIndex }: AssistantProps) {
  // Grava cada pergunta (digitada ou sugerida) na telemetria; falha não quebra a tela.
  const { answer, answerRef, form, ask } = useStatementAsk(profile, monthIndex, (next) => {
    void registrarPergunta(next).catch(() => undefined)
  })
  const statement = statementOf(profile, monthIndex)

  return (
    <section aria-labelledby="extrato-assistente-titulo" className="mt-12">
      <h2 id="extrato-assistente-titulo" className="font-serif text-2xl text-ink" tabIndex={-1}>
        {TEXTS.extrato.assistantTitle}
      </h2>
      <p className="mt-2 max-w-3xl text-sm leading-relaxed text-ink-soft">
        {TEXTS.extrato.assistantBody}
      </p>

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

      <div ref={answerRef} tabIndex={-1} aria-live="polite">
        {answer === null && (
          <p className="mt-6 text-sm text-ink-soft">{TEXTS.extrato.assistantEmpty}</p>
        )}
        {answer !== null && (
          <StatementAnswerCard
            answer={answer}
            profile={profile}
            monthIndex={monthIndex}
            showPeriod
          />
        )}
      </div>
    </section>
  )
}
