/* PORTULANO — documentação pública: a marca e o vocabulário primeiro, o técnico depois. */
import { TEXTS } from '@/lib/portulano/constants'

const TECHNICAL_SECTIONS: Array<{ key: keyof typeof TEXTS.docs.sections; body: string }> = [
  {
    key: 'what',
    body: 'O PORTULANO apresenta o extrato do investimento em português claro. A conciliação confere que a abertura, somada a cada categoria do período (aportes, resgates, rendimento do ativo, rendimento do câmbio, custos e impostos), dá exatamente o fechamento informado pela custódia; se não der, a diferença é declarada. A decomposição de rendimentos separa o que mudou o patrimônio: rendimento do ativo, rendimento do câmbio, aportes, resgates, custos e impostos, cada um com o valor e o que significa em linguagem simples. O resumo para a Lina narra o período em três frases, e cada frase aponta as linhas do extrato que a sustentam. O assistente do extrato responde perguntas citando a linha ou o documento (com versão e item), e a recusa é declarada, nunca inventada. O Sr. Investidor responde na mesma régua, a partir de uma base documental: quando a base não alcança, o sistema declara a lacuna e encaminha ao time de curadoria.',
  },
  {
    key: 'howToTest',
    body: 'A demonstração abre pelo botão "Ver extrato de demonstração", na página inicial, sem download, sem instalação e sem criação de conta, ou diretamente pelo endereço /extrato. Confira a conciliação (a soma das linhas tem de dar o fechamento informado), toque em cada frase do resumo da Lina para ver as linhas que a sustentam e pergunte ao assistente "Quanto foi a retenção na fonte?", que a resposta cita a linha. Depois pergunte algo fora da base (por exemplo, sobre feriados de Tóquio em 2027) e a recusa é declarada, nunca inventada. No /sr-investidor, faça a pergunta de controle de abstenção e confira a citação de documento, versão e item.',
  },
  {
    key: 'tech',
    body: 'Frontend em React, Vite e Tailwind CSS. Backend no Skip Cloud (PocketBase), com coleções, migrações em JavaScript e hooks de validação no servidor. A camada de modelo de linguagem é opcional e está desligada por padrão. Fontes dos dados do extrato: src/lib/portulano/extratoData.ts é a fonte única (perfis, meses, câmbio, fluxos e lacunas declaradas); extratoBuilder.ts monta os 36 extratos a partir dele; extratoValidation.ts aponta as violações (câmbio ausente, linha duplicada, quantidade com sinal inválido, lançamento fora do mês, taxa dupla) como lacunas; extratoCsv.ts gera movimentos.csv e cotacoes.csv a partir dos mesmos extratos, e os botões de download da página Extrato entregam esses arquivos, sem digitação manual.',
  },
  {
    key: 'tests',
    body: 'Conferência da conciliação em todo mês (a soma das categorias fecha com o fechamento informado). A taxa mensal entra uma única vez na identidade: o builder declara como lacuna qualquer mês com taxa lançada mais de uma vez. Verificação de abstenção declarada para perguntas sem evidência, tanto no assistente do extrato quanto no Sr. Investidor. Validação de escrita bloqueada no cliente e no servidor para registro sem fonte datada.',
  },
  {
    key: 'limits',
    body: 'O extrato desta demonstração é único e fictício (Lina, primeiro trimestre de 2026). O método explica o extrato e mede custo de posse; não recomenda aplicação. Não há integração com corretoras, execução de ordens ou orientação fiscal individualizada.',
  },
  {
    key: 'fictional',
    body: 'Todos os lançamentos, valores, instituições e datas são fictícios e existem apenas para demonstrar o método.',
  },
  {
    key: 'licenses',
    body: 'Código proprietário dos autores, todos os direitos reservados (ver LICENCA.md). Componentes de terceiros, todos sob licenças permissivas, estão listados no arquivo THIRD-PARTY-NOTICES.md.',
  },
  {
    key: 'ai',
    body: 'Ferramentas de geração de código e de texto foram usadas para escrever a aplicação, revisar textos e montar esta documentação. Nenhum dado real de pessoa foi enviado a esses serviços.',
  },
]
const { branding } = TEXTS.docs

function SectionHeading({ id, children }: { id: string; children: string }) {
  return (
    <dt id={id} className="font-serif text-lg uppercase tracking-[0.12em] text-ink">
      {children}
    </dt>
  )
}

function Body({ children }: { children: string }) {
  return (
    <dd className="mt-2 border-t border-line pt-3 text-sm leading-relaxed text-ink-soft">
      {children}
    </dd>
  )
}

export default function DocumentationPage() {
  return (
    <div className="mx-auto w-full max-w-[840px] px-4 py-12 md:py-16">
      <header>
        <h1 className="font-serif text-3xl text-ink md:text-4xl">{TEXTS.docs.title}</h1>
        <p className="mt-3 max-w-2xl text-base leading-relaxed text-ink-soft">{TEXTS.docs.intro}</p>
        <p className="mt-3 max-w-2xl border-l-2 border-brass pl-4 font-serif text-base leading-relaxed text-ink">
          {branding.claim}
        </p>
      </header>

      <dl className="mt-10 space-y-8">
        {/* Sobre o PORTULANO — texto institucional oficial, íntegro */}
        <section aria-labelledby="doc-brand-what-is">
          <SectionHeading id="doc-brand-what-is">{branding.sections.whatIs}</SectionHeading>
          <div className="mt-2 border-t border-line pt-3">
            {TEXTS.about.paragraphs.map((paragraph) => (
              <p
                key={paragraph.slice(0, 32)}
                className="text-sm leading-relaxed text-ink-soft [&:not(:first-child)]:mt-3"
              >
                {paragraph}
              </p>
            ))}
            <p className="mt-4 border-l-2 border-brass pl-4 font-serif text-base leading-relaxed text-ink">
              {TEXTS.about.signature}
            </p>
            <p className="mt-4 text-sm leading-relaxed text-ink-soft">
              Descritor: {branding.descriptor}
            </p>
          </div>
        </section>

        {/* Os módulos atuais do produto: EXTRATO e SR. INVESTIDOR */}
        <section aria-labelledby="doc-brand-modules">
          <SectionHeading id="doc-brand-modules">{branding.sections.modules}</SectionHeading>
          <dd className="mt-3 grid gap-3 sm:grid-cols-2">
            {branding.modules.map((module) => (
              <div key={module.name} className="border-t border-line pt-3">
                <p className="font-serif text-sm uppercase tracking-[0.14em] text-ink">
                  {module.name}
                </p>
                <p className="mt-2 text-sm leading-relaxed text-ink-soft">{module.body}</p>
              </div>
            ))}
          </dd>
        </section>

        {/* Vocabulário */}
        <section aria-labelledby="doc-brand-vocabulary">
          <SectionHeading id="doc-brand-vocabulary">{branding.sections.vocabulary}</SectionHeading>
          <dd className="mt-2 border-t border-line pt-3">
            <dl className="grid gap-x-8 gap-y-4 sm:grid-cols-2">
              {branding.vocabulary.map((entry) => (
                <div key={entry.term}>
                  <dt className="font-serif text-sm text-ink">{entry.term}</dt>
                  <dd className="mt-1 text-sm leading-relaxed text-ink-soft">{entry.body}</dd>
                </div>
              ))}
            </dl>
            <p className="mt-4 border-l-2 border-brass pl-4 text-sm leading-relaxed text-ink">
              {branding.hierarchy}
            </p>
          </dd>
        </section>

        {/* A marca */}
        <section aria-labelledby="doc-brand-brand">
          <SectionHeading id="doc-brand-brand">{branding.sections.brand}</SectionHeading>
          <dd className="mt-2 border-t border-line pt-3">
            <ul className="space-y-2 text-sm leading-relaxed text-ink-soft">
              {branding.brand.map((line) => (
                <li key={line.slice(0, 32)}>{line}</li>
              ))}
            </ul>
            <ul className="mt-4 flex flex-wrap gap-3">
              {branding.colors.map((color) => (
                <li
                  key={color.hex}
                  className="flex items-center gap-2 border border-line px-3 py-2"
                >
                  <span
                    aria-hidden="true"
                    className="inline-block h-5 w-5 border border-line"
                    style={{ backgroundColor: color.hex }}
                  />
                  <span className="text-xs text-ink">
                    {color.name} <span className="text-ink-soft">{color.hex}</span>
                  </span>
                </li>
              ))}
            </ul>
            <p className="mt-4 text-sm leading-relaxed text-ink-soft">
              {TEXTS.footer.informative} {TEXTS.footer.fiscal}
            </p>
          </dd>
        </section>

        {/* Seções técnicas */}
        {TECHNICAL_SECTIONS.map((section) => (
          <section key={section.key} aria-labelledby={`doc-${section.key}`}>
            <SectionHeading id={`doc-${section.key}`}>
              {TEXTS.docs.sections[section.key]}
            </SectionHeading>
            <Body>{section.body}</Body>
          </section>
        ))}
      </dl>

      <p className="mt-12 border-l-2 border-brass pl-4 text-sm leading-relaxed text-ink">
        {TEXTS.footer.informative} {TEXTS.footer.fiscal}
      </p>
    </div>
  )
}
