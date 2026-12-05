/* PORTULANO — assistente do extrato: responde as 12 perguntas do desafio sobre o
   extrato ativo (perfil × mês), sempre com citação da linha que sustenta a resposta,
   ou com recusa declarada para os 3 tipos proibidos. Nunca inventa resposta. */
import { TEXTS } from './constants'
import { activeStatementOf, effectsOf, formatMoney, lineNumber, reconcile } from './extrato'
import type { NarrativeSentence, ProfileId, Statement } from './extrato'

export interface StatementAnswer {
  question: string
  text: string
  /** Citação da linha que sustenta a resposta. */
  citation: {
    /** Linhas do extrato, como "L04". */
    item: string
    version: string
    title: string
  } | null
  /** Recusa declarada: projeção, recomendação ou dado de outro cliente. */
  abstained: boolean
  notice: string | null
}

type Prohibited = 'projection' | 'recommendation' | 'otherClient'

const PROHIBITED_PATTERNS: Record<Prohibited, RegExp> = {
  projection:
    /projet|previs|vai (subir|cair|ficar)|tendência|tendencia|futuro|daqui a|espera(-se)? que|estimate|crescerá|crescera|encarecer/i,
  recommendation:
    /devo (comprar|vender|aportar|resgatar)|vale a pena (comprar|vender)|recomend|melhor investimento|onde investir|compro ou vendo|sugest/i,
  otherClient:
    /outro cliente|outra pessoa|terceiro|cpf (de|do)|carteira do (joão|joao|maria)|dado de outro|senha de outro/i,
}

const PROHIBITED_NOTICES: Record<Prohibited, string> = {
  projection: TEXTS.extrato.declined.projection,
  recommendation: TEXTS.extrato.declined.recommendation,
  otherClient: TEXTS.extrato.declined.otherClient,
}

const abstention = (question: string, kind: Prohibited): StatementAnswer => ({
  question,
  text: PROHIBITED_NOTICES[kind],
  citation: null,
  abstained: true,
  notice: null,
})

const detectProhibited = (question: string): Prohibited | null => {
  if (PROHIBITED_PATTERNS.recommendation.test(question)) return 'recommendation'
  if (PROHIBITED_PATTERNS.projection.test(question)) return 'projection'
  if (PROHIBITED_PATTERNS.otherClient.test(question)) return 'otherClient'
  return null
}

interface Rule {
  /** Padrão da pergunta do investidor. */
  pattern: RegExp
  /** Texto da resposta, montado com o extrato ativo. */
  build: (statement: Statement) => { text: string; lineIds: string[] }
}

const RULES: Rule[] = [
  {
    pattern:
      /patrim[ôo]nio|quanto (tenho|vale|valei)|saldo (final|de fechamento)|fechamento|posição atual|posicao atual/i,
    build: (statement) => {
      const rec = reconcile(statement)
      return {
        text: `O patrimônio de fechamento de ${statement.month} foi de ${formatMoney(rec.informed)}. A abertura era de ${formatMoney(rec.opening)}.`,
        lineIds: [statement.lines[0].id, statement.lines[statement.lines.length - 1].id],
      }
    },
  },
  {
    pattern: /varia[çc][ãa]o|subiu|caiu|caiu? o patrim|rendeu|perdeu|ganhou|desempenho/i,
    build: (statement) => {
      const rec = reconcile(statement)
      const variation = rec.informed - rec.opening
      const direction = variation >= 0 ? 'subiu' : 'caiu'
      return {
        text: `Em ${statement.month}, o patrimônio ${direction} ${formatMoney(Math.abs(variation))} em relação à abertura: de ${formatMoney(rec.opening)} para ${formatMoney(rec.informed)}.`,
        lineIds: [statement.lines[0].id, statement.lines[statement.lines.length - 1].id],
      }
    },
  },
  {
    pattern: /aporte|dep[óo]sito|coloquei|investi no m[êe]s/i,
    build: (statement) => {
      const rec = reconcile(statement)
      const aporteLines = statement.lines.filter((line) => line.category === 'aporte')
      if (aporteLines.length === 0) {
        return {
          text: `Não houve aporte em ${statement.month}: você não movimentou a conta neste mês.`,
          lineIds: [statement.lines[0].id],
        }
      }
      return {
        text: `Os aportes de ${statement.month} somaram ${formatMoney(rec.aportes)}.`,
        lineIds: aporteLines.map((line) => line.id),
      }
    },
  },
  {
    pattern: /resgate|saque|retirei|sacou|retirada/i,
    build: (statement) => {
      const resgateLines = statement.lines.filter((line) => line.category === 'resgate')
      if (resgateLines.length === 0) {
        return {
          text: `Não houve resgate em ${statement.month}.`,
          lineIds: [statement.lines[0].id],
        }
      }
      const rec = reconcile(statement)
      return {
        text: `O resgate de ${statement.month} foi de ${formatMoney(Math.abs(rec.resgates))}.`,
        lineIds: resgateLines.map((line) => line.id),
      }
    },
  },
  {
    pattern: /c[âa]mbio|d[óo]lar|moeda estrangeira|convers/i,
    build: (statement) => {
      const rec = reconcile(statement)
      const cambioLines = statement.lines.filter((line) => line.category === 'efeito-cambio')
      return {
        text: `O rendimento do câmbio em ${statement.month} foi de ${formatMoney(rec.changeEffect)}, com o dólar saindo de R$ ${statement.fxOpen.toFixed(2).replace('.', ',')} para R$ ${statement.fxClose.toFixed(2).replace('.', ',')}. A convenção declarada: o rendimento do ativo é medido primeiro, ao câmbio de abertura do mês.`,
        lineIds: cambioLines.map((line) => line.id),
      }
    },
  },
  {
    pattern: /taxa|tarifa|custo|cust[óo]dia|administra[çc][ãa]o|spread/i,
    build: (statement) => {
      const rec = reconcile(statement)
      const taxaLines = statement.lines.filter((line) => line.category === 'taxas')
      return {
        text: `As taxas e tarifas de ${statement.month} somaram ${formatMoney(Math.abs(rec.taxas))}: custódia, administração e spread de câmbio.`,
        lineIds: taxaLines.map((line) => line.id),
      }
    },
  },
  {
    pattern:
      /rendimento do ativo|efeito do ativo|cotas (subiram|caíram)|mercado (subiu|caiu)|varia[çc][ãa]o do ativo|fundo (subiu|caiu)/i,
    build: (statement) => {
      const rec = reconcile(statement)
      const assetLines = statement.lines.filter((line) => line.category === 'efeito-ativo')
      return {
        text: `O rendimento do ativo em ${statement.month} foi de ${formatMoney(rec.assetEffect)}, medido ao câmbio de abertura do mês (convenção declarada na nota de método).`,
        lineIds: assetLines.map((line) => line.id),
      }
    },
  },
  {
    pattern: /concilia|fecha|diferen[çc]a|bate|confer/i,
    build: (statement) => {
      const rec = reconcile(statement)
      if (rec.difference === 0) {
        return {
          text: `A conciliação de ${statement.month} fecha sem diferença: a soma das linhas (${formatMoney(rec.calculated)}) é igual ao fechamento informado pela custódia.`,
          lineIds: [statement.lines[statement.lines.length - 1].id],
        }
      }
      return {
        text: `A conciliação de ${statement.month} não fecha: o calculado dá ${formatMoney(rec.calculated)}, a custódia informa ${formatMoney(rec.informed)} e a diferença é de ${formatMoney(rec.difference)}.`,
        lineIds: [statement.lines[statement.lines.length - 1].id],
      }
    },
  },
  {
    pattern: /abertura|in[íi]cio do m[êe]s|posição anterior|posicao anterior/i,
    build: (statement) => ({
      text: `A posição de abertura de ${statement.month} era de ${formatMoney(statement.lines[0].value)}.`,
      lineIds: [statement.lines[0].id],
    }),
  },
  {
    pattern: /d[óo]lares?|em usd|valor em d[óo]lar/i,
    build: (statement) => ({
      text: `Em dólares, a posição de fechamento de ${statement.month} equivale a US$ ${statement.closingUSD.toFixed(2).replace('.', ',')}, ao câmbio de fechamento de R$ ${statement.fxClose.toFixed(2).replace('.', ',')}.`,
      lineIds: [statement.lines[statement.lines.length - 1].id],
    }),
  },
  {
    pattern:
      /linhas? do extrato|lan[çc]amentos?|o que (tem|há|houve) no m[êe]s|movimenta[çc][ãa]o/i,
    build: (statement) => {
      const rec = reconcile(statement)
      return {
        text: `${statement.month} tem ${statement.lines.length} lançamentos: abertura de ${formatMoney(rec.opening)}, fluxos, rendimento do ativo (${formatMoney(rec.assetEffect)}), rendimento do câmbio (${formatMoney(rec.changeEffect)}) e taxas (${formatMoney(Math.abs(rec.taxas))}), fechando em ${formatMoney(rec.informed)}.`,
        lineIds: statement.lines.map((line) => line.id),
      }
    },
  },
  {
    pattern: /por que|motivo|origem|de onde veio|explica/i,
    build: (statement) => {
      const rec = reconcile(statement)
      const breakdown = effectsOf(statement, rec)
      const biggest = [...breakdown.effects]
        .filter((effect) => effect.value !== 0)
        .sort((a, b) => Math.abs(b.value) - Math.abs(a.value))[0]
      if (!biggest) {
        return {
          text: `Em ${statement.month} não houve variação relevante do patrimônio.`,
          lineIds: [statement.lines[0].id],
        }
      }
      return {
        text: `O maior efeito sobre o patrimônio em ${statement.month} foi ${biggest.label.toLowerCase()}: ${formatMoney(biggest.value)}. ${biggest.explain}`,
        lineIds: biggest.lineIds,
      }
    },
  },
]

/** As 12 perguntas do desafio, prontas para o botão da biblioteca. */
export const QUESTION_LIBRARY: string[] = [
  'Qual foi o patrimônio de fechamento deste mês?',
  'O patrimônio subiu ou caiu no mês, e quanto?',
  'Quanto eu aportei neste mês?',
  'Houve resgate neste mês? De quanto?',
  'Qual foi o rendimento do câmbio no mês?',
  'Quanto paguei de taxas e tarifas?',
  'Qual foi o rendimento do ativo no mês?',
  'A conciliação deste mês fecha?',
  'Qual era a posição de abertura do mês?',
  'Quanto vale a posição em dólares?',
  'Quais foram os lançamentos do mês?',
  'Por que o patrimônio mudou neste mês?',
]

const answerFromRule = (question: string, statement: Statement): StatementAnswer | null => {
  const rule = RULES.find((candidate) => candidate.pattern.test(question))
  if (!rule) return null
  const { text, lineIds } = rule.build(statement)
  return {
    question,
    text,
    citation: {
      title: statement.title,
      version: statement.version,
      item: lineIds.join(', '),
    },
    abstained: false,
    notice: null,
  }
}

/** Responde uma pergunta sobre o extrato ativo (perfil × mês). */
export const answerStatementQuestion = (
  question: string,
  profile: ProfileId,
  monthIndex: number,
): StatementAnswer => {
  const prohibited = detectProhibited(question)
  if (prohibited) return abstention(question, prohibited)

  const statement = activeStatementOf(profile, monthIndex)
  const answer = answerFromRule(question, statement)
  if (answer) return answer

  return {
    question,
    text: 'Não há evidência para esta pergunta na base do extrato ativo. Pergunte sobre patrimônio, fluxos, efeitos, taxas, câmbio ou conciliação, ou consulte a documentação. Esta é uma abstenção declarada, não uma resposta.',
    citation: null,
    abstained: true,
    notice: null,
  }
}

/** Linhas citadas por uma frase da narrativa (para a rastreabilidade frase → linha). */
export const linesOfSentence = (statement: Statement, sentence: NarrativeSentence): string[] =>
  sentence.refs.map((id) => `Linha ${lineNumber(statement, id)}`)
