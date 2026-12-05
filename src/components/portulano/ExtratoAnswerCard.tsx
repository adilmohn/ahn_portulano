/* PORTULANO — cartão de resposta do assistente do extrato, usado pela seção de
   dúvidas do /extrato e pela página do Sr. Investidor. Mostra pergunta, resposta,
   aviso, badge "Fonte" com título/versão/item e, na abstenção, o extrato em foco. */
import { Badge } from '@/components/ui/badge'
import { TEXTS } from '@/lib/portulano/constants'
import type { StatementAnswer } from '@/lib/portulano/extratoAssistant'
import { statementOf } from '@/lib/portulano/extratoBuilder'
import type { ProfileId } from '@/lib/portulano/extratoTypes'

interface AnswerCardProps {
  answer: StatementAnswer
  /** Perfil e mês em foco, para o titular e o período na abstenção. */
  profile: ProfileId
  monthIndex: number
  /** Na abstenção, mostra o titular e o mês do extrato em foco. */
  showPeriod?: boolean
  /** Na abstenção, dica de trocar a seleção (página do Sr. Investidor). */
  showSelectionHint?: boolean
}

export function StatementAnswerCard({
  answer,
  profile,
  monthIndex,
  showPeriod,
  showSelectionHint,
}: AnswerCardProps) {
  const statement = statementOf(profile, monthIndex)
  return (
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
            {answer.citation.title} ({TEXTS.extrato.assistantVersion} {answer.citation.version})
          </span>
          {answer.citation.item !== null && (
            <span>
              · {TEXTS.extrato.assistantItem} {answer.citation.item}
            </span>
          )}
        </p>
      )}
      {answer.abstained && showPeriod && (
        <p className="mt-3 text-xs text-ink-soft">
          {statement.owner} · {statement.month}
        </p>
      )}
      {answer.abstained && showSelectionHint && (
        <p className="mt-3 text-xs text-ink-soft">{TEXTS.extrato.changeSelection}</p>
      )}
    </div>
  )
}
