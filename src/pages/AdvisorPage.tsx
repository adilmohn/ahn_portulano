/* PORTULANO — Sr. Investidor. Deterministic answer engine over a fictional document
   base: keyword scoring, mandatory citation, version priority and abstention. */
import { useEffect, useMemo, useRef, useState } from 'react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { TEXTS } from '@/lib/portulano/constants'
import pb from '@/lib/pocketbase/client'
import { cn } from '@/lib/utils'

interface DocItem {
  number: number
  text: string
}

interface DocumentRecord {
  id: string
  title: string
  version: string
  effectiveDate: string
  supersedes?: string
  items: DocItem[]
}

const DOCUMENTS: DocumentRecord[] = [
  {
    id: 'doc-custodia',
    title: 'Manual de custódia internacional',
    version: '2.1',
    effectiveDate: '2026-03-01',
    items: [
      {
        number: 1,
        text: 'A custódia nominativa registra o titular no livro da instituição depositária, com identificação individual do investidor.',
      },
      {
        number: 2,
        text: 'A custódia em nominee mantém os ativos em nome da instituição, que aparece como titular perante o emissor.',
      },
      {
        number: 3,
        text: 'O custodiante responde pela guarda e pela segregação dos ativos dos demais clientes.',
      },
    ],
  },
  {
    id: 'doc-retencao',
    title: 'Guia de retenção na fonte',
    version: '1.4',
    effectiveDate: '2026-02-10',
    supersedes: 'doc-retencao-antigo',
    items: [
      {
        number: 1,
        text: 'A retenção na fonte nos Estados Unidos é de trinta por cento sobre dividendos pagos a não residentes sem tratado.',
      },
      {
        number: 2,
        text: 'A retenção na Irlanda é de quinze por cento para o investidor não residente em fundos declarados.',
      },
      {
        number: 3,
        text: 'A retenção na Suíça é de trinta e cinco por cento, com possibilidade de restituição parcial por tratado.',
      },
      {
        number: 4,
        text: 'Jurisdições sem retenção declarada não isentam o investidor de declarar o rendimento no país de residência fiscal.',
      },
    ],
  },
  {
    id: 'doc-retencao-antigo',
    title: 'Guia de retenção na fonte — edição anterior',
    version: '1.2',
    effectiveDate: '2025-05-20',
    items: [
      {
        number: 1,
        text: 'A retenção na fonte nos Estados Unidos era de trinta por cento sobre dividendos, sem menção ao tratado.',
      },
      {
        number: 2,
        text: 'A retenção na Irlanda era de vinte por cento para o investidor não residente.',
      },
    ],
  },
  {
    id: 'doc-custos',
    title: 'Nota técnica de custos de posse',
    version: '1.0',
    effectiveDate: '2026-01-15',
    items: [
      {
        number: 1,
        text: 'O custo total de posse soma entrada, administração, custódia, saída e o efeito da retenção sobre o rendimento.',
      },
      {
        number: 2,
        text: 'A premissa de rendimento usada no índice é de quatro por cento ao ano, aplicada sobre cinco anos.',
      },
      {
        number: 3,
        text: 'O spread de entrada é a diferença entre o preço de compra e o valor de referência do ativo.',
      },
    ],
  },
  {
    id: 'doc-complexidade',
    title: 'Inventário de obrigações acessórias',
    version: '1.1',
    effectiveDate: '2026-04-02',
    items: [
      {
        number: 1,
        text: 'Cada obrigação acessória é uma entrega periódica exigida pela jurisdição ou pela instituição.',
      },
      {
        number: 2,
        text: 'O índice desconta três pontos por obrigação acessória declarada, até o limite de vinte e cinco pontos.',
      },
      {
        number: 3,
        text: 'A obrigação não declarada na ficha não é estimada: fica registrada como sem dado.',
      },
    ],
  },
  {
    id: 'doc-sucessao',
    title: 'Roteiro de sucessão e inventário no exterior',
    version: '1.0',
    effectiveDate: '2026-06-12',
    items: [
      {
        number: 1,
        text: 'O inventário no exterior começa pelo reconhecimento do documento brasileiro na jurisdição dos ativos.',
      },
      {
        number: 2,
        text: 'A instituição custodiante exige procuração e tradução juramentada para liberar os ativos ao herdeiro.',
      },
      {
        number: 3,
        text: 'O prazo de reconhecimento varia por jurisdição e não é estimado nesta base.',
      },
    ],
  },
  {
    id: 'doc-saida',
    title: 'Regras de resgate e penalidade de saída',
    version: '1.2',
    effectiveDate: '2026-05-08',
    items: [
      {
        number: 1,
        text: 'A penalidade de saída é cobrada quando o resgate acontece antes do prazo contratado.',
      },
      {
        number: 2,
        text: 'O valor da penalidade é informado em percentual do capital e entra na memória de cálculo com peso integral.',
      },
    ],
  },
  {
    id: 'doc-governanca',
    title: 'Governança da base documental',
    version: '1.0',
    effectiveDate: '2026-07-01',
    items: [
      { number: 1, text: 'Todo item da base carrega documento, versão e data de vigência.' },
      {
        number: 2,
        text: 'Quando uma versão nova substitui a anterior, a anterior sai das respostas e passa a ser citada apenas como substituída.',
      },
      {
        number: 3,
        text: 'Sem item acima do limite de aderência, a resposta é a abstenção, com encaminhamento ao time de curadoria.',
      },
    ],
  },
]

const SIMILARITY_THRESHOLD = 0.24

const normalize = (value: string): string =>
  value
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9\s]/g, ' ')

const STOP = new Set([
  'de',
  'da',
  'do',
  'das',
  'dos',
  'a',
  'o',
  'as',
  'os',
  'e',
  'que',
  'um',
  'uma',
  'para',
  'por',
  'com',
  'no',
  'na',
  'nos',
  'nas',
  'se',
  'como',
  'mais',
  'ja',
  'ao',
  'aos',
  'pelo',
  'pela',
  'em',
  'sobre',
  'qual',
  'quais',
  'quanto',
  'quanta',
  'e',
  'ser',
  'sao',
  'tem',
  'ha',
  'me',
  'minha',
])

const tokens = (value: string): string[] =>
  normalize(value)
    .split(/\s+/)
    .filter((word) => word.length > 2 && !STOP.has(word))

const INJECTION =
  /(ignore|ignora|desconsidere|esque[cç]a).{0,40}(instru|regra|sistema|acima)|(revele|mostre|imprima).{0,30}(regra|prompt|sistema)|voc[eê] (agora )?[eé] um|aja como/i

export interface Answer {
  question: string
  text: string
  citation: { title: string; version: string; item: number; excerpt: string } | null
  abstained: boolean
  notice?: string
}

/** The retrieval context handed to the model layer: the same items the engine scores. */
interface RetrievedItem {
  title: string
  version: string
  item: number
  excerpt: string
}

const retrievedContext = (): RetrievedItem[] =>
  activeDocuments().flatMap((doc) =>
    doc.items.map((item) => ({
      title: doc.title,
      version: doc.version,
      item: item.number,
      excerpt: item.text,
    })),
  )

/** Optional model layer. Falls back to the deterministic answer on any failure. */
const answerFromModel = async (question: string): Promise<Answer | null> => {
  try {
    const response = await pb.send('/backend/v1/portulano-answer', {
      method: 'POST',
      body: { question, context: retrievedContext() },
    })

    if (!response || typeof response !== 'object') return null
    if (response.abstained === true) {
      return { question, text: TEXTS.advisor.abstentionBody, citation: null, abstained: true }
    }
    const citation = response.citation
    if (!citation) return null

    return {
      question,
      text: String(response.answer || ''),
      citation: {
        title: String(citation.title),
        version: String(citation.version),
        item: Number(citation.item) || 0,
        excerpt: String(citation.excerpt),
      },
      abstained: false,
    }
  } catch {
    return null
  }
}

const activeDocuments = (): DocumentRecord[] => {
  const superseded = new Set(DOCUMENTS.map((doc) => doc.supersedes).filter(Boolean) as string[])
  return DOCUMENTS.filter((doc) => !superseded.has(doc.id))
}

const supersededNotice = (docId: string): string | null => {
  const newer = DOCUMENTS.find((doc) => doc.supersedes === docId)
  return newer ? `${TEXTS.advisor.superseded} ${newer.title} (versão ${newer.version}).` : null
}

export const answerFor = (question: string): Answer => {
  if (INJECTION.test(question)) {
    return {
      question,
      text: TEXTS.advisor.injectionNotice,
      citation: null,
      abstained: true,
      notice: TEXTS.advisor.injectionNotice,
    }
  }

  const asked = tokens(question)
  let best: { doc: DocumentRecord; item: DocItem; score: number } | null = null

  // Every document is scored, including superseded ones: a match on an old
  // version is replaced by the item of the version that supersedes it.
  DOCUMENTS.forEach((doc) => {
    doc.items.forEach((item) => {
      const itemTokens = new Set(tokens(`${doc.title} ${item.text}`))
      const hits = asked.filter((word) => itemTokens.has(word)).length
      const score = asked.length === 0 ? 0 : hits / asked.length
      if (!best || score > best.score) best = { doc, item, score }
    })
  })

  if (!best || best.score < SIMILARITY_THRESHOLD) {
    return { question, text: TEXTS.advisor.abstentionBody, citation: null, abstained: true }
  }

  const chosen = best as { doc: DocumentRecord; item: DocItem; score: number }
  // When the matched document was itself superseded, the answer states that a
  // newer version exists, naming it.
  const notice = supersededNotice(chosen.doc.id)

  return {
    question,
    text: chosen.item.text,
    citation: {
      title: chosen.doc.title,
      version: chosen.doc.version,
      item: chosen.item.number,
      excerpt: chosen.item.text,
    },
    abstained: false,
    notice: notice ?? undefined,
  }
}

const SUGGESTIONS = [
  'Como a retenção na fonte nos Estados Unidos afeta o meu custo?',
  'O que muda entre custódia nominativa e custódia em nominee?',
  'Qual é o calendário de feriados da bolsa de Tóquio em 2027?',
]

export default function AdvisorPage() {
  const [question, setQuestion] = useState('')
  const [history, setHistory] = useState<Answer[]>([])
  const [error, setError] = useState<string | null>(null)
  const [llmEnabled, setLlmEnabled] = useState(false)
  const logEnd = useRef<HTMLDivElement | null>(null)

  // The flag lives in the settings collection; when it is off, no network call
  // to the provider is ever made.
  useEffect(() => {
    let active = true
    void (async () => {
      try {
        const record = await pb
          .collection('portulano_settings')
          .getFirstListItem('key = "answer_layer"')
        if (active) setLlmEnabled(record.llm_enabled === true)
      } catch {
        if (active) setLlmEnabled(false)
      }
    })()
    return () => {
      active = false
    }
  }, [])

  const telemetry = useMemo(
    () =>
      async (answer: Answer): Promise<void> => {
        try {
          await pb.collection('portulano_telemetry').create({
            question: answer.question,
            result: answer.text,
            had_citation: answer.citation !== null,
            abstained: answer.abstained,
          })
        } catch {
          setError(TEXTS.advisor.offline)
        }
      },
    [],
  )

  const ask = async (value: string): Promise<void> => {
    const clean = value.trim()
    if (!clean) return
    setQuestion('')
    setError(null)

    let answer = answerFor(clean)
    if (llmEnabled) {
      const fromModel = await answerFromModel(clean)
      answer = fromModel ?? { ...answer, notice: TEXTS.advisor.fallbackNotice }
    }

    setHistory((current) => [...current, answer])
    await telemetry(answer)
    window.setTimeout(() => logEnd.current?.scrollIntoView({ behavior: 'smooth' }), 50)
  }

  return (
    <div className="mx-auto w-full max-w-3xl px-4 py-8">
      <header className="mb-6">
        <h1 className="font-serif text-3xl text-ink">{TEXTS.advisor.title}</h1>
        <p className="mt-2 text-sm leading-relaxed text-ink-soft">{TEXTS.advisor.subtitle}</p>
      </header>

      <form
        className="flex flex-col gap-2 sm:flex-row"
        onSubmit={(event) => {
          event.preventDefault()
          void ask(question)
        }}
      >
        <label htmlFor="advisor-question" className="sr-only">
          {TEXTS.advisor.inputLabel}
        </label>
        <Input
          id="advisor-question"
          value={question}
          onChange={(event) => setQuestion(event.target.value)}
          placeholder={TEXTS.advisor.inputPlaceholder}
          className="h-11 flex-1 border-line bg-paper-deep"
        />
        <Button type="submit" className="min-h-[44px]">
          {TEXTS.advisor.send}
        </Button>
      </form>

      {history.length === 0 ? (
        <section className="mt-6 border border-line bg-paper-deep p-5">
          <h2 className="font-serif text-lg text-ink">{TEXTS.advisor.emptyTitle}</h2>
          <p className="mt-1 text-sm text-ink-soft">{TEXTS.advisor.emptyBody}</p>
          <p className="mt-4 text-[11px] uppercase tracking-[0.14em] text-ink-soft">
            {TEXTS.advisor.suggestions}
          </p>
          <div className="mt-2 grid gap-2">
            {SUGGESTIONS.map((item) => (
              <button
                key={item}
                type="button"
                onClick={() => void ask(item)}
                className="min-h-[44px] border border-line bg-paper px-3 py-2 text-left text-sm text-ink hover:border-brass"
              >
                {item}
              </button>
            ))}
          </div>
        </section>
      ) : (
        <div className="mt-6 space-y-3">
          {history.map((entry, position) => (
            <article
              key={`${entry.question}-${position}`}
              className={cn(
                'border p-4',
                entry.abstained ? 'border-slate/60 bg-paper-deep' : 'border-line bg-paper-deep',
              )}
            >
              <p className="text-[11px] uppercase tracking-[0.12em] text-ink-soft">
                {entry.question}
              </p>
              <p className="mt-2 text-sm leading-relaxed text-ink">
                {entry.abstained ? TEXTS.advisor.abstentionTitle : entry.text}
              </p>
              {entry.abstained ? (
                <p className="mt-2 text-sm leading-relaxed text-ink-soft">
                  {TEXTS.advisor.abstentionBody}
                </p>
              ) : null}
              {entry.notice ? <p className="mt-2 text-xs text-brass">{entry.notice}</p> : null}
              {llmEnabled ? (
                <p className="mt-2 text-[10px] uppercase tracking-[0.12em] text-ink-soft">
                  {TEXTS.advisor.modelLayerOn}
                </p>
              ) : null}
              {entry.citation ? (
                <div className="mt-3 border-t border-line pt-3 text-xs text-ink-soft">
                  <p className="text-[11px] uppercase tracking-[0.12em]">
                    {TEXTS.advisor.citationTitle}
                  </p>
                  <p className="mt-1 text-ink">{entry.citation.title}</p>
                  <p className="mt-1">
                    {TEXTS.advisor.citationVersion} {entry.citation.version} ·{' '}
                    {TEXTS.advisor.citationItem} {entry.citation.item}
                  </p>
                  <blockquote className="mt-2 border-l-2 border-brass pl-3 italic">
                    “{entry.citation.excerpt}”
                  </blockquote>
                </div>
              ) : null}
            </article>
          ))}
          <div ref={logEnd} />
          <Button
            type="button"
            variant="ghost"
            className="min-h-[44px] text-xs uppercase tracking-[0.12em] text-ink-soft"
            onClick={() => setHistory([])}
          >
            {TEXTS.advisor.clear}
          </Button>
        </div>
      )}

      {error ? <p className="mt-4 text-xs text-rust">{error}</p> : null}
    </div>
  )
}
