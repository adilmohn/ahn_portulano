/* PORTULANO — assistente do extrato. Responde a partir das linhas do extrato (fonte, versão, item)
   ou pela base do Sr. Investidor; abstém-se quando nenhum item sustenta a resposta. */
import pb from '@/lib/pocketbase/client'
import { answerFor, type Answer } from '@/pages/AdvisorPage'
import { TEXTS } from './constants'
import { formatMoney, type LineCategory, type Statement } from './extrato'

const normalize = (value: string): string =>
  value
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')

const CATEGORY_PATTERNS: Array<{ pattern: RegExp; categories: LineCategory[] }> = [
  { pattern: /abertura|saldo inicial|comeco/, categories: ['abertura'] },
  { pattern: /fechamento|saldo final|fechou|ficou/, categories: ['fechamento'] },
  { pattern: /aporte|depositei|coloquei/, categories: ['aporte'] },
  { pattern: /resgate|retirei|saque/, categories: ['resgate'] },
  { pattern: /imposto|retencao|irrf/, categories: ['imposto'] },
  { pattern: /custo|taxa|administra|custodia|spread|cambio/, categories: ['custo'] },
  { pattern: /mercado|variacao|cota/, categories: ['mercado'] },
  { pattern: /rendimento|dividend|juros/, categories: ['rendimento'] },
]

const matchCategories = (question: string): LineCategory[] => {
  const normalized = normalize(question)
  const hit = CATEGORY_PATTERNS.find(({ pattern }) => pattern.test(normalized))
  return hit ? hit.categories : []
}

/** Pergunta sobre o extrato: cita as linhas com fonte, versão e item; senão, doutrina do Sr. Investidor. */
export const answerStatementQuestion = (question: string, statement: Statement): Answer => {
  const doctrine = answerFor(question)
  if (doctrine.text === TEXTS.advisor.injectionNotice) return doctrine

  const categories = matchCategories(question)
  const matched = statement.lines
    .map((line, index) => ({ line, number: index + 1 }))
    .filter(({ line }) => categories.includes(line.category))
  const first = matched[0]
  if (!first) return doctrine

  const text = matched
    .map(({ line, number }) => `${line.description}: ${formatMoney(line.value)} (linha ${number})`)
    .join('. ')

  return {
    question,
    text,
    citation: {
      title: statement.title,
      version: statement.version,
      item: first.number,
      excerpt: text,
    },
    abstained: false,
  }
}

/** Registra a pergunta para o painel do assessor. Falha de rede não bloqueia a resposta. */
export const recordQuestion = async (answer: Answer): Promise<boolean> => {
  try {
    await pb.collection('portulano_telemetry').create({
      question: answer.question,
      result: answer.text,
      had_citation: answer.citation !== null,
      abstained: answer.abstained,
    })
    return true
  } catch {
    return false
  }
}
