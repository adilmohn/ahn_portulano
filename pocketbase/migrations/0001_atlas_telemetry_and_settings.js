migrate(
  (app) => {
    const telemetry = new Collection({
      name: 'atlas_telemetry',
      type: 'base',
      listRule: "@request.auth.id != ''",
      viewRule: "@request.auth.id != ''",
      createRule: '',
      updateRule: "@request.auth.id != ''",
      deleteRule: "@request.auth.id != ''",
      fields: [
        { name: 'question', type: 'text', required: true, max: 500 },
        { name: 'result', type: 'text', max: 5000 },
        { name: 'had_citation', type: 'bool' },
        { name: 'abstained', type: 'bool' },
        { name: 'created', type: 'autodate', onCreate: true, onUpdate: false },
        { name: 'updated', type: 'autodate', onCreate: true, onUpdate: true },
      ],
      indexes: ['CREATE INDEX idx_atlas_telemetry_created ON atlas_telemetry (created DESC)'],
    })
    app.save(telemetry)

    const settings = new Collection({
      name: 'atlas_settings',
      type: 'base',
      listRule: '',
      viewRule: '',
      createRule: "@request.auth.id != ''",
      updateRule: "@request.auth.id != ''",
      deleteRule: "@request.auth.id != ''",
      fields: [
        { name: 'key', type: 'text', required: true, max: 60 },
        { name: 'llm_enabled', type: 'bool' },
        { name: 'similarity_threshold', type: 'number', min: 0, max: 1 },
        { name: 'created', type: 'autodate', onCreate: true, onUpdate: false },
        { name: 'updated', type: 'autodate', onCreate: true, onUpdate: true },
      ],
      indexes: ['CREATE UNIQUE INDEX idx_atlas_settings_key ON atlas_settings (key)'],
    })
    app.save(settings)

    const settingsRecord = new Record(app.findCollectionByNameOrId('atlas_settings'))
    settingsRecord.set('key', 'answer_layer')
    settingsRecord.set('llm_enabled', false)
    settingsRecord.set('similarity_threshold', 0.24)
    app.save(settingsRecord)

    const users = app.findCollectionByNameOrId('_pb_users_auth_')
    try {
      app.findAuthRecordByEmail('_pb_users_auth_', 'demo@atlas.demo')
    } catch (_) {
      const demo = new Record(users)
      demo.setEmail('demo@atlas.demo')
      demo.setPassword('AtlasDemo2026')
      demo.setVerified(true)
      demo.set('name', 'Curadoria de demonstração')
      app.save(demo)
    }
  },
  (app) => {
    try {
      app.delete(app.findCollectionByNameOrId('atlas_telemetry'))
    } catch (_) {}
    try {
      app.delete(app.findCollectionByNameOrId('atlas_settings'))
    } catch (_) {}
    try {
      app.delete(app.findAuthRecordByEmail('_pb_users_auth_', 'demo@atlas.demo'))
    } catch (_) {}
  },
)
