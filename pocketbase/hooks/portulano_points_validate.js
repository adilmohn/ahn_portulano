// Server-side revalidation for every write on portulano_points: a record without
// source, version or date never reaches the database, whatever the client sent.
onRecordValidate((e) => {
  const source = String(e.record.getString('source') || '').trim()
  const version = String(e.record.getString('version') || '').trim()
  const date = String(e.record.getString('date') || '').trim()

  const problems = {}
  if (!source) problems.source = new ValidationError('validation_required', 'Fonte ausente.')
  if (!version) problems.version = new ValidationError('validation_required', 'Versão ausente.')
  if (!date) {
    problems.date = new ValidationError('validation_required', 'Data ausente.')
  } else if (date > new Date().toISOString().slice(0, 10)) {
    problems.date = new ValidationError('validation_invalid', 'Data futura não é aceita.')
  }

  const withholding = e.record.getFloat('withholding')
  if (withholding < 0 || withholding > 45) {
    problems.withholding = new ValidationError('validation_invalid', 'Retenção fora de 0 a 45.')
  }

  const costs = ['iof', 'entry_spread', 'annual_administration', 'annual_custody', 'exit_penalty']
  for (let i = 0; i < costs.length; i++) {
    if (e.record.getFloat(costs[i]) < 0) {
      problems[costs[i]] = new ValidationError('validation_invalid', 'Percentual negativo.')
    }
  }

  if (Object.keys(problems).length > 0) {
    throw new BadRequestError('Registro reprovado pelo validador de integridade.', problems)
  }

  return e.next()
}, 'portulano_points')
