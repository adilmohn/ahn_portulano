// A decomposição por camada existe no modelo (Instrução §6.2, entidade camada),
// mas hoje é derivada dos custos. Este campo permite à curadoria DECLARAR que
// uma praça não tem decomposição disponível: a prancha então desenha o anel
// hachurado com a legenda "não decomposto", em vez de estimar a divisão.
migrate(
  (app) => {
    const col = app.findCollectionByNameOrId('atlas_points')
    if (!col.fields.getByName('undecomposed')) {
      col.fields.add(new BoolField({ name: 'undecomposed' }))
      app.save(col)
    }
  },
  (app) => {
    const col = app.findCollectionByNameOrId('atlas_points')
    if (col.fields.getByName('undecomposed')) {
      col.fields.removeByName('undecomposed')
      app.save(col)
    }
  },
)
