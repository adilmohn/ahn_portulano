/* PORTULANO — exportação dos extratos em CSV (movimentos e cotações), gerada dos mesmos
   dados que o motor de conciliação usa (extratoData.ts → extratoBuilder.ts). Separador
   vírgula, ponto decimal, UTF-8 com BOM. Nada é digitado à mão: não há divergência numérica. */
import { MONTHS } from './extratoData'
import { allStatements } from './extratoBuilder'

const csvCell = (value: string | number): string => {
  const text = String(value)
  return /[",\n\r]/.test(text) ? `"${text.replace(/"/g, '""')}"` : text
}

const toCsv = (header: string[], rows: Array<Array<string | number>>): string =>
  [header, ...rows].map((row) => row.map(csvCell).join(',')).join('\r\n')

/** movimentos.csv: uma linha por lançamento de cada extrato (3 perfis × 12 meses). */
export const movimentosCsv = (): string => {
  const rows: Array<Array<string | number>> = []
  for (const statement of allStatements()) {
    statement.lines.forEach((line, index) => {
      rows.push([
        statement.owner,
        statement.month,
        index + 1,
        line.date,
        line.category,
        line.description,
        line.value.toFixed(2),
        line.source,
      ])
    })
  }
  return toCsv(
    ['perfil', 'mes', 'linha', 'data', 'categoria', 'descricao', 'valor_brl', 'fonte'],
    rows,
  )
}

/** cotacoes.csv: câmbio e variação do ativo por perfil e mês. Câmbio não informado fica vazio. */
export const cotacoesCsv = (): string =>
  toCsv(
    [
      'perfil',
      'mes',
      'cambio_abertura_brl_usd',
      'cambio_fechamento_brl_usd',
      'variacao_ativo',
      'situacao',
    ],
    allStatements().map((statement) => {
      const meta = MONTHS[statement.monthIndex]
      const missing = statement.fxOpen <= 0 || statement.fxClose <= 0
      return [
        statement.owner,
        statement.month,
        missing ? '' : statement.fxOpen.toFixed(2),
        missing ? '' : statement.fxClose.toFixed(2),
        meta.assetChange.toFixed(3),
        missing ? 'lacuna declarada: câmbio não informado' : 'informado',
      ]
    }),
  )

const download = (fileName: string, content: string): void => {
  const blob = new Blob(['\ufeff', content], { type: 'text/csv;charset=utf-8' })
  const url = URL.createObjectURL(blob)
  const link = document.createElement('a')
  link.href = url
  link.download = fileName
  document.body.appendChild(link)
  link.click()
  link.remove()
  URL.revokeObjectURL(url)
}

export const downloadMovimentosCsv = (): void => download('movimentos.csv', movimentosCsv())

export const downloadCotacoesCsv = (): void => download('cotacoes.csv', cotacoesCsv())
