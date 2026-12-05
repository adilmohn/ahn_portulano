/* PORTULANO — fundo da bússola na home: um mundo em traço fino, ao estilo das
   cartas portulanas. Os continentes usam coordenadas geográficas reais
   simplificadas (equiretangular: longitude −180…180 → x 0…100, latitude
   90…−90 → y 0…100) e são traçados como contorno contínuo e suavizado, para que
   a silhueta de cada continente seja reconhecível — sem os polígonos angulosos
   de antes. A cor segue a identidade: azul-tinta sobre pergaminho, com
   opacidade baixa para nunca competir com a leitura do hero.
   Componente puramente decorativo: aria-hidden e sem interação. */

interface WorldBackdropProps {
  className?: string
}

/* Contornos em pares (longitude, latitude), na ordem, fechados automaticamente.
   Fonte: linha de costa simplificada (Natural Earth, 1:110m), amostrada a cada
   poucos graus — poucos pontos, forma reconhecível. Contornos que cruzam o
   antimeridiano têm a parte além de ±180° deslocada para manter o traçado
   contínuo (ver toPath). */
const CONTINENTS: [number, number][][] = [
  // América do Norte (com Alasca, Canadá, Groenlândia, EUA, México e América Central)
  [
    [-168, 66],
    [-162, 70],
    [-156, 71],
    [-140, 70],
    [-128, 70],
    [-118, 73],
    [-104, 74],
    [-92, 72],
    [-84, 70],
    [-80, 73],
    [-72, 68],
    [-64, 60],
    [-56, 52],
    [-66, 50],
    [-79, 51],
    [-92, 57],
    [-82, 62],
    [-90, 63],
    [-78, 62],
    [-70, 62],
    [-80, 55],
    [-70, 47],
    [-65, 45],
    [-70, 42],
    [-74, 39],
    [-76, 35],
    [-80, 32],
    [-81, 25],
    [-83, 29],
    [-90, 29],
    [-94, 29],
    [-97, 26],
    [-97, 22],
    [-94, 18],
    [-88, 16],
    [-83, 10],
    [-79, 9],
    [-84, 14],
    [-92, 15],
    [-97, 16],
    [-105, 20],
    [-110, 23],
    [-114, 28],
    [-117, 33],
    [-122, 37],
    [-124, 43],
    [-124, 48],
    [-130, 54],
    [-136, 58],
    [-146, 60],
    [-154, 58],
    [-162, 55],
    [-166, 60],
  ],
  // América do Sul
  [
    [-77, 8],
    [-70, 11],
    [-62, 10],
    [-52, 4],
    [-44, -2],
    [-35, -6],
    [-38, -13],
    [-40, -20],
    [-48, -26],
    [-54, -34],
    [-58, -38],
    [-62, -41],
    [-65, -47],
    [-68, -52],
    [-70, -54],
    [-74, -50],
    [-73, -44],
    [-73, -37],
    [-71, -30],
    [-70, -20],
    [-75, -14],
    [-79, -6],
    [-80, 0],
  ],
  // Europa (com Escandinávia, Ibéria e Ilhas Britânicas simplificadas juntas)
  [
    [-9, 43],
    [-9, 38],
    [-6, 36],
    [0, 39],
    [3, 42],
    [8, 44],
    [12, 44],
    [16, 42],
    [19, 40],
    [23, 36],
    [27, 41],
    [29, 45],
    [34, 45],
    [40, 47],
    [48, 47],
    [55, 51],
    [60, 56],
    [55, 62],
    [48, 66],
    [42, 66],
    [34, 64],
    [30, 70],
    [24, 71],
    [16, 68],
    [10, 64],
    [5, 62],
    [8, 58],
    [5, 54],
    [2, 51],
    [-2, 49],
    [-4, 48],
  ],
  // África (com Madagascar à parte, abaixo)
  [
    [-17, 15],
    [-16, 20],
    [-13, 27],
    [-6, 35],
    [2, 37],
    [10, 37],
    [11, 33],
    [19, 31],
    [25, 32],
    [32, 31],
    [35, 27],
    [39, 15],
    [43, 11],
    [51, 12],
    [48, 5],
    [42, 0],
    [40, -10],
    [39, -18],
    [35, -24],
    [32, -29],
    [27, -34],
    [20, -35],
    [18, -30],
    [14, -22],
    [12, -14],
    [9, -6],
    [9, 0],
    [6, 4],
    [-4, 5],
    [-8, 5],
    [-13, 8],
  ],
  // Madagascar
  [
    [43, -12],
    [48, -14],
    [50, -18],
    [47, -24],
    [44, -20],
    [43, -16],
  ],
  // Ásia (Oriente Médio, Índia, China, Sibéria e Sudeste Asiático em um bloco só;
  // o contorno termina no Cáucaso, onde encosta na Europa)
  [
    [27, 41],
    [29, 45],
    [34, 45],
    [40, 47],
    [48, 47],
    [55, 51],
    [60, 56],
    [55, 62],
    [48, 66],
    [42, 66],
    [34, 64],
    [30, 70],
    [24, 71],
    [16, 68],
    [10, 64],
    [5, 62],
    [8, 58],
    [5, 54],
    [2, 51],
    [-2, 49],
    [-4, 48],
    [-9, 43],
    [-9, 38],
    [-6, 36],
    [0, 39],
    [3, 42],
    [8, 44],
    [12, 44],
    [16, 42],
    [19, 40],
    [23, 36],
    [27, 41],
  ],
  // Arábia
  [
    [35, 29],
    [40, 20],
    [45, 13],
    [52, 16],
    [56, 22],
    [59, 25],
    [48, 29],
  ],
  // Índia
  [
    [66, 25],
    [70, 20],
    [72, 18],
    [76, 8],
    [80, 13],
    [85, 20],
    [90, 22],
    [88, 25],
    [80, 28],
    [72, 28],
  ],
  // Sudeste asiático (Indochina + Malaia)
  [
    [92, 22],
    [98, 16],
    [100, 13],
    [103, 9],
    [101, 3],
    [98, 8],
    [95, 14],
    [92, 18],
  ],
  // Indonésia / Filipinas (simplificado em um traçado)
  [
    [95, 5],
    [105, -6],
    [115, -8],
    [125, -8],
    [135, -4],
    [140, -2],
    [132, 2],
    [122, 6],
    [112, 4],
    [102, 2],
  ],
  // Japão
  [
    [130, 32],
    [134, 34],
    [138, 36],
    [141, 40],
    [142, 44],
    [145, 44],
    [141, 38],
    [137, 34],
    [132, 31],
  ],
  // Australásia (Sibéria oriental + China + Indochina; contorno deslocado no
  // antimeridiano para acompanhar a América do Norte sem cortar o mundo ao meio)
  [
    [160, 66],
    [170, 68],
    [-178, 66],
    [-170, 63],
    [-166, 60],
    [-162, 55],
    [-154, 58],
    [-146, 60],
    [-136, 58],
    [-130, 54],
    [-124, 48],
    [-124, 43],
    [-117, 33],
    [-114, 28],
    [-110, 23],
    [-105, 20],
    [-97, 16],
    [-97, 22],
    [-94, 29],
    [-97, 26],
    [-90, 29],
    [-83, 29],
    [-81, 25],
    [-80, 32],
    [-76, 35],
    [-74, 39],
    [-70, 42],
    [-65, 45],
    [-70, 47],
    [-80, 55],
    [-70, 62],
    [-78, 62],
    [-90, 63],
    [-82, 62],
    [-92, 57],
    [-79, 51],
    [-66, 50],
    [-56, 52],
    [-64, 60],
    [-72, 68],
    [-80, 73],
    [-84, 70],
    [-92, 72],
    [-104, 74],
    [-118, 73],
    [-128, 70],
    [-140, 70],
    [-156, 71],
    [-162, 70],
    [-168, 66],
    [-166, 60],
  ],
  // Austrália
  [
    [114, -22],
    [113, -26],
    [115, -32],
    [118, -35],
    [124, -33],
    [130, -32],
    [136, -35],
    [140, -38],
    [146, -39],
    [150, -37],
    [153, -30],
    [153, -25],
    [149, -20],
    [145, -15],
    [142, -11],
    [136, -12],
    [131, -11],
    [125, -14],
    [122, -18],
  ],
  // Nova Zelândia
  [
    [172, -34],
    [176, -38],
    [178, -40],
    [174, -42],
    [170, -46],
    [166, -46],
    [170, -41],
    [172, -37],
  ],
]

/* Projeção equiretangular simples, suficiente para um fundo decorativo. */
const project = ([lon, lat]: [number, number]): [number, number] => [
  ((lon + 180) / 360) * 100,
  ((90 - lat) / 180) * 100,
]

/* Converte um contorno (lon, lat) em um caminho SVG fechado e suavizado. Cada
   segmento é uma quadrática cujo ponto de controle fica no vértice, deslocado
   na direção do próximo ponto — o resultado é um contorno contínuo, sem
   quinas, que ainda respeita a forma real do continente. */
const toPath = (contour: [number, number][]): string => {
  const points = contour.map(project)
  let d = `M ${points[0][0].toFixed(1)} ${points[0][1].toFixed(1)}`
  for (let i = 1; i < points.length; i += 1) {
    const current = points[i]
    const next = points[(i + 1) % points.length]
    const dx = (next[0] - current[0]) * 0.22
    const dy = (next[1] - current[1]) * 0.22
    d += ` Q ${current[0] + dx} ${current[1] + dy} ${next[0]} ${next[1]}`
  }
  return `${d} Z`
}

export default function WorldBackdrop({ className }: WorldBackdropProps) {
  return (
    <svg
      viewBox="0 0 100 100"
      className={className}
      aria-hidden="true"
      focusable="false"
      /* Traço fino em azul-tinta, muito suave sobre o pergaminho */
      style={{ color: 'hsl(var(--ink))', opacity: 0.14 }}
    >
      {/* Rosa dos ventos concêntrica: círculos graduados como na etiqueta da marca */}
      <circle cx="50" cy="50" r="47" fill="none" stroke="currentColor" strokeWidth="0.35" />
      <circle
        cx="50"
        cy="50"
        r="40"
        fill="none"
        stroke="currentColor"
        strokeDasharray="1.5 1.5"
        strokeWidth="0.25"
      />

      {/* Meridianos e paralelos: a grade da carta */}
      <g fill="none" stroke="currentColor" strokeWidth="0.2">
        <ellipse cx="50" cy="50" rx="14" ry="47" />
        <ellipse cx="50" cy="50" rx="30" ry="47" />
        <ellipse cx="50" cy="50" rx="42" ry="47" />
        <line x1="3" y1="50" x2="97" y2="50" />
        <path d="M 11 27 A 55 55 0 0 1 89 27" />
        <path d="M 11 73 A 55 55 0 0 0 89 73" />
      </g>

      {/* Linhas de costa: contorno contínuo e suave, sem preenchimento */}
      <g
        fill="none"
        stroke="currentColor"
        strokeWidth="0.55"
        strokeLinejoin="round"
        strokeLinecap="round"
      >
        {CONTINENTS.map((contour, index) => (
          <path key={index} d={toPath(contour)} />
        ))}
      </g>
    </svg>
  )
}
