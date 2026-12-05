# PORTULANO — Onde está o porto, quanto custa chegar e onde ainda não há carta.

## O que é

O PORTULANO é uma camada de dados sobre o custo total de possuir um investimento internacional. A mesma base hierárquica, com país, cidade, instituição e veículo, alimenta três módulos: a CARTA, a FICHA DO ATIVO e o Sr. Investidor.

Frase-assinatura: "Onde está o porto, quanto custa chegar e onde ainda não há carta."

## Método

- Escopo: mede o custo de POSSUIR, não o retorno esperado.
- Índice comparável de 0 a 100, exibido sempre com uma casa decimal, e delta sempre contra uma jurisdição de referência declarada (Irlanda).
- Rastreabilidade: toda afirmação fiscal é informativa e vem com documento, versão e item — ou com abstenção declarada.
- Os cinco componentes do custo: custódia, administração, spread, retenção na fonte e complexidade.

## Como testar

Abra a demo pública sem criar conta. Na CARTA, busque um país, abra uma instituição e depois um veículo. Na FICHA DO ATIVO, alterne entre o nível 1 e o nível 2 e confira a memória de cálculo. No Sr. Investidor, faça a pergunta de controle de abstenção (feriados em Tóquio) e observe a mensagem de insuficiência de evidência. No Acesso restrito, use o botão de entrada de demonstração.

## Modelo de dados

Quatro níveis: país, cidade, instituição e veículo. Cada veículo guarda classe, iof, spread de entrada, administração anual, custódia anual, penalidade de saída, retenção na fonte e número de obrigações acessórias, sempre com fonte, versão e data. Campo sem fonte datada recebe índice nulo e é exibido como sem dado.

## Índice

Some o iof, o spread de entrada, cinco vezes a soma da administração e da custódia anuais, a penalidade de saída e cinco vezes a retenção multiplicada pela premissa de rendimento de quatro por cento ao ano. Multiplique esse total por quatro e limite a sessenta pontos para obter a penalidade de custo. Multiplique o número de obrigações acessórias por três e limite a vinte e cinco pontos para obter a penalidade de complexidade. O índice é cem menos as duas penalidades, entre zero e cem.

Dois casos de conferência manual:

- Northbridge Custody: custo total 11,40, penalidade de custo 45,60, complexidade 9, índice **45,4**, atrito alto.
- Liffey Asset Services: custo total 7,40, penalidade de custo 29,60, complexidade 6, índice **64,4**, baixo atrito.
- Prairie Clearing House: retenção nula, índice nulo, campo ausente listado.

## Camada de modelo de linguagem

Opcional e desligada por padrão. A demo pública opera no modo determinístico; a flag fica em Configurações, no painel restrito. Nenhum item da interface depende do modelo estar disponível.

## Limitações declaradas

O dataset é pequeno e fictício. O índice é uma heurística declarada, não um cálculo contábil. Não há integração com corretoras, não há execução de ordens e não há orientação fiscal individualizada.

## Dados fictícios

Todas as instituições, cidades e valores são fictícios e existem apenas para demonstrar o método.

## Uso de inteligência artificial

Ferramentas de geração de código e de texto foram usadas para escrever a aplicação, revisar textos e montar a documentação. Nenhum dado real de pessoa foi enviado a esses serviços.

## Autoria

Hacklab Glina 2026 · Desafio 07.

## Licença e propriedade

Código proprietário dos autores, todos os direitos reservados. Publicado para avaliação no Hacklab Glina 2026 (D-3). Dependências de terceiros e suas licenças em THIRD-PARTY-NOTICES.md. Regime de licença/cessão conforme itens 13.1 e 13.1-A do Edital.
