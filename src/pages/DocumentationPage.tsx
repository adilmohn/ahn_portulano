/* PORTULANO — documentação pública: a marca e o vocabulário primeiro, o técnico depois. */
import { TEXTS } from '@/lib/portulano/constants'

const TECHNICAL_SECTIONS: Array<{ key: keyof typeof TEXTS.docs.sections; body: string }> = [
  {
    key: 'what',
    body: 'O PORTULANO apresenta o custo de posse de investimentos internacionais em quatro módulos: a CARTA (cada praça com as cinco camadas de custo, comparadas contra a jurisdição de referência), a FICHA DO ATIVO (a ficha de rastreio do custo de posse: a única visualização campo a campo, com fonte e data em cada campo, que lastreia o custo de posse de cada ativo), o Sr. Investidor (respostas com citação de documento, versão e item, ou abstenção declarada) e o EXTRATO (o período de posse reconciliado, com decomposição de efeitos e resumo rastreável). O método mede o custo de posse de investimento global — custódia, administração, spread, retenção e complexidade — e expressa o resultado como índice de 0 a 100 com uma casa decimal. Nada é estimado para preencher lacuna: cada campo sem evidência é declarado como lacuna, com motivo e data.',
  },
  {
    key: 'howToTest',
    body: 'A demonstração abre pelo botão "Abrir a demonstração — sem cadastro", na página inicial: sem download, sem instalação e sem criação de conta. No EXTRATO, confira a reconciliação (abertura + entradas − saídas = fechamento), toque em cada frase do resumo da Lina para ver as linhas que a sustentam e pergunte ao assistente algo fora da base — a recusa é declarada, nunca inventada. Na CARTA, busque um país, desça até um ativo e abra a FICHA DO ATIVO, alternando entre os dois níveis de leitura. No Sr. Investidor, faça a pergunta de controle de abstenção — a base responde com abstenção declarada, nunca com estimativa.',
  },
  {
    key: 'tech',
    body: 'Frontend em React, Vite e Tailwind CSS. Backend no Skip Cloud (PocketBase), com coleções, migrações em JavaScript e hooks de validação no servidor. A camada de modelo de linguagem é opcional e está desligada por padrão.',
  },
  {
    key: 'tests',
    body: 'Casos de conferência manual do índice documentados no README. Verificação de abstenção declarada para perguntas sem evidência. Validação de escrita bloqueada no cliente e no servidor para registro sem fonte datada.',
  },
  {
    key: 'limits',
    body: 'O dataset é pequeno e fictício. O índice é uma heurística declarada, não um cálculo contábil. Não há integração com corretoras, execução de ordens ou orientação fiscal individualizada.',
  },
  {
    key: 'fictional',
    body: 'Todas as instituições, cidades e valores são fictícios e existem apenas para demonstrar o método.',
  },
  {
    key: 'licenses',
    body: 'Código sob licença MIT. Componentes de terceiros e suas licenças estão listados no arquivo LICENSES-THIRD-PARTY.md.',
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

        {/* Os quatro módulos, na ordem oficial: CARTA, FICHA DO ATIVO, SR. INVESTIDOR, EXTRATO */}
        <section aria-labelledby="doc-brand-modules">
          <SectionHeading id="doc-brand-modules">{branding.sections.modules}</SectionHeading>
          <dd className="mt-3 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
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
