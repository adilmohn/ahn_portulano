/* PORTULANO — documentação técnica em formato de página pública. */
import { TEXTS } from '@/lib/portulano/constants'

const SECTIONS: Array<{ key: keyof typeof TEXTS.docs.sections; body: string }> = [
  {
    key: 'what',
    body: 'O PORTULANO apresenta o custo total de posse de investimentos internacionais em três módulos: a CARTA (cada praça como anéis de camadas, com o delta contra a jurisdição de referência), o RÓTULO (a ficha de um veículo em seis campos) e o Sr. Investidor (respostas com citação de documento, versão e item, ou abstenção declarada). O método mede custo de posse de investimento global — custódia, administração, spread, retenção e complexidade — e expressa o resultado como índice de 0 a 100 com uma casa decimal. Nada é estimado para preencher lacuna: cada campo sem evidência é declarado como lacuna, com motivo e data.',
  },
  {
    key: 'howToTest',
    body: 'Abra a CARTA, busque um país, desça até um veículo e abra o RÓTULO. Alterne entre o nível 1 e o nível 2 de leitura e confira a memória de cálculo. No Sr. Investidor, faça a pergunta de controle de abstenção — a base responde com abstenção declarada, nunca com estimativa.',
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

export default function DocumentationPage() {
  return (
    <div className="mx-auto w-full max-w-[840px] px-4 py-12 md:py-16">
      <header>
        <h1 className="font-serif text-3xl text-ink md:text-4xl">{TEXTS.docs.title}</h1>
        <p className="mt-3 max-w-2xl text-base leading-relaxed text-ink-soft">{TEXTS.docs.intro}</p>
      </header>

      <dl className="mt-10 space-y-8">
        {SECTIONS.map((section) => (
          <section key={section.key} aria-labelledby={`doc-${section.key}`}>
            <dt
              id={`doc-${section.key}`}
              className="font-serif text-lg uppercase tracking-[0.12em] text-ink"
            >
              {TEXTS.docs.sections[section.key]}
            </dt>
            <dd className="mt-2 border-t border-line pt-3 text-sm leading-relaxed text-ink-soft">
              {section.body}
            </dd>
          </section>
        ))}
      </dl>

      <p className="mt-12 border-l-2 border-brass pl-4 text-sm leading-relaxed text-ink">
        {TEXTS.footer.informative} {TEXTS.footer.fiscal}
      </p>
    </div>
  )
}
