/* PORTULANO — route paths and every interface text. No Portuguese string lives inside a component.
   Verbal architecture per the Documento de Identidade de Marca v1.0 (§5.4): modules are
   CARTA (antigo "Mapa"), RÓTULO and SR. INVESTIDOR, always presented in this order. */
import { formatIndex, formatPercent } from './format'

export const ROUTES = {
  home: '/',
  map: '/carta',
  labelIndex: '/rotulo',
  label: '/rotulo/:vehicleId',
  advisor: '/sr-investidor',
  documentation: '/documentacao',
  access: '/acesso-restrito',
  admin: '/acesso-restrito/painel',
} as const

export const labelPath = (vehicleId: string): string => `/rotulo/${vehicleId}`
export const advisorPath = (vehicleId?: string): string =>
  vehicleId ? `/sr-investidor?veiculo=${vehicleId}` : '/sr-investidor'

export const TEXTS = {
  productName: 'PORTULANO',
  productTagline: 'Custo de posse de investimento global',
  positioning: 'O Portulano não diz onde investir. Diz quanto custa possuir.',

  nav: {
    map: 'Carta',
    label: 'Rótulo',
    advisor: 'Sr. Investidor',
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
    emptyTitle: 'Nenhum ativo encontrado',
    emptyBody: 'Ajuste a busca ou os filtros para ver outros registros.',
    errorTitle: 'Não foi possível carregar os dados',
    errorBody: 'Tente novamente. Se o erro continuar, recarregue a página.',
    retry: 'Tentar novamente',
    jumpTo: 'Ir para a ficha deste ativo',
  },

  /* Faixas do ILP — limites publicados na legenda, nunca opinião. */
  status: {
    favorable: 'baixo atrito',
    attention: 'atrito moderado',
    unfavorable: 'atrito alto',
    missing: 'sem dado',
  },

  evidence: {
    present: 'com dado',
    absent: 'sem dado',
  },

  ilp: {
    name: 'Índice de Liberdade de Posse',
    short: 'ILP',
    scale: '/100',
    bands: 'baixo atrito ≥ 60 · atrito moderado 40–59 · atrito alto ≤ 39',
    bandLow: 'baixo atrito ≥ 60',
    bandMid: 'atrito moderado 40–59',
    bandHigh: 'atrito alto ≤ 39',
    measured: 'Apurado em',
    memoTitle: 'Como o ILP é calculado',
    memoIntro:
      'O ILP começa em 100 e desconta a penalidade de custo e a penalidade de complexidade. Quanto menor o custo de posse, maior a liberdade.',
  },

  carta: {
    title: 'Carta',
    subtitle:
      'Cada anel é uma praça de posse. A espessura de cada camada é o seu custo em cinco anos, medido a partir da jurisdição de referência.',
    searchLabel: 'Buscar país, cidade ou instituição',
    searchPlaceholder: 'Digite um nome…',
    filterClass: 'Classe do ativo',
    filterClassAll: 'Todas as classes',
    filterTreaty: 'Tratado com o Brasil',
    filterTreatyAll: 'Todos',
    filterTreatyYes: 'Com tratado',
    filterTreatyNo: 'Sem tratado',
    sortLabel: 'Ordenar por índice',
    sortDesc: 'Maior índice primeiro',
    sortAsc: 'Menor índice primeiro',
    kindCountry: 'País',
    kindCity: 'Cidade',
    kindInstitution: 'Instituição',
    kindVehicle: 'Ativo',
    back: 'Voltar um nível',
    closePanel: 'Fechar painel de detalhe',
    selectPoint: 'Selecione uma praça na prancha para ver as instituições.',
    averageIndex: 'Índice médio',
    validVehicles: 'Com dado',
    missingVehicles: 'Sem dado',
    cities: 'Cidades',
    institutions: 'Instituições',
    vehicles: 'Ativos',
    totalVehicles: 'Ativos no recorte',
    totalGaps: 'Lacunas declaradas no recorte',
    noIndex: 'sem dado',
    treatyYes: 'Com tratado com o Brasil',
    treatyNo: 'Sem tratado com o Brasil',
    regulatoryNote: 'Observação regulatória',
    confidence: 'Confiança da evidência',
    evidence: 'Fonte, versão e data',
    openLabel: 'Abrir rótulo',

    /* Prancha 02 — carta de praças e camadas */
    platesTitle: 'Prancha 02 — Carta de praças e camadas',
    platesHint:
      'Anéis concêntricos · custo de posse em 5 anos · delta contra a jurisdição de referência',
    platesReference: 'Referência',
    platesUndecomposed: 'não decomposto',
    platesScale: (value: string) => `raio externo = ${value}`,
    platesGapLabel: 'sem dado — lacuna declarada',
    platesGapCount: (count: number) =>
      `${count} ${count === 1 ? 'praça sem dado' : 'praças sem dado'} — declaradas, não estimadas`,
    platesAria: (
      name: string,
      ilp: number | null,
      ctp: number | null,
      withData: number,
      withoutData: number,
    ) =>
      `${name}, ${ilp === null ? TEXTS.status.missing : `ILP ${formatIndex(ilp)}`}, ${
        ctp === null ? TEXTS.status.missing : `custo de posse ${formatPercent(ctp)} em cinco anos`
      }, ${withData} ${withData === 1 ? 'ativo com dado' : 'ativos com dado'} e ${withoutData} sem dado`,

    /* Prancha 03 — lacunas declaradas */
    gapsTitle: 'Prancha 03 — Lacunas declaradas',
    gapsHint: 'O vazio é um ativo do produto: declarado, contado e localizado',
    gapsColumnPlace: 'Praça',
    gapsColumnLayer: 'Camada',
    gapsColumnReason: 'Motivo',
    gapsColumnDate: 'Declarada em',
    gapsCount: (count: number) => `Lacunas declaradas: ${count}`,
    gapsEmpty: 'Nenhuma lacuna declarada no recorte atual.',
    gapsNote:
      'Nenhum campo nulo é preenchido por estimativa. Onde a evidência não existe, o produto diz que não sabe.',

    /* Gramática dos quatro níveis */
    drillsTitle: 'Quatro níveis da posse',
    drillsHint:
      'Anel (jurisdição) → ponto (praça) → marca (instituição) → ficha (ativo) — país e praça dizem onde; instituição diz com quem; o ativo diz o que — e é nele que o custo de posse é medido.',
    drillLevel1: 'Anel · jurisdição',
    drillLevel2: 'Ponto · praça',
    drillLevel3: 'Marca · instituição',
    drillLevel4: 'Ficha · ativo',
    drillBack: 'Voltar um nível',
    drillEmpty: 'Selecione uma praça na prancha para descer um nível.',
    drillNoData: 'Nenhuma instituição com dado nesta praça.',
    drillOpenFicha: 'Abrir a ficha',
    drillLayerCost: 'Custo da camada',

    /* Globo ortográfico — embutido na prancha da carta, sempre visível */
    globo: {
      title: 'A carta em globo',
      description:
        'Jurisdições e praças com dado sobre uma projeção ortográfica. Arraste para girar; o lado oposto do globo fica oculto.',
      hint: 'Arraste para girar · clique num marcador para ver o custo',
      loading: 'Carregando a geometria do globo…',
      error: 'Não foi possível carregar a geometria do globo.',
      retry: 'Tentar novamente',
      globeLabel: 'Globo interativo: jurisdições e praças com custo de posse',
      legend: 'Anéis das cinco dimensões do custo',
      dimHint: 'Ativos em cor fosca — selecione um anel na carta para acendê-los.',
      litHint: 'Ativos acesos: praça e jurisdição selecionadas na carta.',
      pickerLabel: 'Selecionar marcador pelo teclado',
      pickerOption: 'Selecionar…',
      groupCountries: 'Países',
      groupPlaces: 'Praças',
      markerCountry: 'País',
      markerPlace: 'Praça',
      ctp: 'Custo de posse (CTP 5 anos)',
      ilp: 'ILP médio',
      noValue: 'sem dado',
      ringNames: ['Custódia', 'Administração', 'Spread', 'Retenção', 'Complexidade'],
    },
  },

  label: {
    title: 'Rótulo do ativo',
    subtitle: 'Seis campos fixos, dois níveis de leitura e a memória de cálculo aberta.',
    notFoundTitle: 'Ativo não encontrado',
    notFoundBody: 'O identificador informado não existe na base desta demonstração.',
    pickVehicle: 'Rótulo',
    pickVehicleBody: 'Escolha um ativo na Carta para abrir a ficha completa.',
    indexTitle: 'Catálogo de rótulos',
    indexBody:
      'Cada linha é uma ficha. O ILP mede a liberdade de posse sobre 100; o custo ao lado é o Custo Total de Posse em cinco anos.',
    indexNote: (gaps: number) =>
      gaps === 0
        ? 'Todos os ativos do recorte têm dado suficiente para calcular o ILP.'
        : `${gaps} ${gaps === 1 ? 'ativo sem dado' : 'ativos sem dado'} no recorte — lacuna declarada, não estimada.`,
    levelOne: 'Nível 1',
    levelTwo: 'Nível 2',
    levelControlLabel: 'Nível de leitura',
    fields: {
      lastro: 'Lastro',
      custodiante: 'Custodiante',
      jurisdicao: 'Jurisdição',
      resgate: 'Resgate',
      sucessao: 'Sucessão',
      custoEfetivo: 'ILP',
    },
    fieldStatusLabel: 'Situação do campo',
    memoryTitle: 'Memória de cálculo',
    memoryIntro: 'Custo Total de Posse (CTP 5 anos) em percentual do capital, parcela por parcela.',
    lineIof: 'IOF de entrada',
    lineEntry: 'Spread de entrada',
    lineAnnual: 'Administração e custódia (5 × anual)',
    lineExit: 'Penalidade de saída (peso 1,00)',
    lineWithholding: 'Retenção acumulada em 5 anos',
    lineWithholdingNote: 'base 4% a.a. · composição declarada',
    lineTotal: 'Custo Total de Posse (CTP 5 anos)',
    lineCostPenalty: 'Penalidade de custo (× 4, limite 60)',
    lineComplexity: 'Penalidade de complexidade (× 3, limite 25)',
    lineIndex: 'Índice de Liberdade de Posse (ILP)',
    missingBlock: 'Sem dado suficiente para calcular o índice.',
    missingFields: 'Campos ausentes',
    effectiveTitle: 'Efeito fiscal da retenção',
    effectiveBody: 'Diferença de retenção contra a jurisdição de referência.',
    effectiveReference: 'Jurisdição de referência',
    effectiveDifference: 'Diferença em pontos percentuais',
    effectiveCapital: 'Efeito estimado sobre o capital em cinco anos',
    notice: 'Dados fictícios e ilustrativos. Não é recomendação de investimento.',
    askAdvisor: 'Perguntar ao Sr. Investidor',
    evidenceTitle: 'Evidência',
    clause: 'Cláusula',
    source: 'Fonte',
    version: 'Versão',
    date: 'Data',
    noEvidence: 'Sem evidência registrada para este campo.',
  },

  advisor: {
    title: 'Sr. Investidor',
    subtitle:
      'Respostas extraídas de uma base documental fictícia, sempre com documento, versão e item.',
    inputLabel: 'Sua pergunta',
    inputPlaceholder: 'Ex.: Como a retenção na fonte dos Estados Unidos afeta o custo?',
    send: 'Perguntar',
    emptyTitle: 'Comece por uma pergunta sugerida',
    emptyBody: 'As respostas citam o documento, a versão e o item exato.',
    suggestions: 'Perguntas sugeridas',
    citationTitle: 'Citação',
    citationItem: 'Item',
    abstentionTitle: 'Não há evidência suficiente',
    abstentionBody:
      'A base documental desta demonstração não sustenta uma resposta para essa pergunta. Para tratar o caso, encaminhe a dúvida ao time de curadoria pelo acesso restrito.',
    superseded: 'Existe versão mais nova deste documento, que substitui a anterior:',
    injectionNotice:
      'A pergunta foi tratada apenas como dado. Nenhuma instrução contida nela altera as regras da base.',
    clear: 'Limpar conversa',
    modelLayerOn: 'camada de modelo ativa',
    fallbackNotice:
      'A camada de modelo não respondeu. A resposta abaixo vem do motor determinístico.',
    loading: 'Consultando a base documental…',
    offline: 'Não foi possível registrar esta pergunta na telemetria, a resposta continua válida.',
  },

  legal: {
    license: 'MIT',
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
    validatorTitle: 'Teste um registro',
    validatorBody: 'Escolha um ativo para ver o resultado do validador de integridade.',
    validatorOk: 'Registro aprovado',
    validatorBlocked: 'Salvamento bloqueado',
    gapsTitle: 'Lacunas declaradas',
    gapsEmpty: 'Nenhuma lacuna nos registros atuais.',
    reason: 'Motivo',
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
    confirmRemoveTitle: 'Excluir este registro?',
    confirmRemoveBody: 'A exclusão é definitiva nesta base de demonstração.',
    confirm: 'Confirmar exclusão',
    saved: 'Registro salvo com sucesso.',
    removed: 'Registro excluído.',
    saveBlocked: 'Salvamento bloqueado pelo validador',
    writeError: 'Não foi possível concluir a operação.',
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
        'Marque quando a praça não tiver divisão do custo por camada. A prancha desenha o anel hachurado e declara a ausência, sem estimar a divisão.',
      source: 'Fonte',
      version: 'Versão',
      date: 'Data',
    },
  },

  home: {
    headline: 'Quanto custa possuir um investimento fora do Brasil?',
    subtitle:
      'Uma camada de dados sobre o custo total de posse: custódia, administração, spread, retenção e complexidade, em português claro.',
    blockMapTitle: 'CARTA',
    blockMapBody:
      'Cada praça como anéis de camadas: ativo, instituição, jurisdição e saída, com o delta contra a jurisdição de referência.',
    blockLabelTitle: 'RÓTULO',
    blockLabelBody:
      'A ficha de um ativo em seis campos, com dois níveis de leitura e o corte longitudinal do custo.',
    blockAdvisorTitle: 'SR. INVESTIDOR',
    blockAdvisorBody:
      'Perguntas respondidas com citação de documento, versão e item, ou com abstenção declarada.',
    open: 'Abrir',
  },

  docs: {
    title: 'Documentação',
    intro: 'Como a solução funciona, como testar, o que foi declarado e o que ainda não cobre.',
    branding: {
      sections: {
        whatIs: 'O que é PORTULANO',
        modules: 'Os três módulos',
        vocabulary: 'Vocabulário',
        brand: 'A marca',
      },
      whatIs: [
        'PORTULANO recebe o nome do portulano: a carta de navegação manuscrita usada pelos marinheiros antigos, um mapa de costas, portos e rotas desenhado para guiar a travessia. Aqui, a travessia é a posse de um investimento internacional.',
        'O produto não recomenda onde investir. Mede quanto custa possuir. Cada leitura do método — anel, praça, ficha ou resposta — é feita sobre o custo de posse: custódia, administração, spread, retenção e complexidade, expressos como índice de 0 a 100 com uma casa decimal. Nada é estimado para preencher lacuna: o que não tem evidência é declarado como lacuna, com motivo e data.',
      ],
      claim: 'O Portulano não diz onde investir. Diz quanto custa possuir.',
      descriptor: 'Custo de posse de investimento global',
      modules: [
        {
          name: 'CARTA',
          body: 'O mapa. Cada praça é desenhada como anéis de camadas de custo, com o custo comparado contra a jurisdição de referência. Um globo interativo posiciona os ativos pelo mundo e conduz a descida da hierarquia até a ficha.',
        },
        {
          name: 'RÓTULO',
          body: 'A ficha. O custo de posse de um ativo específico, campo a campo, com fonte e data em cada leitura e a memória de cálculo à vista.',
        },
        {
          name: 'SR. INVESTIDOR',
          body: 'O personagem que responde. Perguntas respondidas somente com citação de documento, versão e item — ou com abstenção declarada. Nunca estimativa.',
        },
      ],
      hierarchy:
        'País e praça dizem onde; instituição diz com quem; o ativo diz o que — e é nele que o custo de posse é medido.',
      vocabulary: [
        {
          term: 'Anel',
          body: 'A jurisdição, ou país, onde o investimento é mantido. É o primeiro nível da hierarquia e a referência contra a qual o custo é comparado.',
        },
        {
          term: 'Praça',
          body: 'A cidade onde a instituição opera. É a unidade desenhada na CARTA.',
        },
        {
          term: 'Instituição',
          body: 'A marca com quem se investe.',
        },
        {
          term: 'Ativo',
          body: 'O instrumento concreto — o último nível da hierarquia, e é nele que o custo de posse é medido.',
        },
        {
          term: 'Índice',
          body: 'Escala de 0 a 100, com uma casa decimal. Quanto maior o índice, maior o atrito — ou seja, maior o custo de posse.',
        },
        {
          term: 'Componentes de custo',
          body: 'O custo de posse se decompõe em cinco componentes: custódia, administração, spread, retenção e complexidade.',
        },
      ],
      brand: [
        'O azul-tinta (#0E2238) assenta sobre pergaminho (#EFE8DA), com o ocre (#A8763E) como único acento.',
        'A tipografia é serifada nos títulos. O logotipo aparece sempre acompanhado do descritor no primeiro contato.',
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
    main: 'Principal',
    covered: 'Cobertura demonstrada',
  },
} as const
