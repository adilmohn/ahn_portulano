/* PORTULANO — camadas da posse. Cada praça é um conjunto de anéis concêntricos:
   veículo → instituição → jurisdição → saída. A espessura do anel é o custo
   daquela camada; o raio externo é o custo total de posse em cinco anos.
   Regra de contrato (Instrução §6.2): campo nulo nunca vira estimativa —
   camada sem decomposição é declarada como "não decomposto". */
import { breakdownOf } from './friction'
import type { CostStructure } from './types'

export type LayerKind = 'veiculo' | 'instituicao' | 'jurisdicao' | 'saida'

export interface OwnershipLayer {
  kind: LayerKind
  label: string
  /** Cost of this layer over five years, in percent of capital. Null when absent. */
  value: number | null
  /** True when the source data has no breakdown for this layer. */
  undecomposed: boolean
}

export interface PracticeLayers {
  layers: OwnershipLayer[]
  /** Total cost of ownership over five years, in percent. */
  ctp: number | null
  /** Difference against the reference jurisdiction (Ireland), in p.p. */
  deltaReference: number | null
  complete: boolean
}

export const LAYER_LABEL: Record<LayerKind, string> = {
  veiculo: 'Veículo',
  instituicao: 'Instituição',
  jurisdicao: 'Jurisdição',
  saida: 'Saída',
}

/** Jurisdição de referência do produto (Instrução §3.2 e §9). */
export const REFERENCE_JURISDICTION = 'Irlanda'

/** Cost of ownership per layer, over the same five-year horizon as the CTP. */
export const layersOf = (costs: CostStructure, undecomposed = false): PracticeLayers => {
  const missing =
    costs.iof === null ||
    costs.entrySpread === null ||
    costs.annualAdministration === null ||
    costs.annualCustody === null ||
    costs.exitPenalty === null ||
    costs.withholding === null

  const layer = (kind: LayerKind, value: number | null): OwnershipLayer => ({
    kind,
    label: LAYER_LABEL[kind],
    value: value === null ? null : Math.round(value * 100) / 100,
    undecomposed: value === null,
  })

  if (missing) {
    return {
      layers: [
        layer('veiculo', null),
        layer('instituicao', null),
        layer('jurisdicao', null),
        layer('saida', null),
      ],
      ctp: null,
      deltaReference: null,
      complete: false,
    }
  }

  const complete = costs as Required<CostStructure>
  const breakdown = breakdownOf(complete)

  /* Curadoria pode declarar que a praça não tem decomposição por camada. Nesse
     caso o CTP continua calculado, mas as camadas são declaradas ausentes: a
     prancha desenha o anel hachurado, nunca uma divisão estimada. */
  if (undecomposed) {
    return {
      layers: [
        layer('veiculo', null),
        layer('instituicao', null),
        layer('jurisdicao', null),
        layer('saida', null),
      ],
      ctp: breakdown.totalCostOfOwnership,
      deltaReference: null,
      complete: true,
    }
  }

  return {
    layers: [
      layer('veiculo', (complete.iof ?? 0) + (complete.entrySpread ?? 0)),
      layer('instituicao', breakdown.annualCosts),
      layer('jurisdicao', breakdown.withholdingEffect),
      layer('saida', breakdown.exitPenalty),
    ],
    ctp: breakdown.totalCostOfOwnership,
    deltaReference: null,
    complete: true,
  }
}

/** Delta against the reference jurisdiction: how much more possession costs
    in this practice than in Ireland, in percentage points of capital. */
export const deltaAgainstReference = (
  ctp: number | null,
  referenceCtp: number | null,
): number | null => {
  if (ctp === null || referenceCtp === null) return null
  return Math.round((ctp - referenceCtp) * 100) / 100
}
