// PocketBase stores an empty number field as 0, and 0 is a real withholding
// rate — it is not "no data". This field carries the distinction explicitly so
// the engine can return a null index for a record whose withholding was never
// declared.
migrate(
  (app) => {
    const col = app.findCollectionByNameOrId('atlas_points')
    if (!col.fields.getByName('withholding_absent')) {
      col.fields.add(new BoolField({ name: 'withholding_absent' }))
      app.save(col)
    }

    // The seeded record that demonstrates the missing state.
    try {
      const prairie = app.findFirstRecordByData('atlas_points', 'point_id', 'prairie-direct')
      prairie.set('withholding_absent', true)
      prairie.set('source', '')
      app.save(prairie)
    } catch (_) {
      // no such record on this copy: nothing to flag
    }
  },
  (app) => {
    const col = app.findCollectionByNameOrId('atlas_points')
    if (col.fields.getByName('withholding_absent')) {
      col.fields.removeByName('withholding_absent')
      app.save(col)
    }
  },
)
