/* ATLAS — documentation page: what it does, how to test, technologies, tests,
   limitations, fictional data, licenses, AI usage, and the adherence table. */
import { TEXTS } from '@/lib/atlas/constants'

interface Section {
  title: string
  paragraphs: string[]
}

const SECTIONS: Section[] = [
  {
    title: TEXTS.docs.sections.what,
    paragraphs: [
      'O ATLAS é uma camada de dados sobre o custo total de possuir um investimento internacional. Ele não diz onde investir: diz quanto custa possuir.',
      'Um único dataset hierárquico, em quatro níveis — país, cidade, instituição e veículo — alimenta três visões: o MAPA, o RÓTULO e o Sr. Investidor. Nenhuma delas duplica conteúdo.',
      'O Índice de Liberdade de Posse (ILP) é sempre exibido sobre 100 e calculado por um motor determinístico: mesma entrada, mesma saída, sem sorteio e sem modelo de linguagem.',
      'As faixas são publicadas na própria escala: baixo atrito ≥ 60 · atrito moderado 40–59 · atrito alto ≤ 39. Faixa sem limite publicado seria opinião.',
      'O custo de posse é sempre o Custo Total de Posse com o prazo colado — CTP 5 anos.',
    ],
  },
  {
    title: TEXTS.docs.sections.howToTest,
    paragraphs: [
      'A demonstração abre sem login. Nenhuma tela pública exige conta.',
      'No MAPA, cada praça é um conjunto de anéis concêntricos: veículo, instituição, jurisdição e saída. A espessura de cada anel é o custo daquela camada em cinco anos, e o raio externo é o custo total. O valor sob o anel é o delta contra a jurisdição de referência (Irlanda, 7,40%).',
      'Ainda no MAPA, a Prancha 03 lista as lacunas declaradas: praças sem dado aparecem com contorno tracejado, nunca com zero.',
      'No RÓTULO, alterne entre o nível 1 e o nível 2 e confira se o corte longitudinal do custo fecha no CTP mostrado no topo.',
      'No Sr. Investidor, faça a pergunta de controle sobre feriados em Tóquio: a resposta deve ser a abstenção, sem conteúdo inventado.',
      'No Acesso restrito, use o botão de entrada de demonstração, que abre o painel sem digitar credenciais.',
    ],
  },
  {
    title: TEXTS.docs.sections.tech,
    paragraphs: [
      'React com TypeScript estrito, Vite, Tailwind CSS e componentes shadcn/ui sobre Radix.',
      'React Router com rotas em carregamento tardio, Suspend e um limite de erro em português.',
      'Skip Cloud com banco integrado para telemetria e configurações, e políticas de acesso por usuário.',
      'Tipografia: Fraunces nos títulos; Inter nos dados, com algarismos tabulares.',
      'Paleta monocromática com um único acento bronze, sem sombra, sem gradiente decorativo e sem semáforo de três cores.',
    ],
  },
  {
    title: TEXTS.docs.sections.tests,
    paragraphs: [
      'Casos de conferência manual do motor: Northbridge Custody com CTP 5 anos de 11,40, penalidade de custo 45,6, penalidade de complexidade 9 e ILP 45,4 — atrito moderado.',
      'Liffey Asset Services com CTP 5 anos de 7,40, penalidade de custo 29,6, penalidade de complexidade 6 e ILP 64,4 — baixo atrito.',
      'Beacon Direct: CTP 5 anos 13,30, ILP 37,8 — atrito alto; delta de +5,90 p.p. contra a Irlanda.',
      'Caso nulo com Prairie Clearing House: ILP nulo, sem dado e retenção na fonte listada entre os campos ausentes; a praça de Chicago aparece como lacuna declarada.',
      'O validador foi exercitado com fonte vazia, data futura, retenção fora da faixa e percentual negativo.',
    ],
  },
  {
    title: TEXTS.docs.sections.limits,
    paragraphs: [
      'O dataset é pequeno e fictício: catorze veículos, dez jurisdições e treze praças.',
      'O ILP é uma heurística declarada, não um cálculo contábil nem tributário.',
      'O delta é medido contra a Irlanda, a jurisdição de referência já existente no produto — não contra uma base brasileira, que o dataset não contém.',
      'A camada de modelo de linguagem é opcional e fica desligada na demonstração pública; o motor determinístico responde sempre.',
      'Não há integração com corretoras, não há execução de ordens e não há orientação fiscal individualizada.',
    ],
  },
  {
    title: TEXTS.docs.sections.fictional,
    paragraphs: [
      'Todas as instituições, cidades, valores e documentos são fictícios e existem apenas para demonstrar o método.',
      'Nenhum dado real de pessoa foi usado, e o aviso de dados fictícios aparece no rodapé de todas as páginas públicas e nos blocos de memória de cálculo.',
    ],
  },
  {
    title: TEXTS.docs.sections.licenses,
    paragraphs: [
      'O código é distribuído sob licença MIT, declarada no arquivo LICENSE do repositório.',
      'Componentes de terceiros, todos sob licença permissiva — nenhum sob licença de reciprocidade obrigatória (copyleft), conforme a vedação do Edital 9.5 e 13.5: React (MIT), React Router (MIT), Vite (MIT), Tailwind CSS (MIT), Radix UI (MIT), shadcn/ui (MIT), lucide-react (ISC), Recharts (MIT), Zod (MIT), date-fns (MIT), PocketBase (MIT), class-variance-authority (Apache-2.0), TypeScript (Apache-2.0).',
      'Tipografias: Fraunces e Inter, ambas sob SIL Open Font License 1.1, servidas pelo Google Fonts.',
      'Dados: todos fictícios. A base geográfica de referência do antigo mapa-múndi (Natural Earth, domínio público, servida por CDN) não é mais carregada pela interface — a prancha de praças substituiu aquele bloco.',
      'A auditoria das licenças de terceiros foi executada sobre o registro npm de cada dependência declarada; o resultado está no arquivo LICENSES-THIRD-PARTY.md do repositório.',
    ],
  },
  {
    title: TEXTS.docs.sections.ai,
    paragraphs: [
      'Ferramentas de geração de código e de texto foram usadas para escrever a aplicação, revisar textos e montar a documentação.',
      'Nenhum dado real de pessoa foi enviado a esses serviços.',
      'A camada de modelo de linguagem do produto, quando ligada por configuração, responde apenas sobre a base documental fictícia e nunca fora dela.',
    ],
  },
]

const ADHERENCE = [
  {
    challenge: 'Desafio 07 — Compliance que fala português',
    role: TEXTS.docs.main,
    requirement:
      'Resposta em português simples com citação de documento, versão e item, e abstenção declarada quando não há evidência.',
  },
  {
    challenge: 'Desafio 02',
    role: TEXTS.docs.covered,
    requirement:
      'O motor de custo converte cada parcela em percentual do capital, incluindo o efeito de entrada.',
  },
  {
    challenge: 'Desafio 03',
    role: TEXTS.docs.covered,
    requirement:
      'A memória de cálculo separa efeito de custo, efeito de retenção e efeito de complexidade, e o corte longitudinal mostra as mesmas parcelas como estratos.',
  },
  {
    challenge: 'Desafio 05',
    role: TEXTS.docs.covered,
    requirement: 'O RÓTULO explica em duas camadas o que é a cota ou a ação que a pessoa possui.',
  },
  {
    challenge: 'Desafio 06',
    role: TEXTS.docs.covered,
    requirement:
      'O campo de sucessão descreve o caminho documental do inventário e do reconhecimento no exterior.',
  },
]

export default function DocumentationPage() {
  return (
    <div className="mx-auto w-full max-w-3xl px-4 py-10">
      <h1 className="font-serif text-3xl text-ink md:text-4xl">{TEXTS.docs.title}</h1>
      <p className="mt-3 text-sm leading-relaxed text-ink-soft">{TEXTS.docs.intro}</p>

      {SECTIONS.map((section) => (
        <section key={section.title} className="mt-8 border-t border-line pt-5">
          <h2 className="font-serif text-xl text-ink">{section.title}</h2>
          {section.paragraphs.map((paragraph) => (
            <p key={paragraph} className="mt-2 text-sm leading-relaxed text-ink-soft">
              {paragraph}
            </p>
          ))}
        </section>
      ))}

      <section className="mt-8 border-t border-line pt-5">
        <h2 className="font-serif text-xl text-ink">{TEXTS.docs.adherenceTitle}</h2>
        <div className="mt-3 overflow-x-auto">
          <table className="w-full min-w-[520px] border-collapse text-left text-sm">
            <thead>
              <tr className="border-b border-line">
                <th
                  scope="col"
                  className="py-2 pr-4 text-[11px] uppercase tracking-[0.12em] text-ink-soft"
                >
                  {TEXTS.docs.adherenceHeaders.challenge}
                </th>
                <th
                  scope="col"
                  className="py-2 pr-4 text-[11px] uppercase tracking-[0.12em] text-ink-soft"
                >
                  {TEXTS.docs.adherenceHeaders.role}
                </th>
                <th
                  scope="col"
                  className="py-2 text-[11px] uppercase tracking-[0.12em] text-ink-soft"
                >
                  {TEXTS.docs.adherenceHeaders.requirement}
                </th>
              </tr>
            </thead>
            <tbody>
              {ADHERENCE.map((row) => (
                <tr key={row.challenge} className="border-b border-line align-top">
                  <td className="py-3 pr-4 text-ink">{row.challenge}</td>
                  <td className="py-3 pr-4 text-xs uppercase tracking-[0.1em] text-brass">
                    {row.role}
                  </td>
                  <td className="py-3 text-ink-soft">{row.requirement}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  )
}
