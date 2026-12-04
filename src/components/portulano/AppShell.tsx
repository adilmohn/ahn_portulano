/* PORTULANO shell — top bar, content area and footer. Rendered as the router layout. */
import { useState } from 'react'
import { Link, NavLink, Outlet, useLocation } from 'react-router-dom'
import { Menu, Moon, Sun } from 'lucide-react'
import PortulanoMark from '@/components/portulano/PortulanoMark'
import { Button } from '@/components/ui/button'
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from '@/components/ui/sheet'
import { ROUTES, TEXTS } from '@/lib/portulano/constants'
import { useTheme } from '@/lib/portulano/useTheme'
import { cn } from '@/lib/utils'

const NAV_ITEMS = [
  { to: ROUTES.map, label: TEXTS.nav.map },
  { to: ROUTES.labelIndex, label: TEXTS.nav.label },
  { to: ROUTES.advisor, label: TEXTS.nav.advisor },
  { to: ROUTES.extrato, label: TEXTS.nav.extrato },
  { to: ROUTES.documentation, label: TEXTS.nav.documentation },
]

const linkBase =
  'inline-flex min-h-[44px] items-center px-3 text-sm tracking-wide transition-colors hover:text-brass'

export default function AppShell() {
  const { theme, toggleTheme } = useTheme()
  const [menuOpen, setMenuOpen] = useState(false)
  const { pathname } = useLocation()

  const isActive = (to: string): boolean =>
    to === ROUTES.home ? pathname === '/' : pathname === to || pathname.startsWith(`${to}/`)

  return (
    <div className="portulano-contours flex min-h-dvh flex-col bg-paper text-ink">
      <a
        href="#conteudo"
        className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:z-50 focus:bg-paper-deep focus:px-4 focus:py-2"
      >
        {TEXTS.shell.skipToContent}
      </a>

      <header className="sticky top-0 z-40 border-b border-line bg-paper/95 backdrop-blur-sm">
        <div className="mx-auto flex w-full max-w-[1400px] items-center gap-2 px-4 py-1.5 md:gap-6">
          <Link
            to={ROUTES.home}
            className="flex min-h-[44px] items-center gap-2.5"
            aria-label={`${TEXTS.productName} — ${TEXTS.productTagline}`}
          >
            <PortulanoMark size={30} variant={theme === 'dark' ? 'dark' : 'light'} />
            <span className="flex flex-col">
              <span className="font-serif text-lg font-semibold uppercase tracking-[0.32em] text-ink">
                {TEXTS.productName}
              </span>
              <span className="hidden text-[10px] uppercase tracking-[0.14em] text-ink-soft md:block">
                {TEXTS.productTagline}
              </span>
            </span>
          </Link>

          <nav
            aria-label={TEXTS.shell.menuTitle}
            className="ml-2 hidden items-center gap-1 md:flex"
          >
            {NAV_ITEMS.map((item) => (
              <Link
                key={item.to}
                to={item.to}
                aria-current={isActive(item.to) ? 'page' : undefined}
                className={cn(linkBase, isActive(item.to) ? 'text-brass' : 'text-ink-soft')}
              >
                {item.label}
              </Link>
            ))}
          </nav>

          <div className="ml-auto flex items-center gap-1">
            <Link
              to={ROUTES.access}
              className={cn(
                linkBase,
                'hidden text-xs uppercase tracking-[0.14em] text-ink-soft md:inline-flex',
              )}
            >
              {TEXTS.nav.restrictedAccess}
            </Link>

            <Button
              type="button"
              variant="ghost"
              size="icon"
              onClick={toggleTheme}
              className="h-11 w-11 text-ink-soft hover:text-brass"
              aria-label={theme === 'dark' ? TEXTS.shell.themeToLight : TEXTS.shell.themeToDark}
            >
              {theme === 'dark' ? (
                <Sun aria-hidden className="h-5 w-5" />
              ) : (
                <Moon aria-hidden className="h-5 w-5" />
              )}
            </Button>

            <Sheet open={menuOpen} onOpenChange={setMenuOpen}>
              <SheetTrigger asChild>
                <Button
                  type="button"
                  variant="ghost"
                  size="icon"
                  className="h-11 w-11 text-ink-soft md:hidden"
                  aria-label={TEXTS.shell.openMenu}
                >
                  <Menu aria-hidden className="h-5 w-5" />
                </Button>
              </SheetTrigger>
              <SheetContent side="right" className="w-[86vw] max-w-xs border-line bg-paper">
                <SheetHeader>
                  <SheetTitle className="font-serif text-base uppercase tracking-[0.28em]">
                    {TEXTS.productName}
                  </SheetTitle>
                  <SheetDescription className="text-xs text-ink-soft">
                    {TEXTS.productTagline}
                  </SheetDescription>
                </SheetHeader>
                <nav aria-label={TEXTS.shell.menuTitle} className="mt-6 flex flex-col">
                  {NAV_ITEMS.map((item) => (
                    <Link
                      key={item.to}
                      to={item.to}
                      onClick={() => setMenuOpen(false)}
                      aria-current={isActive(item.to) ? 'page' : undefined}
                      className={cn(
                        'flex min-h-[48px] items-center border-b border-line text-base',
                        isActive(item.to) ? 'text-brass' : 'text-ink',
                      )}
                    >
                      {item.label}
                    </Link>
                  ))}
                  <Link
                    to={ROUTES.access}
                    onClick={() => setMenuOpen(false)}
                    className="mt-4 flex min-h-[48px] items-center text-sm uppercase tracking-[0.14em] text-ink-soft"
                  >
                    {TEXTS.nav.restrictedAccess}
                  </Link>
                </nav>
              </SheetContent>
            </Sheet>
          </div>
        </div>
      </header>

      <main id="conteudo" className="flex-1">
        <Outlet />
      </main>

      <footer className="border-t border-line bg-paper-deep/60">
        <div className="mx-auto flex w-full max-w-[1400px] flex-col gap-2 px-4 py-6 text-xs leading-relaxed text-ink-soft md:flex-row md:items-center md:justify-between">
          <div className="flex items-center gap-3">
            <PortulanoMark
              size={22}
              variant={theme === 'dark' ? 'dark' : 'light'}
              decorative={false}
            />
            <p className="max-w-xl">{TEXTS.footer.fictional}</p>
          </div>
          <div className="max-w-md md:text-right">
            <p>{TEXTS.footer.informative}</p>
            <p>{TEXTS.footer.fiscal}</p>
          </div>
        </div>
      </footer>
    </div>
  )
}
