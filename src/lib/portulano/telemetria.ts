/* PORTULANO — telemetria das perguntas: grava cada pergunta do extrato (digitada
   ou sugerida) e do Sr. Investidor na coleção portulano_telemetry, lida pelo
   painel do assessor (/extrato/assessor). */
import pb from '@/lib/pocketbase/client'
import type { StatementAnswer } from '@/lib/portulano/extratoAssistant'

export async function registrarPergunta(answer: StatementAnswer): Promise<void> {
  await pb.collection('portulano_telemetry').create({
    question: answer.question,
    result: answer.text,
    had_citation: answer.citation !== null,
    abstained: answer.abstained,
  })
}
