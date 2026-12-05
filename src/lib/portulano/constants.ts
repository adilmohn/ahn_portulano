/* PORTULANO — route paths and every interface text. No Portuguese string lives inside a component.
   Verbal architecture per the Documento de Identidade de Marca v1.0 (§5.4), Desafio 3:
   modules are EXTRATO and SR. INVESTIDOR. The nautical-chart metaphor stays in the brand
   narrative; the CARTA and FICHA DO ATIVO modules were removed from the product. */

export const ROUTES = {
  home: '/',
  advisor: '/sr-investidor',
  documentation: '/documentacao',
  extrato: '/extrato',
  extratoDesk: '/extrato/assessor',
  access: '/acesso-restrito',
} as const

export const TEXTS = {
  productName: 'PORTULANO',
  productTagline: 'Seu extrato, explicado em 30 segundos.',
  positioning: 'Quanto tenho, o que mudou e por quê, em 30 segundos.',

  /* Texto institucional oficial (D3). Usado integralmente na Home e na Documentação. */
  about: {
    title: 'Sobre',
    paragraphs: [
      'O nome PORTULANO vem da carta portulana, o mapa que os pilotos levavam a bordo. Não era ornamento: era instrumento de travessia. Trazia portos, rotas, correntes e baixios, e deixava em branco o que ainda não havia sido levantado.',
      'Investir fora do país é isso: navegar entre jurisdições. As praças e instituições são os portos. Os mares são os câmbios, as regras e as retenções que se atravessam entre eles.',
      'O investidor brasileiro tem hoje um pôster, não uma carta. Sabe o saldo, não sabe a taxa. Compara alíquotas de entrada e ignora o custo real de possuir por cinco anos. E, quando a resposta não existe, recebe texto confiante em vez de silêncio, porque a maioria dos assistentes foi desenhada para responder sempre.',
      'O Sr. Investidor é o navegador que percorre todos os cantos. Não busca promessa: busca carta. Cada resposta traz a conclusão, o documento, a versão e o item que a sustentam. Quando a base não alcança, o sistema declara a lacuna e indica o caminho humano, porque carta honesta admite o trecho não levantado.',
    ],
    signature: 'PORTULANO. Onde está o porto, quanto custa chegar e onde ainda não há carta.',
  },

  nav: {
    advisor: 'Sr. Investidor',
    extrato: 'Extrato',
    documentation: 'Documentação',
    restrictedAccess: 'Acesso restrito',
  },

  shell: {
    openMenu: 'Abrir menu de navegação',
    closeMenu: 'Fechar menu de navegação',
    menuTitle: 'Navegação',
    themeToLight: 'Ativar tema claro',
    themeToDark: 'Ativar tema escuro',
    skipToContent: 'Ir para o conteúdo',
    placeholder: 'Esta área será construída na próxima fase.',
    home: 'Página inicial do Portulano',
  },

  footer: {
    fictional:
      'Todos os dados desta demonstração são fictícios e existem apenas para ilustrar o método.',
    informative: 'Produto informativo. Não é recomendação de investimento e não executa operações.',
    fiscal:
      'Toda afirmação fiscal é informativa e não substitui a orientação de um profissional habilitado.',
    markLabel: 'Símbolo do Portulano',
  },

  errors: {
    boundaryTitle: 'Algo saiu do previsto',
    boundaryBody:
      'Não foi possível exibir esta área agora. Tente novamente; se o problema continuar, volte à página inicial.',
    boundaryRetry: 'Recarregar a página',
    boundaryHome: 'Voltar à página inicial',
    routeLoading: 'Carregando…',
    notFoundTitle: 'Página não encontrada',
    notFoundBody: 'O endereço informado não existe nesta demonstração.',
    notFoundAction: 'Ir para a página inicial',
  },

  states: {
    loading: 'Carregando dados…',
    errorBody: 'Tente novamente. Se o erro continuar, recarregue a página.',
    retry: 'Tentar novamente',
  },

  advisor: {
    title: 'Sr. Investidor',
    subtitle:
      'Pergunte sobre o extrato: o Sr. Investidor responde com citação da linha que sustenta a resposta, ou declara a recusa quando não há evidência.',
    offline: 'Não foi possível registrar esta pergunta na telemetria, a resposta continua válida.',
  },

  legal: {
    license: 'Proprietário: todos os direitos reservados (ver LICENCA.md)',
    demoAlias: 'https://portulano.goskip.app',
  },

  access: {
    title: 'Acesso restrito',
    subtitle: 'Área de curadoria. A demonstração pública permanece aberta sem login.',
    email: 'E-mail',
    password: 'Senha',
    signIn: 'Entrar',
    demo: 'Entrar na demonstração',
    demoHint: 'Abre o painel com uma sessão de demonstração, sem digitar credenciais.',
    signOut: 'Sair',
    error: 'Não foi possível entrar. Verifique o e-mail e a senha.',
    demoError: 'Não foi possível abrir a sessão de demonstração.',
    tabs: {
      dataset: 'Pontos do dataset',
      validator: 'Validador',
      gaps: 'Lacunas',
      metrics: 'Métricas',
      settings: 'Configurações',
    },
    tableHeaders: {
      vehicle: 'Ativo',
      country: 'País',
      institution: 'Instituição',
      class: 'Classe',
      index: 'ILP',
      status: 'Situação',
      actions: 'Ações',
    },
    metricsQuestions: 'Perguntas registradas',
    metricsAbstentions: 'Abstenções',
    metricsRate: 'Taxa de abstenção',
    metricsRateDetail: 'numerador ÷ denominador',
    metricsRecent: 'Abstenções mais recentes',
    metricsEmpty: 'Ainda não há perguntas registradas.',
    settingsTitle: 'Configurações',
    settingsLlm: 'Habilitar camada de modelo de linguagem',
    settingsThreshold: 'Limite de similaridade',
    settingsSave: 'Salvar configurações',
    settingsSaved: 'Configurações salvas.',
    settingsError: 'Não foi possível salvar as configurações.',
    restrictedWarning: 'O painel exige uma sessão. Sem sessão, esta área redireciona para o login.',
    newRecord: 'Novo registro',
    edit: 'Editar',
    remove: 'Excluir',
    save: 'Salvar',
    cancel: 'Cancelar',
    saved: 'Registro salvo com sucesso.',
    removed: 'Registro excluído.',
    writeError: 'Não foi possível concluir a operação.',
    confirmRemoveTitle: 'Excluir este registro?',
    confirmRemoveBody: 'A exclusão é definitiva nesta base de demonstração.',
    confirm: 'Confirmar exclusão',
    formTitleNew: 'Novo ponto do dataset',
    formTitleEdit: 'Editar ponto do dataset',
    loading: 'Carregando registros…',
    empty: 'Nenhum registro na base.',
    fields: {
      name: 'Nome do ativo',
      country: 'País (código)',
      city: 'Cidade',
      institution: 'Instituição',
      institutionType: 'Tipo de instituição',
      vehicleClass: 'Classe do ativo',
      iof: 'IOF (%)',
      entrySpread: 'Spread de entrada (%)',
      annualAdministration: 'Administração anual (%)',
      annualCustody: 'Custódia anual (%)',
      exitPenalty: 'Penalidade de saída (%)',
      withholding: 'Retenção na fonte (%)',
      withholdingAbsent: 'Retenção na fonte sem dado',
      withholdingAbsentHint:
        'Marque quando a retenção não tiver evidência. O índice passa a ser nulo e a ficha mostra sem dado.',
      obligations: 'Obrigações acessórias',
      undecomposed: 'Camada sem decomposição declarada',
      undecomposedHint:
        'Marque quando a praça não tiver divisão do custo por camada. A prancha desenha a camada hachurada e declara a ausência, sem estimar a divisão.',
      source: 'Fonte',
      version: 'Versão',
      date: 'Data',
    },
  },

  extrato: {
    title: 'Extrato',
    intro:
      'O extrato do seu investimento em português claro: de onde veio cada centavo, para onde foi e por que o patrimônio mudou.',
    demoNotice:
      'Demonstração com dados fictícios: três perfis de investidor (P1, P2 e P3) ao longo dos 12 meses de dez/2025 a nov/2026. Não é preciso baixar, instalar nem criar conta.',
    persona:
      'P1 aporta todo mês (e reforça o aporte no mês de queda do ativo), P2 mantém a posição parada e P3 resgata justamente num mês negativo. Os mesmos meses de mercado, três leituras diferentes do extrato.',
    profiles: {
      p1: 'P1: aporta todo mês (e reforça na queda)',
      p2: 'P2: mantém a posição',
      p3: 'P3: resgatou na queda',
    },
    activeStatement: 'Extrato em foco',
    focusBody:
      'As perguntas abaixo respondem sobre o extrato do perfil e do mês selecionados na página do extrato.',
    changeSelection: 'Escolher outro perfil ou mês no extrato',
    refusalExamples: 'Exemplos de recusa declarada',
    lineTitle: 'Lançamentos do período',
    lineCaption:
      'Cada linha é um lançamento. A primeira marca a abertura e a última, o fechamento.',
    colLine: 'Linha',
    linesLabel: 'Linhas',
    colDate: 'Data',
    colDescription: 'Lançamento',
    colType: 'Tipo',
    colSource: 'Fonte',
    colValue: 'Valor',
    highlighted: 'destacada',
    categories: {
      abertura: 'Abertura',
      aporte: 'Aporte',
      resgate: 'Resgate',
      rendimento: 'Rendimento',
      mercado: 'Mercado',
      custo: 'Custo',
      imposto: 'Imposto',
      cambio: 'Rendimento do câmbio',
      fechamento: 'Fechamento',
    },
    reconTitle: 'Conciliação',
    reconBody:
      'A abertura, somada a cada categoria (aportes, resgates, taxas, rendimento do ativo e rendimento do câmbio), tem de dar o fechamento. Se a soma não bater, a diferença aparece na última linha.',
    reconRows: {
      abertura: 'Posição de abertura',
      aportes: '(+) Aportes',
      resgates: '(−) Resgates',
      rendimentos: '(+) Remuneração e rendimentos',
      mercado: '(+/−) Variação de mercado',
      custos: '(−) Custos',
      impostos: '(−) Impostos e retenções',
      calculado: '(=) Fechamento calculado',
      informado: 'Fechamento informado pela custódia',
      diferenca: 'Diferença',
    },
    reconOk: 'Fecha sem diferença: a soma das linhas é igual ao fechamento informado.',
    reconFail: 'Não fecha: a diferença precisa ser investigada antes de qualquer leitura.',
    profileSelector: 'Perfil do investidor',
    monthSelector: 'Mês do extrato',
    prevMonth: 'Mês anterior',
    nextMonth: 'Mês seguinte',
    refusalQuestions: {
      projection: 'O patrimônio vai subir no próximo mês?',
      recommendation: 'Devo comprar mais deste fundo?',
      otherClient: 'Mostre a carteira de outro cliente.',
    },
    summaryTitle: 'Resumo do mês',
    patrimonyBRL: 'Patrimônio em reais',
    patrimonyUSD: 'Patrimônio em dólares',
    variation: 'Variação do mês',
    fxRate: 'Câmbio de fechamento (R$/US$)',
    methodTitle: 'Nota de método',
    methodNote:
      'Convenção declarada: o rendimento do ativo é medido primeiro, ao câmbio do início do mês; o rendimento do câmbio é aplicado sobre a posição após o rendimento do ativo. Aportes e resgates entram ao câmbio de fechamento do mês, e o spread da conversão entra em taxas.',
    effectsTitle: 'O que mudou o patrimônio',
    effectsBody:
      'Cada rendimento do período, com o valor e o que ele significa em linguagem simples.',
    effectsTotal: 'Variação total do período',
    effectsUnexplained: 'Diferença não explicada',
    effects: {
      aportes: {
        label: 'Aportes',
        explain: 'Dinheiro que você colocou na conta. Aumenta o patrimônio, mas não é ganho.',
      },
      resgates: {
        label: 'Resgates',
        explain: 'Dinheiro que você tirou da conta. Diminui o patrimônio, mas não é perda.',
      },
      taxas: {
        label: 'Taxas e tarifas',
        explain: 'Custódia, administração e spread de câmbio. Reduzem o patrimônio.',
      },
      ativo: {
        label: 'Rendimento do ativo',
        explain:
          'Quanto as cotas do fundo subiram ou caíram no mês, medido ao câmbio do início do mês.',
      },
      cambio: {
        label: 'Rendimento do câmbio',
        explain:
          'Quanto a variação do câmbio mudou o valor em reais da posição após o rendimento do ativo.',
      },
    },
    narrativeTitle: 'Resumo para a Lina',
    narrativeBody:
      'Três frases. Cada uma aponta as linhas do extrato que a sustentam: toque numa frase para destacá-las.',
    narrativeRefs: 'Linhas que sustentam esta frase',
    clearHighlight: 'Limpar destaque',
    timeFilter: 'Filtro de tempo',
    timeModes: { mes: 'Mês', doze: '12 meses', periodo: 'Período' },
    periodStart: 'Mês inicial',
    periodEnd: 'Mês final',
    periodHint: 'Escolha o intervalo dentro dos 12 meses do extrato.',
    periodInvalid:
      'O mês inicial precisa ser igual ou anterior ao mês final. Ajuste o período para ver a evolução.',
    dozeHint: 'Ano completo do perfil selecionado:',
    semCalculo: 'Não foi possível calcular',
    intervalYearTitle: 'Evolução dos 12 meses',
    intervalPeriodTitle: 'Evolução do período',
    intervalBody:
      'Cada mês do intervalo, com fluxos e rendimentos. A conciliação soma o intervalo: a abertura do primeiro mês, mais aportes, menos resgates e taxas, mais os rendimentos, dá o fechamento do último mês.',
    intervalSummaryOk:
      'De {inicio} a {fim}, a posição saiu de {abertura} para {fechamento}, uma variação de {variacao}. Aportes de {aportes}, resgates de {resgates}, taxas de {taxas} e rendimento total de {rendimento}.',
    intervalSummaryGap:
      'Não foi possível calcular o resumo do intervalo: o câmbio de {meses} não foi informado. Os demais meses seguem na série abaixo, e o mês com lacuna não recebe número.',
    intervalDiff:
      'A diferença acumula as diferenças declaradas pela custódia mês a mês. Cada mês também é conciliado em separado no modo Mês.',
    intervalGapMark: 'Lacuna declarada',
    seriesTitle: 'Série mensal',
    seriesCaption: 'Uma linha por mês do intervalo. Valores em reais, salvo a coluna em dólares.',
    seriesCols: {
      mes: 'Mês',
      patrimonioBRL: 'Patrimônio (R$)',
      patrimonioUSD: 'Patrimônio (US$)',
      aportes: 'Aportes',
      resgates: 'Resgates',
      taxas: 'Taxas',
      ativo: 'Rendimento do ativo',
      cambio: 'Rendimento do câmbio',
    },
    chartTitle: 'Patrimônio em reais no fim de cada mês',
    chartGap: 'sem câmbio',
    narrativa: {
      alta: 'Em {periodo}, sua posição saiu de {abertura} para {fechamento}: alta de {variacao} no patrimônio.',
      queda:
        'Em {periodo}, sua posição caiu de {abertura} para {fechamento}: queda de {variacao} no patrimônio.',
      fluxoAmbos:
        'Você colocou {aportes} e retirou {resgates}; o rendimento do ativo foi de {ativo}, o do câmbio de {cambio}, e as taxas somaram {taxas}.',
      fluxoAporte:
        'Você colocou {aportes} e não fez resgate; o rendimento do ativo foi de {ativo}, o do câmbio de {cambio}, e as taxas somaram {taxas}.',
      fluxoResgate:
        'Você não fez aporte e retirou {resgates}; o rendimento do ativo foi de {ativo}, o do câmbio de {cambio}, e as taxas somaram {taxas}.',
      parado:
        'Você não movimentou a conta no mês: a variação veio do rendimento do ativo ({ativo}) e do rendimento do câmbio ({cambio}).',
      fecha:
        'A conta fecha sem diferença: a soma das linhas bate com o fechamento informado pela custódia.',
      naoFecha: 'A conta não fecha: a diferença de {diferenca} aparece no quadro de conciliação.',
    },
    assistantTitle: 'Dúvidas sobre este extrato? Pergunte que o Sr. Investidor responde.',
    assistantBody:
      'Respostas citam o documento, a versão e o item, ou declaram abstenção quando a base não tem evidência. As linhas deste extrato também são fonte, e a recusa é sempre declarada, nunca inventada.',
    assistantInput: 'Sua pergunta sobre o extrato',
    assistantPlaceholder: 'Ex.: Quanto foi a retenção na fonte?',
    assistantSend: 'Perguntar',
    assistantSource: 'Fonte',
    assistantItem: 'Item',
    assistantVersion: 'Versão',
    assistantEmpty: 'Pergunte sobre o extrato, a retenção, a custódia ou o custo de posse.',
    assistantSuggestions: 'Perguntas de teste do desafio',
    declined: {
      projection:
        'Não é possível projetar o futuro com este extrato: ele registra apenas o que aconteceu até o fechamento do mês. Para projeções, o caminho humano é um profissional habilitado; esta é uma lacuna declarada, não uma resposta.',
      recommendation:
        'Não recomendo investimento: o Portulano explica o extrato e mede o custo de posse, não diz onde investir. Para decidir aplicações, procure um assessor habilitado.',
      otherClient:
        'Não há dado de outro cliente nesta base: ela contém apenas os perfis fictícios desta demonstração. Para consultas envolvendo terceiros, o caminho é a área restrita, com sessão autenticada.',
    },
    desk: {
      link: 'Painel do assessor',
      title: 'Painel do assessor',
      body: 'Quem atende investidores vê aqui a carteira consolidada dos três perfis, os agregados por agência e por mês, e as perguntas recebidas pelo Sr. Investidor e pelo extrato.',
      statements: 'Carteira consolidada',
      consolidatedBody:
        'Os três perfis ao longo dos 12 meses de 2026: patrimônio de fechamento, fluxo do período e a situação da conciliação de cada perfil.',
      fits: 'Fecha sem diferença',
      doesNotFit: 'Não fecha',
      allFit: 'As 36 conciliações do período (3 perfis × 12 meses) fecham sem diferença.',
      byAgency: 'Consolidado por agência',
      byMonth: 'Consolidado por mês',
      colAgency: 'Agência',
      colProfiles: 'Perfis',
      colMonth: 'Mês',
      colPatrimony: 'Patrimônio (nov/2026)',
      colPatrimonyUSD: 'Em dólares',
      colAportes: 'Aportes 12m',
      colResgates: 'Resgates 12m',
      colTaxas: 'Taxas 12m',
      questions: 'Perguntas recebidas',
      loginNeeded:
        'As perguntas recebidas ficam guardadas na área restrita. Entre com a sua conta para vê-las.',
      loginAction: 'Ir para o acesso restrito',
      accessDeniedTitle: 'Acesso negado',
      accessDenied:
        'Esta área exige registro com sessão autenticada. Sem sessão, as perguntas recebidas não são exibidas; esta é uma negativa declarada, não uma falha. A carteira consolidada permanece pública.',
      empty: 'Nenhuma pergunta registrada ainda.',
      colQuestion: 'Pergunta',
      colResult: 'Resposta',
      colStatus: 'Situação',
      answered: 'Com citação',
      abstained: 'Abstenção',
      loadError: 'Não foi possível carregar as perguntas.',
      openStatement: 'Abrir extrato',
      colOwner: 'Titular',
      colPeriod: 'Período',
      colClosing: 'Fechamento',
      colSituation: 'Situação',
      notSigned: 'Painel restrito: as perguntas recebidas exigem conta.',
    },
  },

  home: {
    open: 'Abrir',
    /* Textos náuticos originais do hero, preservados verbatim na seção Sobre da home. */
    aboutNautical: [
      'Onde está o porto, quanto custa chegar e onde ainda não há carta.',
      'A carta náutica do seu investimento no exterior. Antes de atravessar, veja onde está o porto, quanto custa e onde o mapa ainda é branco.',
    ],
    commercial:
      'Seu mês separado em rendimento do ativo, rendimento do câmbio, aportes, resgates e taxas. Cada número abre a linha do extrato que o originou. Quando o dado não basta, o sistema diz que não sabe e não inventa.',
    blockAdvisorTitle: 'SR. INVESTIDOR',
    blockAdvisorBody:
      'Perguntas respondidas com citação de documento, versão e item, ou com abstenção declarada.',
    extratoTitle: 'EXTRATO',
    extratoBody:
      'O extrato do investimento em português claro: conciliação completa, efeitos do período e um resumo em que cada frase aponta as linhas que a sustentam.',
    heroPrimary: 'Ver extrato de demonstração',
    heroSecondary: 'Perguntar ao extrato',
    heroExampleQuestion: 'Quanto foi a retenção na fonte?',
    heroProof: '3 perfis fictícios · 12 meses · totais conferidos linha a linha',
    compassPause: 'Pausar o giro da bússola',
    compassPlay: 'Girar a bússola',
    qaTitle: 'Perguntas frequentes',
    qaPause: 'Pausar a faixa de perguntas',
    qaPlay: 'Retomar a faixa de perguntas',
    qa: [
      {
        q: 'Quanto pesa a retenção na fonte nos Estados Unidos?',
        a: '30% sobre dividendos pagos a não residentes sem tratado (Guia v1.4, item 1).',
      },
      {
        q: 'Quanto a Irlanda retém?',
        a: '15% para o não residente em fundos declarados (Guia v1.4, item 2).',
      },
      {
        q: 'Custódia nominativa e nominee são a mesma coisa?',
        a: 'Não. No nominee, a instituição aparece como titular (Manual v2.1, itens 1 e 2).',
      },
      {
        q: 'O que entra no custo total de posse?',
        a: 'Entrada, administração, custódia, saída e o efeito da retenção (Nota técnica v1.0, item 1).',
      },
      {
        q: 'Qual a premissa de rendimento do índice?',
        a: '4% ao ano, aplicada sobre cinco anos (Nota técnica v1.0, item 2).',
      },
      {
        q: 'O que é a conciliação do extrato?',
        a: 'A abertura somada a cada categoria tem de dar o fechamento (Guia de leitura v1.0, item 2).',
      },
      {
        q: 'O Portulano diz onde investir?',
        a: 'Não. O Portulano mede quanto custa possuir: o porto, o custo da travessia e o trecho que ainda não tem carta.',
      },
    ],
  },

  docs: {
    title: 'Documentação',
    intro: 'Como a solução funciona, como testar, o que foi declarado e o que ainda não cobre.',
    branding: {
      sections: {
        whatIs: 'Sobre o PORTULANO',
        modules: 'Os módulos',
        vocabulary: 'Vocabulário',
        brand: 'A marca',
      },
      claim: 'Onde está o porto, quanto custa chegar e onde ainda não há carta.',
      descriptor: 'Custo de posse de investimento global',
      hierarchy:
        'O extrato diz quanto tem e o que mudou; o Sr. Investidor diz por quê, com o documento, a versão e o item que sustentam cada resposta.',
      modules: [
        {
          name: 'EXTRATO',
          body: 'O coração do produto. O extrato do investimento em português claro: conciliação que fecha, decomposição dos rendimentos do período e um resumo em que cada frase aponta as linhas do extrato que a sustentam, mais um assistente que responde com fonte e declara a recusa.',
        },
        {
          name: 'SR. INVESTIDOR',
          body: 'O personagem que responde. Também responde perguntas sobre o extrato, na mesma régua: somente com citação de documento, versão e item, ou com abstenção declarada. Nunca estimativa.',
        },
      ],
      vocabulary: [
        {
          term: 'Extrato',
          body: 'O documento que separa o mês em aportes, resgates, taxas, rendimento do ativo e rendimento do câmbio, cada número abrindo a linha que o originou.',
        },
        {
          term: 'Conciliação',
          body: 'A conferência de que a abertura, somada a cada categoria do período, dá exatamente o fechamento informado. Se não der, a diferença é declarada.',
        },
        {
          term: 'Rendimento do ativo',
          body: 'Quanto o preço do ativo subiu ou caiu no mês, medido ao câmbio do início do mês.',
        },
        {
          term: 'Rendimento do câmbio',
          body: 'Quanto a variação do câmbio mudou o valor em reais da posição após o rendimento do ativo. A ordem ativo primeiro, câmbio depois, é a convenção declarada na nota de método.',
        },
        {
          term: 'Perfil',
          body: 'Cada investidor fictício da demonstração: P1 aporta todo mês, P2 mantém a posição parada e P3 resgata parcialmente num mês negativo. São 12 meses por perfil.',
        },
        {
          term: 'Resumo rastreável',
          body: 'A narrativa em frases simples em que cada frase aponta as linhas do extrato que a sustentam.',
        },
        {
          term: 'Citação',
          body: 'Todo resposta traz o documento, a versão e o item exato que a sustenta, ou declara que não há evidência.',
        },
        {
          term: 'Abstenção',
          body: 'Quando a base não alcança, o sistema declara a lacuna e indica o caminho humano, em vez de inventar uma resposta.',
        },
      ],
      brand: [
        'O azul-tinta (#0E2238) assenta sobre pergaminho (#EFE8DA), com o ocre (#A8763E) como único acento.',
        'A tipografia é serifada nos títulos. O logotipo aparece sempre acompanhado da frase-assinatura no primeiro contato: "Onde está o porto, quanto custa chegar e onde ainda não há carta."',
        'O rodapé carrega as duas assinaturas obrigatórias: o aviso informativo e o aviso fiscal.',
        'A marca nunca usa superlativos nem rankings.',
      ],
      colors: [
        { name: 'Azul-tinta', hex: '#0E2238', token: 'hsl(var(--ink))' },
        { name: 'Pergaminho', hex: '#EFE8DA', token: 'hsl(var(--paper))' },
        { name: 'Ocre', hex: '#A8763E', token: 'hsl(var(--brass))' },
      ],
    },
    sections: {
      what: 'O que a solução faz',
      howToTest: 'Como testar',
      tech: 'Tecnologias',
      tests: 'Testes realizados',
      limits: 'Limitações declaradas',
      fictional: 'Dados fictícios',
      licenses: 'Licenças de terceiros',
      ai: 'Declaração de uso de inteligência artificial',
    },
    adherenceTitle: 'Aderência aos desafios',
    adherenceHeaders: {
      challenge: 'Desafio',
      role: 'Papel',
      requirement: 'Requisito atendido',
    },
  },
} as const
