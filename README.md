# ATLAS — Atlas de Custos de Investimento Global

## O que é

O ATLAS é uma camada de dados sobre o custo total de possuir um investimento internacional. Ele não diz onde investir: diz quanto custa possuir. A mesma base hierárquica, com país, cidade, instituição e veículo, alimenta três visões: o MAPA, o RÓTULO e o Sr. Investidor.

## Desafio principal

Desafio 07 — Compliance que fala português. A solução entrega resposta em português simples, com citação de documento, versão e item, e com abstenção declarada quando não há evidência.

## Cobertura de desafios secundários

- Desafio 02 — o motor de custo converte cada parcela em percentual do capital, incluindo o efeito de entrada.
- Desafio 03 — a memória de cálculo separa efeito de custo, efeito de retenção e efeito de complexidade.
- Desafio 05 — o RÓTULO explica em duas camadas o que é a cota ou a ação que a pessoa possui.
- Desafio 06 — o campo de sucessão descreve o caminho documental do inventário e do reconhecimento no exterior.

## Como testar

Abra a demo pública sem criar conta. No MAPA, busque um país, abra uma instituição e depois um veículo. No RÓTULO, alterne entre o nível 1 e o nível 2 e confira a memória de cálculo. No Sr. Investidor, faça a pergunta de controle de abstenção (feriados em Tóquio) e observe a mensagem de insuficiência de evidência. No Acesso restrito, use o botão de entrada de demonstração.

## Modelo de dados

Quatro níveis: país, cidade, instituição e veículo. Cada veículo guarda classe, iof, spread de entrada, administração anual, custódia anual, penalidade de saída, retenção na fonte e número de obrigações acessórias, sempre com fonte, versão e data. Campo sem fonte datada recebe índice nulo e é exibido como sem dado.

## Índice de Fricção

Some o iof, o spread de entrada, cinco vezes a soma da administração e da custódia anuais, a penalidade de saída e cinco vezes a retenção multiplicada pela premissa de rendimento de quatro por cento ao ano. Multiplique esse total por quatro e limite a sessenta pontos para obter a penalidade de custo. Multiplique o número de obrigações acessórias por três e limite a vinte e cinco pontos para obter a penalidade de complexidade. O índice é cem menos as duas penalidades, entre zero e cem.

Dois casos de conferência manual:

- Northbridge Custody: custo total 11,40, penalidade de custo 45,60, complexidade 9, índice **45,4**, desfavorável.
- Liffey Asset Services: custo total 7,40, penalidade de custo 29,60, complexidade 6, índice **64,4**, atenção.
- Prairie Clearing House: retenção nula, índice nulo, campo ausente listado.

## Camada de modelo de linguagem

Opcional e desligada por padrão. A demo pública opera no modo determinístico; a flag fica em Configurações, no painel restrito. Nenhum item da interface depende do modelo estar disponível.

## Limitações declaradas

O dataset é pequeno e fictício. O índice é uma heurística declarada, não um cálculo contábil. Não há integração com corretoras, não há execução de ordens e não há orientação fiscal individualizada.

## Dados fictícios

Todas as instituições, cidades e valores são fictícios e existem apenas para demonstrar o método.

## Uso de inteligência artificial

Ferramentas de geração de código e de texto foram usadas para escrever a aplicação, revisar textos e montar a documentação. Nenhum dado real de pessoa foi enviado a esses serviços.

## Licenças

Código sob licença aberta indicada no arquivo de licença. Componentes de terceiros e suas licenças estão listados na página de documentação.

## Autoria

Hacklab Glina 2026 · Desafio 07.
