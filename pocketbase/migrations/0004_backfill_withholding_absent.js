// Backfill: the seeded record that demonstrates the missing state must carry
// withholding_absent = true. Raw SQL skips record validation and hooks, which
// is required here because this record intentionally has no source.
migrate(
  (app) => {
    app
      .db()
      .newQuery(
        "UPDATE atlas_points SET withholding_absent = true, updated = strftime('%Y-%m-%d %H:%M:%fZ', 'now') " +
          "WHERE point_id = 'prairie-direct'",
      )
      .execute()
  },
  (app) => {},
)
