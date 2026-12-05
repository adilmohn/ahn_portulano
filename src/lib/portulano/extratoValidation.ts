/* PORTULANO — validações do builder dos extratos. Cada violação vira uma lacuna declarada
   (texto exibido na tela no lugar do número), nunca um cálculo silencioso. */
import { MONTHS } from './extratoData'
import type { Statement } from './extratoTypes'

const NAO_CALCULADO = 'Não foi possível calcular'

/** Lista as violações do extrato; lista vazia significa que ele pode ser calculado. */
export const validateStatement = (statement: Statement): string[] => {
  const gaps: string[] = []
  const meta = MONTHS[statement.monthIndex]

  if (!(statement.fxOpen > 0) || !(statement.fxClose > 0)) {
    gaps.push(`${NAO_CALCULADO} — o câmbio do mês não foi informado.`)
  }

  const seen = new Set<string>()
  for (const line of statement.lines) {
    if (!Number.isFinite(line.value)) {
      gaps.push(`${NAO_CALCULADO} — valor inválido no lançamento ${line.id}.`)
    }
    if (seen.has(line.description)) {
      gaps.push(`${NAO_CALCULADO} — linha duplicada: ${line.description}.`)
    }
    seen.add(line.description)
    if (
      (line.category === 'aporte' && line.value < 0) ||
      (line.category === 'resgate' && line.value > 0)
    ) {
      gaps.push(`${NAO_CALCULADO} — quantidade com sinal inválido no lançamento ${line.id}.`)
    }
    if (!meta || !line.date.startsWith(`${meta.iso}-`)) {
      gaps.push(`${NAO_CALCULADO} — lançamento ${line.id} fora do mês do extrato.`)
    }
  }

  // Dupla contagem: a taxa do mês entra uma única vez na identidade de conciliação.
  if (statement.lines.filter((line) => line.category === 'taxas').length > 1) {
    gaps.push(`${NAO_CALCULADO} — taxas lançadas mais de uma vez no mês.`)
  }

  return Array.from(new Set(gaps))
}
