# PORTULANO

**Custo de posse de investimento global.**

O PORTULANO apresenta o extrato de um investimento internacional em português claro — quanto tem, o que mudou e por quê — e diz quanto custa possuir. Produto informativo: não diz onde investir, não é recomendação e não executa operações.

## O que é

O PORTULANO é uma camada de dados sobre o custo total de possuir um investimento global. O produto tem dois módulos:

- **EXTRATO** — o coração do produto. O extrato do investimento em português claro: conciliação que fecha, decomposição dos efeitos do período e um resumo em que cada frase aponta as linhas do extrato que a sustentam — mais um assistente que responde com fonte e declara a recusa.
- **SR. INVESTIDOR** — o personagem que responde. Também responde perguntas sobre o extrato, na mesma régua: somente com citação de documento, versão e item — ou com abstenção declarada. Nunca estimativa.

Frase-assinatura: "Onde está o porto, quanto custa chegar e onde ainda não há carta."

## Método

- **Escopo:** mede o custo de POSSUIR, não o retorno esperado. O Portulano não diz onde investir; diz quanto custa possuir.
- **Rastreabilidade:** toda afirmação vem com documento, versão e item (ou com a linha do extrato que a sustenta) — ou com abstenção declarada. Quando a base não alcança, o sistema declara a lacuna e indica o caminho humano; nunca inventa resposta.
- **Conciliação:** a conferência de que o saldo inicial, somado aos aportes, menos os resgates, menos as taxas, mais o rendimento do ativo e o rendimento do câmbio, dá exatamente o fechamento informado pela custódia. Se não der, a diferença é exibida — nunca escondida.
- **Convenção de decomposição:** o rendimento do ativo é medido primeiro, ao câmbio do início do período, e o rendimento do câmbio é o residual. Exemplo publicado na tela, com 100 cotas: rendimento do ativo +R$ 250; rendimento do câmbio −R$ 210; total +R$ 40. Cada mês decomposto em cinco componentes: rendimento do ativo, rendimento do câmbio, aportes, resgates e taxas; quando o mês tem aporte ou resgate, uma nota de método junto ao resumo declara que os fluxos não contam como ganho ou perda do ativo.

## Como testar

A demonstração é pública, sem download e sem instalação: abre pelo botão "Ver extrato de demonstração" na página inicial, sem criar conta (atende ao item 9.2-A d do Edital). Roteiro sugerido:

1. **/extrato** — use os seletores de perfil (P1 aporta todo mês, P2 mantém a posição, P3 resgata parcialmente no mês de queda) e de mês (12 meses, dez/2025 a nov/2026). Confira o resumo em BRL e USD, o quadro de conciliação (saldo inicial + aportes − resgates − taxas + rendimento do ativo + rendimento do câmbio = saldo final) e a decomposição dos cinco componentes, com a convenção declarada na tela.
2. **Narrativa da Lina** — o resumo do período em três frases; clique numa frase e a tela destaca e rola até as linhas do extrato que a originaram.
3. **Lacuna declarada** — selecione P2 em maio/2026: não há cotação de câmbio informada, e a tela mostra "Não foi possível calcular" em vez de inventar número.
4. **CSVs de verdade** — os botões "Baixar movimentos (CSV)" e "Baixar cotações (CSV)" geram `movimentos.csv` e `cotacoes.csv` a partir da mesma fonte dos números exibidos; não há divergência possível entre tela e arquivo.
5. **Recusa declarada** — no assistente do próprio extrato ("Dúvidas sobre este extrato? Pergunte que o Sr. Investidor responde."), pergunte sobre projeção, recomendação de investimento ou dado de outro cliente: a recusa é declarada, nunca inventada.
6. **/sr-investidor** — a página com o MESMO motor do assistente do extrato: mesma biblioteca de perguntas, citação de fonte (documento, versão, item/linha) e abstenção declarada.
7. **/extrato/assessor** — o painel do assessor/gestor: carteira consolidada 3 perfis × 12 meses, agregados por agência e por mês, e as perguntas recebidas via telemetria. As perguntas recebidas exigem sessão autenticada; o acesso sem sessão é uma negativa declarada (registrada em telemetria), e a carteira consolidada permanece pública.

## Modelo de dados

Dados sintéticos, contabilmente exatos: 3 perfis fictícios × 12 meses (dez/2025 a nov/2026), com posições de abertura e fechamento de cada mês, câmbio de abertura e fechamento das praças, variação do ativo, fluxos (aportes, reforço de aporte e resgate) e a tarifa fixa mensal da custódia. `src/lib/portulano/extratoData.ts` é a fonte única; o builder monta os 36 extratos (3 perfis × 12 meses) a partir dela. Cada lançamento do extrato carrega data, categoria, descrição, valor e fonte. Campo sem fonte datada — como o câmbio de P2 em maio/2026 — não recebe número: vira lacuna declarada na tela, no lugar do valor.

## Validações de dado

O builder valida cada extrato antes de calculá-lo; cada violação vira uma lacuna declarada (o texto é exibido no lugar do número), nunca um cálculo silencioso:

- câmbio do mês não informado;
- linha duplicada;
- quantidade com sinal inválido (aporte negativo, resgate positivo);
- lançamento com data fora do mês do extrato;
- dupla contagem de taxa (a taxa do mês entra uma única vez na identidade de conciliação).

A conciliação confere os 36 extratos mês a mês; a diferença entre o fechamento calculado e o informado pela custódia é exibida — inclusive quando é zero, e inclusive quando a custódia informa um valor que diverge (como a diferença declarada de P3 em março/2026).

## Limitações declaradas

O dataset é pequeno e fictício (3 perfis × 12 meses). O método explica o extrato e mede custo de posse; não recomenda aplicação. Não há integração com corretoras, não há execução de ordens e não há orientação fiscal individualizada. O painel do assessor nesta demonstração exibe apenas os dados fictícios dos três perfis.

## Dados fictícios

Todos os perfis, lançamentos, valores, instituições e datas são fictícios e existem apenas para demonstrar o método.

## Uso de inteligência artificial

Ferramentas de geração de código e de texto foram usadas para escrever a aplicação, revisar textos e montar a documentação. Nenhum dado real de pessoa foi enviado a esses serviços.

## Autoria

Hacklab Glina 2026 · Desafio D-3 (Extrato que qualquer um entende).

## Licença e propriedade

Código proprietário dos autores, todos os direitos reservados. Publicado para avaliação no Hacklab Glina 2026 (D-3). Dependências de terceiros e suas licenças em THIRD-PARTY-NOTICES.md. Regime de licença/cessão conforme itens 13.1 e 13.1-A do Edital.
