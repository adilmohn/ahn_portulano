/* PORTULANO — fundo da bússola na home: um mundo em traço fino, ao estilo das
   cartas portulanas (linha de costa, meridianos e paralelos), desenhado em SVG
   inline para não pesar o bundle. A cor segue a identidade: azul-tinta sobre
   pergaminho, com opacidade baixa para nunca competir com a leitura do hero.
   Componente puramente decorativo: aria-hidden e sem interação. */

interface WorldBackdropProps {
  className?: string
}

/* Continentes simplificados, em pares (x, y) numa grade 0–100, traçados como
   polilinhas fechadas — só contorno, sem preenchimento, como na etiqueta. */
const CONTINENTS: [number, number][][] = [
  // América do Norte
  [
    [8, 22],
    [16, 16],
    [26, 14],
    [30, 18],
    [27, 24],
    [30, 28],
    [26, 34],
    [22, 33],
    [20, 38],
    [16, 36],
    [12, 30],
    [8, 27],
  ],
  // Groenlândia
  [
    [34, 8],
    [40, 6],
    [43, 11],
    [38, 15],
    [33, 13],
  ],
  // América do Sul
  [
    [28, 44],
    [33, 42],
    [37, 48],
    [36, 56],
    [32, 66],
    [29, 72],
    [27, 66],
    [26, 56],
    [25, 48],
  ],
  // Europa
  [
    [48, 14],
    [54, 10],
    [60, 12],
    [63, 17],
    [58, 20],
    [52, 21],
    [48, 19],
  ],
  // África
  [
    [48, 26],
    [56, 24],
    [62, 28],
    [63, 36],
    [58, 46],
    [54, 54],
    [51, 52],
    [48, 42],
    [46, 32],
  ],
  // Ásia
  [
    [64, 10],
    [74, 8],
    [84, 12],
    [90, 18],
    [86, 26],
    [78, 28],
    [72, 24],
    [66, 22],
    [63, 16],
  ],
  // Sudeste asiático / índias
  [
    [78, 34],
    [83, 33],
    [85, 38],
    [80, 40],
  ],
  // Austrália
  [
    [82, 56],
    [89, 54],
    [93, 60],
    [88, 66],
    [82, 63],
  ],
]

const toPoints = (points: [number, number][]): string =>
  points.map(([x, y]) => `${x},${y}`).join(' ')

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
        strokeWidth="0.25"
        strokeDasharray="1.5 1.5"
      />

      {/* Meridianos e paralelos: a grade da carta */}
      <g stroke="currentColor" strokeWidth="0.2" fill="none">
        <ellipse cx="50" cy="50" rx="14" ry="47" />
        <ellipse cx="50" cy="50" rx="30" ry="47" />
        <ellipse cx="50" cy="50" rx="42" ry="47" />
        <line x1="3" y1="50" x2="97" y2="50" />
        <path d="M 11 27 A 55 55 0 0 1 89 27" fill="none" />
        <path d="M 11 73 A 55 55 0 0 0 89 73" fill="none" />
      </g>

      {/* Linhas de costa: só contorno, sem preenchimento */}
      <g
        fill="none"
        stroke="currentColor"
        strokeWidth="0.55"
        strokeLinejoin="round"
        strokeLinecap="round"
      >
        {CONTINENTS.map((contour, index) => (
          <polygon key={index} points={toPoints(contour)} />
        ))}
      </g>
    </svg>
  )
}
