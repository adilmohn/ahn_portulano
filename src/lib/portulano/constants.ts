/* PORTULANO — route paths and every interface text. No Portuguese string lives inside a component.
   Verbal architecture per the Documento de Identidade de Marca v1.0 (§5.4): modules are
   CARTA (antigo "Mapa"), FICHA DO ATIVO (antigo "Rótulo") and SR. INVESTIDOR, in this order. */
import { formatIndex, formatPercent } from './format'

export const ROUTES = {
  home: '/',
  map: '/carta',
  labelIndex: '/ficha',
  label: '/ficha/:vehicleId',
  advisor: '/sr-investidor',
  documentation: '/documentacao',
  extrato: '/extrato',
  extratoDesk: '/extrato/assessor',
  access: '/acesso-restrito',
  admin: '/acesso-restrito/painel',
} as const

export const labelPath = (vehicleId: string): string => `/ficha/${vehicleId}`
export const advisorPath = (vehicleId?: string): string =>
  vehicleId ? `/sr-investidor?veiculo=${vehicleId}` : '/sr-investidor'

export const TEXTS = {
  productName: 'PORTULANO',
  productTagline: 'Seu extrato, explicado em 30 segundos.',
  positioning: 'Quanto tenho, o que mudou e por quê — em 30 segundos.',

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
    map: 'Carta',
    label: 'Ficha do ativo',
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
      'Cada praça de posse é desenhada em camadas concêntricas. A espessura de cada camada é o seu custo em cinco anos, medido a partir da jurisdição de referência.',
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
    openLabel: 'Abrir a ficha',

    /* Prancha 02 — carta de praças e camadas */
    platesTitle: 'Prancha 02 — Carta de praças e camadas',
    platesHint:
      'Camadas concêntricas · custo de posse em 5 anos · delta contra a jurisdição de referência',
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
      'País (jurisdição) → ponto (praça) → marca (instituição) → ficha (ativo) — país e praça dizem onde; instituição diz com quem; o ativo diz o que — e é nele que o custo de posse é medido.',
    drillLevel1: 'Jurisdição · país',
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
      legend: 'Camadas das cinco dimensões do custo',
      dimHint: 'Ativos em cor fosca — selecione uma camada na carta para acendê-los.',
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
      // "Anel" aqui é termo interno da rosa dos ventos, não aparece ao usuário.
    },
  },

  label: {
    title: 'Ficha do ativo',
    subtitle: 'Seis campos fixos, dois níveis de leitura e a memória de cálculo aberta.',
    notFoundTitle: 'Ativo não encontrado',
    notFoundBody: 'O identificador informado não existe na base desta demonstração.',
    pickVehicle: 'Ficha do ativo',
    pickVehicleBody: 'Escolha um ativo na Carta para abrir a ficha completa.',
    indexTitle: 'Catálogo de fichas do ativo',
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
    evolutionTitle: 'Evolução do custo',
    evolutionNote:
      'Quanto do capital o ativo já consumiu em cada ano de posse, somando entrada, administração, custódia, saída e retenção — o mesmo custo da memória de cálculo, visto ao longo do tempo.',
    evolutionLegend: 'Custo acumulado de posse · horizonte de 5 anos',
    evolutionFinal: 'Ao fim do quinto ano',
    evolutionYear: (year: number) => `${year}º ano`,
    evolutionMissing: 'Sem dado suficiente para traçar a evolução do custo.',
    evolutionAria: (first: string, last: string) =>
      `Gráfico de linha do custo acumulado de posse em percentual do capital, do primeiro ao quinto ano. Parte em ${first} e chega a ${last} no quinto ano.`,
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
      'Demonstração com dados fictícios da investidora Lina, primeiro trimestre de 2026. Não é preciso baixar, instalar nem criar conta.',
    persona:
      'Lina não entende o extrato que recebe do banco. Esta página mostra o mesmo período de um jeito que ela consegue ler.',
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
      fechamento: 'Fechamento',
    },
    reconTitle: 'Reconciliação',
    reconBody:
      'A abertura, somada a cada categoria, tem de dar o fechamento. Se a soma não bater, a diferença aparece na última linha.',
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
    effectsTitle: 'O que mudou o patrimônio',
    effectsBody: 'Cada efeito do período, com o valor e o que ele significa em linguagem simples.',
    effectsTotal: 'Variação total do período',
    effectsUnexplained: 'Diferença não explicada',
    effects: {
      mercado: {
        label: 'Mercado',
        explain: 'Quanto o preço das cotas subiu ou caiu sem nenhum movimento seu.',
      },
      aportes: {
        label: 'Aportes',
        explain: 'Dinheiro que você colocou na conta. Aumenta o patrimônio, mas não é ganho.',
      },
      resgates: {
        label: 'Resgates',
        explain: 'Dinheiro que você tirou da conta. Diminui o patrimônio, mas não é perda.',
      },
      rendimentos: {
        label: 'Remuneração e rendimentos',
        explain: 'Juros e dividendos recebidos no período. São ganho do período.',
      },
      custos: {
        label: 'Custos',
        explain: 'Taxas de custódia, administração e câmbio. Reduzem o patrimônio.',
      },
      impostos: {
        label: 'Impostos e retenções',
        explain: 'Imposto retido na origem sobre dividendos. Reduz o que chega à sua conta.',
      },
    },
    narrativeTitle: 'Resumo para a Lina',
    narrativeBody:
      'Três frases. Cada uma aponta as linhas do extrato que a sustentam: toque numa frase para destacá-las.',
    narrativeRefs: 'Linhas que sustentam esta frase',
    clearHighlight: 'Limpar destaque',
    narrativa: {
      abertura: 'No trimestre, sua posição saiu de {abertura} para {fechamento}.',
      fluxo:
        'Você colocou {aportes} e retirou {resgates}; o restante, {restante}, veio do mercado ({mercado}) e dos rendimentos ({rendimentos}), já descontados custos e impostos de {deducoes}.',
      fecha:
        'A conta fecha sem diferença: a soma das linhas bate com o fechamento informado pela custódia.',
      naoFecha: 'A conta não fecha: a diferença de {diferenca} aparece no quadro de reconciliação.',
    },
    assistantTitle: 'Perguntas sobre este extrato',
    assistantBody:
      'Respostas citam o documento, a versão e o item, ou declaram abstenção quando a base não tem evidência. As linhas deste extrato também são fonte — e a recusa é sempre declarada, nunca inventada.',
    assistantInput: 'Sua pergunta sobre o extrato',
    assistantPlaceholder: 'Ex.: Quanto foi a retenção na fonte?',
    assistantSend: 'Perguntar',
    assistantSource: 'Fonte',
    assistantItem: 'Item',
    assistantVersion: 'Versão',
    assistantEmpty: 'Pergunte sobre o extrato, a retenção, a custódia ou o custo de posse.',
    desk: {
      link: 'Painel do assessor',
      title: 'Painel do assessor',
      body: 'Quem atende investidores vê aqui os extratos do período e as perguntas recebidas pelo Sr. Investidor e pelo extrato.',
      statements: 'Extratos',
      fits: 'Fecha sem diferença',
      doesNotFit: 'Não fecha',
      questions: 'Perguntas recebidas',
      loginNeeded:
        'As perguntas recebidas ficam guardadas na área restrita. Entre com a sua conta para vê-las.',
      loginAction: 'Ir para o acesso restrito',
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
    /* Textos náuticos originais do hero, preservados verbatim na seção Sobre da home. */
    aboutNautical: [
      'Onde está o porto, quanto custa chegar e onde ainda não há carta.',
      'A carta náutica do seu investimento no exterior. Antes de atravessar, veja onde está o porto, quanto custa e onde o mapa ainda é branco.',
    ],
    commercial:
      'Seu mês separado em efeito do ativo, efeito do câmbio, aportes, resgates e taxas. Cada número abre a linha do extrato que o originou. Quando o dado não basta, o sistema diz que não sabe — e não inventa.',
    blockMapTitle: 'CARTA',
    blockMapBody:
      'Cada praça com as cinco camadas de custo — custódia, administração, spread, retenção e complexidade — e o delta contra a jurisdição de referência.',
    blockLabelTitle: 'FICHA DO ATIVO',
    blockLabelBody:
      'A ficha de rastreio do custo de posse: a única visualização campo a campo, com fonte e data em cada campo, que lastreia o custo de posse de cada ativo.',
    blockAdvisorTitle: 'SR. INVESTIDOR',
    blockAdvisorBody:
      'Perguntas respondidas com citação de documento, versão e item, ou com abstenção declarada.',
    open: 'Abrir',
    extratoTitle: 'EXTRATO',
    extratoBody:
      'O extrato do investimento em português claro: reconciliação completa, efeitos do período e um resumo em que cada frase aponta as linhas que a sustentam.',
    demoButton: 'Abrir a demonstração — sem cadastro',
    demoHint: 'Sem download, sem instalação e sem criação de conta. Os dados são fictícios.',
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
        q: 'O que é a reconciliação do extrato?',
        a: 'A abertura somada a cada categoria tem de dar o fechamento (Guia de leitura v1.0, item 2).',
      },
      {
        q: 'O Portulano diz onde investir?',
        a: 'Não. O Portulano mede quanto custa possuir — o porto, o custo da travessia e o trecho que ainda não tem carta.',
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
        'País e praça dizem onde; instituição diz com quem; o ativo diz o que — e é nele que o custo de posse é medido.',
      modules: [
        {
          name: 'CARTA',
          body: 'O mapa. Cada praça mostra as cinco camadas de custo, comparadas contra a jurisdição de referência. Um globo interativo posiciona os ativos pelo mundo e conduz a descida até a ficha do ativo.',
        },
        {
          name: 'FICHA DO ATIVO',
          body: 'A ficha de rastreio do custo de posse. A única visualização campo a campo, com fonte e data em cada campo, que lastreia o custo de posse de cada ativo — e a memória de cálculo à vista.',
        },
        {
          name: 'SR. INVESTIDOR',
          body: 'O personagem que responde. Perguntas respondidas somente com citação de documento, versão e item — ou com abstenção declarada. Nunca estimativa.',
        },
        {
          name: 'EXTRATO',
          body: 'O extrato que qualquer um entende. Reconciliação que fecha, decomposição de efeitos e um resumo em que cada frase aponta as linhas do extrato que a sustentam.',
        },
      ],
      vocabulary: [
        {
          term: 'Jurisdição',
          body: 'O país onde o investimento é mantido. É o primeiro nível da leitura na CARTA e a referência contra a qual o custo é comparado.',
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
          body: 'O instrumento concreto — o último nível da leitura, e é nele que o custo de posse é medido.',
        },
        {
          term: 'Camada',
          body: 'Cada nível da leitura na CARTA, desenhado concêntrico na praça: ativo, instituição, jurisdição e saída. A espessura de cada camada é o seu custo em cinco anos.',
        },
        {
          term: 'Índice',
          body: 'Escala de 0 a 100, com uma casa decimal. Quanto maior o índice, menor o atrito — ou seja, menor o custo de posse.',
        },
        {
          term: 'Componentes de custo',
          body: 'O custo de posse se decompõe em cinco componentes: custódia, administração, spread, retenção e complexidade.',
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
    main: 'Principal',
    covered: 'Cobertura demonstrada',
  },
} as const
