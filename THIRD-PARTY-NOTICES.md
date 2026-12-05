# Avisos de terceiros — PORTULANO

Inventário das dependências declaradas no `package.json` e de suas dependências
diretas empacotadas no bundle de produção, com nome, versão, licença e link
para o aviso de licença original (item 9.2 (vi) do Edital). Todas as licenças
listadas são permissivas; nenhuma dependência empacotada está sob licença de
reciprocidade obrigatória (copyleft).

O bundle de produção importa diretamente: `react`, `react-dom`,
`react-router-dom`, `react-hook-form`, `@hookform/resolvers`, `zod`,
`pocketbase`, `lucide-react`, `class-variance-authority`, `clsx`,
`tailwind-merge` e os primitivos Radix UI listados abaixo. As demais
dependências do `package.json` são usadas apenas em tempo de desenvolvimento
ou por componentes não utilizados nesta aplicação; foram conferidas uma a uma
na tabela.

## Bundle de produção (runtime)

| Dependência                  | Versão  | Licença    | Link do aviso de licença                                                |
| ---------------------------- | ------- | ---------- | ----------------------------------------------------------------------- |
| react                        | 19.2.7  | MIT        | https://github.com/facebook/react/blob/main/LICENSE                     |
| react-dom                    | 19.2.7  | MIT        | https://github.com/facebook/react/blob/main/LICENSE                     |
| react-router-dom             | 7.18.2  | MIT        | https://github.com/remix-run/react-router/blob/main/LICENSE.md          |
| react-hook-form              | 7.80.0  | MIT        | https://github.com/react-hook-form/react-hook-form/blob/master/LICENSE  |
| @hookform/resolvers          | 5.4.0   | MIT        | https://github.com/react-hook-form/resolvers/blob/master/LICENSE        |
| zod                          | 4.6.7   | MIT        | https://github.com/colinhacks/zod/blob/main/LICENSE                     |
| pocketbase                   | 0.26.9  | MIT        | https://github.com/pocketbase/js-sdk/blob/master/LICENSE                |
| lucide-react                 | 0.577.0 | ISC        | https://github.com/lucide-icons/lucide/blob/main/LICENSE                |
| class-variance-authority     | 0.7.1   | Apache-2.0 | https://github.com/wuoui-ltd/class-variance-authority/blob/main/LICENSE |
| clsx                         | 2.1.1   | MIT        | https://github.com/lukeed/clsx/blob/main/license                        |
| tailwind-merge               | 2.6.1   | MIT        | https://github.com/dcastil/tailwind-merge/blob/main/LICENSE             |
| @radix-ui/react-accordion    | 1.2.14  | MIT        | https://github.com/radix-ui/primitives/blob/main/LICENSE                |
| @radix-ui/react-alert-dialog | 1.1.17  | MIT        | https://github.com/radix-ui/primitives/blob/main/LICENSE                |
| @radix-ui/react-dialog       | 1.1.17  | MIT        | https://github.com/radix-ui/primitives/blob/main/LICENSE                |
| @radix-ui/react-label        | 1.2.10  | MIT        | https://github.com/radix-ui/primitives/blob/main/LICENSE                |
| @radix-ui/react-slot         | 1.3.0   | MIT        | https://github.com/radix-ui/primitives/blob/main/LICENSE                |
| @radix-ui/react-switch       | 1.3.1   | MIT        | https://github.com/radix-ui/primitives/blob/main/LICENSE                |

## Demais dependências do `package.json` (não empacotadas no bundle desta aplicação, conferidas uma a uma)

| Dependência                     | Versão       | Licença   | Link do aviso de licença                                                     |
| ------------------------------- | ------------ | --------- | ---------------------------------------------------------------------------- |
| @radix-ui/react-aspect-ratio    | 1.1.10       | MIT       | https://github.com/radix-ui/primitives/blob/main/LICENSE                     |
| @radix-ui/react-avatar          | 1.2.0        | MIT       | https://github.com/radix-ui/primitives/blob/main/LICENSE                     |
| @radix-ui/react-checkbox        | 1.3.5        | MIT       | https://github.com/radix-ui/primitives/blob/main/LICENSE                     |
| @radix-ui/react-collapsible     | 1.1.14       | MIT       | https://github.com/radix-ui/primitives/blob/main/LICENSE                     |
| @radix-ui/react-context-menu    | 2.3.1        | MIT       | https://github.com/radix-ui/primitives/blob/main/LICENSE                     |
| @radix-ui/react-dropdown-menu   | 2.1.18       | MIT       | https://github.com/radix-ui/primitives/blob/main/LICENSE                     |
| @radix-ui/react-hover-card      | 1.1.17       | MIT       | https://github.com/radix-ui/primitives/blob/main/LICENSE                     |
| @radix-ui/react-menubar         | 1.1.18       | MIT       | https://github.com/radix-ui/primitives/blob/main/LICENSE                     |
| @radix-ui/react-navigation-menu | 1.2.16       | MIT       | https://github.com/radix-ui/primitives/blob/main/LICENSE                     |
| @radix-ui/react-popover         | 1.1.17       | MIT       | https://github.com/radix-ui/primitives/blob/main/LICENSE                     |
| @radix-ui/react-progress        | 1.1.10       | MIT       | https://github.com/radix-ui/primitives/blob/main/LICENSE                     |
| @radix-ui/react-radio-group     | 1.4.1        | MIT       | https://github.com/radix-ui/primitives/blob/main/LICENSE                     |
| @radix-ui/react-scroll-area     | 1.2.12       | MIT       | https://github.com/radix-ui/primitives/blob/main/LICENSE                     |
| @radix-ui/react-select          | 2.3.1        | MIT       | https://github.com/radix-ui/primitives/blob/main/LICENSE                     |
| @radix-ui/react-separator       | 1.1.10       | MIT       | https://github.com/radix-ui/primitives/blob/main/LICENSE                     |
| @radix-ui/react-slider          | 1.4.1        | MIT       | https://github.com/radix-ui/primitives/blob/main/LICENSE                     |
| @radix-ui/react-tabs            | 1.1.15       | MIT       | https://github.com/radix-ui/primitives/blob/main/LICENSE                     |
| @radix-ui/react-toast           | 1.2.17       | MIT       | https://github.com/radix-ui/primitives/blob/main/LICENSE                     |
| @radix-ui/react-toggle          | 1.1.12       | MIT       | https://github.com/radix-ui/primitives/blob/main/LICENSE                     |
| @radix-ui/react-toggle-group    | 1.1.13       | MIT       | https://github.com/radix-ui/primitives/blob/main/LICENSE                     |
| @radix-ui/react-tooltip         | 1.2.10       | MIT       | https://github.com/radix-ui/primitives/blob/main/LICENSE                     |
| @tailwindcss/aspect-ratio       | 0.4.2        | MIT       | https://github.com/tailwindlabs/tailwindcss-aspect-ratio/blob/master/LICENSE |
| caniuse-lite                    | 1.0.30001799 | CC-BY-4.0 | https://github.com/browserslist/caniuse-lite/blob/main/LICENSE               |
| cmdk                            | 1.1.1        | MIT       | https://github.com/pacocoursey/cmdk/blob/main/LICENSE                        |
| date-fns                        | 4.4.0        | MIT       | https://github.com/date-fns/date-fns/blob/main/LICENSE.md                    |
| embla-carousel-autoplay         | 8.6.0        | MIT       | https://github.com/davidjerleke/embla-carousel/blob/master/LICENSE           |
| embla-carousel-react            | 8.6.0        | MIT       | https://github.com/davidjerleke/embla-carousel/blob/master/LICENSE           |
| input-otp                       | 1.4.2        | MIT       | https://github.com/guilhermerodz/input-otp/blob/master/LICENSE               |
| next-themes                     | 0.4.6        | MIT       | https://github.com/pacocoursey/next-themes/blob/main/LICENSE                 |
| react-day-picker                | 9.14.0       | MIT       | https://github.com/gpbl/react-day-picker/blob/main/LICENSE                   |
| react-resizable-panels          | 3.0.6        | MIT       | https://github.com/bvaughn/react-resizable-panels/blob/main/LICENSE.md       |
| recharts                        | 3.8.1        | MIT       | https://github.com/recharts/recharts/blob/master/LICENSE                     |
| sonner                          | 2.0.7        | MIT       | https://github.com/emilkowalski/sonner/blob/main/LICENSE                     |
| tailwindcss-animate             | 1.0.7        | MIT       | https://github.com/jamiebuilds/tailwindcss-animate/blob/main/LICENSE         |

## Dependências de desenvolvimento

| Dependência             | Versão  | Licença    | Link do aviso de licença                                                   |
| ----------------------- | ------- | ---------- | -------------------------------------------------------------------------- |
| @tailwindcss/typography | 0.5.20  | MIT        | https://github.com/tailwindlabs/tailwindcss-typography/blob/master/LICENSE |
| @types/node             | 26.0.0  | MIT        | https://github.com/DefinitelyTyped/DefinitelyTyped/blob/master/LICENSE     |
| @types/react            | 19.2.17 | MIT        | https://github.com/DefinitelyTyped/DefinitelyTyped/blob/master/LICENSE     |
| @types/react-dom        | 19.2.3  | MIT        | https://github.com/DefinitelyTyped/DefinitelyTyped/blob/master/LICENSE     |
| @vitejs/plugin-react    | 6.0.2   | MIT        | https://github.com/vitejs/vite-plugin-react/blob/main/LICENSE              |
| autoprefixer            | 10.5.0  | MIT        | https://github.com/postcss/autoprefixer/blob/main/LICENSE                  |
| magic-string            | 0.30.21 | MIT        | https://github.com/rich-harris/magic-string/blob/master/LICENSE            |
| oxc-parser              | 0.137.0 | Apache-2.0 | https://github.com/oxc-project/oxc/blob/main/LICENSE                       |
| oxfmt                   | 0.56.0  | Apache-2.0 | https://github.com/oxc-project/oxc/blob/main/LICENSE                       |
| oxlint                  | 1.71.0  | Apache-2.0 | https://github.com/oxc-project/oxc/blob/main/LICENSE                       |
| postcss                 | 8.5.23  | MIT        | https://github.com/postcss/postcss/blob/main/LICENSE                       |
| tailwindcss             | 3.4.19  | MIT        | https://github.com/tailwindlabs/tailwindcss/blob/main/LICENSE              |
| typescript              | 6.0.3   | Apache-2.0 | https://github.com/microsoft/TypeScript/blob/main/LICENSE.txt              |
| vite                    | 8.1.6   | MIT        | https://github.com/vitejs/vite/blob/main/LICENSE                           |
