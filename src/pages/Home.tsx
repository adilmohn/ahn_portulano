/* PORTULANO — home page: faixa de perguntas, logotipo + descritor, claim, texto comercial,
   botão da demo, módulos e Sobre institucional. Textos oficiais do D3, usados verbatim. */
import { Link } from 'react-router-dom'
import { Button } from '@/components/ui/button'
import { TEXTS, ROUTES } from '@/lib/portulano/constants'
import PortulanoMark from '@/components/portulano/PortulanoMark'
import BussolaInterativa from '@/components/portulano/BussolaInterativa'
import FaixaPerguntas from '@/components/portulano/FaixaPerguntas'

const BLOCKS = [
  { title: TEXTS.home.blockMapTitle, body: TEXTS.home.blockMapBody, to: ROUTES.map },
  { title: TEXTS.home.blockLabelTitle, body: TEXTS.home.blockLabelBody, to: ROUTES.labelIndex },
  { title: TEXTS.home.blockAdvisorTitle, body: TEXTS.home.blockAdvisorBody, to: ROUTES.advisor },
]

export default function Home() {
  return (
    <div>
      <FaixaPerguntas />

      <div className="mx-auto w-full max-w-[1200px] px-4 py-12 md:py-16">
        <div className="grid items-center gap-10 md:grid-cols-[1fr_auto]">
          {/* Logotipo com o descritor — a marca nunca aparece sozinha no primeiro contato */}
          <header className="max-w-3xl">
            <div className="flex items-center gap-3">
              <PortulanoMark size={40} variant="light" />
              <div>
                <p className="font-serif text-2xl font-semibold uppercase tracking-[0.24em] text-ink md:text-3xl">
                  {TEXTS.productName}
                </p>
                <p className="mt-0.5 text-xs uppercase tracking-[0.18em] text-ink-soft">
                  {TEXTS.productTagline}
                </p>
              </div>
            </div>

            {/* O título principal — o extrato em 30 segundos */}
            <h1 className="mt-8 border-l-2 border-brass pl-4 font-serif text-xl leading-relaxed text-ink md:text-3xl">
              {TEXTS.positioning}
            </h1>

            {/* Texto de apoio do hero */}
            <p className="mt-6 text-base leading-relaxed text-ink md:text-lg">
              {TEXTS.home.commercial}
            </p>

            {/* Dois botões lado a lado; empilhados e largura total abaixo de 480px */}
            <div className="mt-6 flex max-w-xl flex-col gap-2 max-[479px]:w-full max-[479px]:max-w-none sm:flex-row sm:items-center">
              <Button asChild className="h-12 flex-1 sm:flex-none sm:px-6">
                <Link to={ROUTES.extrato}>{TEXTS.home.heroPrimary}</Link>
              </Button>
              <Button asChild variant="outline" className="h-12 flex-1 sm:flex-none sm:px-6">
                <Link
                  to={`${ROUTES.extrato}?pergunta=${encodeURIComponent(TEXTS.home.heroExampleQuestion)}#extrato-assistente`}
                >
                  {TEXTS.home.heroSecondary}
                </Link>
              </Button>
            </div>

            {/* Faixa de prova — discreta, sem botão e sem caixa de destaque */}
            <p className="mt-4 text-xs uppercase tracking-[0.1em] text-ink-soft">
              {TEXTS.home.heroProof}
            </p>
          </header>

          <BussolaInterativa />
        </div>

        {/* Acesso aos três módulos, na ordem Carta, Rótulo, Sr. Investidor */}
        <div className="mt-10 grid gap-3 md:grid-cols-3">
          {BLOCKS.map((block) => (
            <Link
              key={block.title}
              to={block.to}
              className="group flex min-h-[180px] flex-col justify-between border border-line bg-paper-deep p-5 transition-colors hover:border-brass"
            >
              <div>
                <h2 className="font-serif text-xl uppercase tracking-[0.14em] text-ink">
                  {block.title}
                </h2>
                <p className="mt-2 text-sm leading-relaxed text-ink-soft">{block.body}</p>
              </div>
              <span className="mt-4 text-xs uppercase tracking-[0.14em] text-brass">
                {TEXTS.home.open} →
              </span>
            </Link>
          ))}
        </div>

        {/* Extrato entra depois dos três módulos, sem alterar a ordem deles */}
        <Link
          to={ROUTES.extrato}
          className="group mt-3 flex flex-col gap-2 border border-line bg-paper-deep p-5 transition-colors hover:border-brass md:flex-row md:items-center md:justify-between"
        >
          <div>
            <h2 className="font-serif text-xl uppercase tracking-[0.14em] text-ink">
              {TEXTS.home.extratoTitle}
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-ink-soft">{TEXTS.home.extratoBody}</p>
          </div>
          <span className="shrink-0 text-xs uppercase tracking-[0.14em] text-brass">
            {TEXTS.home.open} →
          </span>
        </Link>

        {/* Sobre institucional oficial (D3), verbatim e integral */}
        <section aria-labelledby="home-sobre" className="mt-12 max-w-3xl">
          <h2 id="home-sobre" className="font-serif text-xl uppercase tracking-[0.14em] text-ink">
            {TEXTS.about.title}
          </h2>
          <div className="mt-4 space-y-4 text-base leading-relaxed text-ink-soft">
            {TEXTS.home.aboutNautical.map((paragraph) => (
              <p key={paragraph.slice(0, 32)}>{paragraph}</p>
            ))}
            {TEXTS.about.paragraphs.map((paragraph) => (
              <p key={paragraph.slice(0, 32)}>{paragraph}</p>
            ))}
            <p className="border-l-2 border-brass pl-4 font-serif text-base leading-relaxed text-ink">
              {TEXTS.about.signature}
            </p>
          </div>
        </section>

        {/* As duas assinaturas obrigatórias no rodapé (§5.7) */}
        <div className="mt-12 border-t border-line pt-4">
          <p className="text-xs leading-relaxed text-ink-soft">{TEXTS.footer.informative}</p>
          <p className="mt-1 text-xs leading-relaxed text-ink-soft">{TEXTS.footer.fiscal}</p>
          <p className="mt-3 text-xs leading-relaxed text-ink-soft">{TEXTS.footer.fictional}</p>
        </div>
      </div>
    </div>
  )
}
