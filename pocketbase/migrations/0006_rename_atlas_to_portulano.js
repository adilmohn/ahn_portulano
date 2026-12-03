// 0006 — rename ATLAS → PORTULANO, preserving all data.
// Renames the three collections (PocketBase keeps table data on rename) and
// rebuilds their indexes under the new names. The demo auth user is replaced
// by an equivalent PORTULANO credential when the old one exists.
migrate(
  (app) => {
    const renames = [
      [
        'atlas_points',
        'portulano_points',
        'point_id',
        [
          ['idx_portulano_points_point_id', true, 'point_id'],
          ['idx_portulano_points_country', false, 'country'],
        ],
        ['idx_atlas_points_point_id', 'idx_atlas_points_country'],
      ],
      [
        'atlas_settings',
        'portulano_settings',
        'key',
        [['idx_portulano_settings_key', true, 'key']],
        ['idx_atlas_settings_key'],
      ],
      [
        'atlas_telemetry',
        'portulano_telemetry',
        'created',
        [['idx_portulano_telemetry_created', false, 'created DESC']],
        ['idx_atlas_telemetry_created'],
      ],
    ]

    renames.forEach(([from, to, sortCol, newIndexes, oldIndexes]) => {
      let col
      try {
        col = app.findCollectionByNameOrId(from)
      } catch (_) {
        return // already renamed (or never created) — nothing to do
      }
      // Drop the old-named indexes first: after the rename their SQL would
      // reference a table name that no longer matches the collection.
      oldIndexes.forEach((name) => col.removeIndex(name))
      col.name = to
      newIndexes.forEach(([name, unique, column]) => col.addIndex(name, unique, column, ''))
      app.save(col)
      void sortCol
    })

    // Demo credential: replace the atlas-branded user with the portulano one.
    try {
      const old = app.findAuthRecordByEmail('_pb_users_auth_', 'demo@atlas.demo')
      app.delete(old)
    } catch (_) {
      // no legacy user — nothing to remove
    }
    try {
      app.findAuthRecordByEmail('_pb_users_auth_', 'demo@portulano.demo')
      return // already seeded
    } catch (_) {}
    const users = app.findCollectionByNameOrId('_pb_users_auth_')
    const demo = new Record(users)
    demo.setEmail('demo@portulano.demo')
    demo.setPassword('PortulanoDemo2026')
    demo.setVerified(true)
    demo.set('name', 'Portulano Demo')
    app.save(demo)
  },
  (app) => {
    // down — back to ATLAS names, keeping data.
    const renames = [
      [
        'portulano_points',
        'atlas_points',
        [
          ['idx_atlas_points_point_id', true, 'point_id'],
          ['idx_atlas_points_country', false, 'country'],
        ],
        ['idx_portulano_points_point_id', 'idx_portulano_points_country'],
      ],
      [
        'portulano_settings',
        'atlas_settings',
        [['idx_atlas_settings_key', true, 'key']],
        ['idx_portulano_settings_key'],
      ],
      [
        'portulano_telemetry',
        'atlas_telemetry',
        [['idx_atlas_telemetry_created', false, 'created DESC']],
        ['idx_portulano_telemetry_created'],
      ],
    ]
    renames.forEach(([from, to, newIndexes, oldIndexes]) => {
      let col
      try {
        col = app.findCollectionByNameOrId(from)
      } catch (_) {
        return
      }
      oldIndexes.forEach((name) => col.removeIndex(name))
      col.name = to
      newIndexes.forEach(([name, unique, column]) => col.addIndex(name, unique, column, ''))
      app.save(col)
    })
    try {
      const old = app.findAuthRecordByEmail('_pb_users_auth_', 'demo@portulano.demo')
      app.delete(old)
    } catch (_) {}
    try {
      const users = app.findCollectionByNameOrId('_pb_users_auth_')
      const demo = new Record(users)
      demo.setEmail('demo@atlas.demo')
      demo.setPassword('AtlasDemo2026')
      demo.setVerified(true)
      demo.set('name', 'Atlas Demo')
      app.save(demo)
    } catch (_) {}
  },
)
