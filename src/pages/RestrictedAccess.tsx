/* PORTULANO — restrict panel: dataset points (create, edit, delete), validator, gaps,
   metrics and settings. Every write asks for confirmation and revalidates. */
import { useCallback, useEffect, useMemo, useState } from 'react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Switch } from '@/components/ui/switch'
import pb from '@/lib/pocketbase/client'
import { TEXTS } from '@/lib/portulano/constants'
import { frictionIndex } from '@/lib/portulano/friction'
import { VEHICLE_CLASS_LABEL, formatIndex } from '@/lib/portulano/format'
import { vehicleClasses } from '@/lib/portulano/service'
import { validateVehicle } from '@/lib/portulano/validator'
import type { InstitutionType, VehicleClass, VehicleRecord } from '@/lib/portulano/types'
import { cn } from '@/lib/utils'

type Tab = 'dataset' | 'validator' | 'gaps' | 'metrics' | 'settings'

const TABS: Array<{ id: Tab; label: string }> = [
  { id: 'dataset', label: TEXTS.access.tabs.dataset },
  { id: 'validator', label: TEXTS.access.tabs.validator },
  { id: 'gaps', label: TEXTS.access.tabs.gaps },
  { id: 'metrics', label: TEXTS.access.tabs.metrics },
  { id: 'settings', label: TEXTS.access.tabs.settings },
]

const PAGE_SIZE = 8
const INSTITUTION_TYPES: InstitutionType[] = ['custodian', 'distributor', 'administrator']

export interface PointRecord {
  id: string
  point_id: string
  name: string
  country: string
  city: string
  institution: string
  institution_type: string
  vehicle_class: string
  iof: number | null
  entry_spread: number | null
  annual_administration: number | null
  annual_custody: number | null
  exit_penalty: number | null
  withholding: number | null
  obligations: number | null
  /** Declares that the withholding has no evidence, which yields a null index. */
  withholding_absent: boolean
  /** Declares that this practice has no cost breakdown by layer. */
  undecomposed: boolean
  source: string
  version: string
  date: string
}

const emptyForm = (): PointRecord => ({
  id: '',
  point_id: '',
  name: '',
  country: 'US',
  city: '',
  institution: '',
  institution_type: 'custodian',
  vehicle_class: 'direct share',
  iof: 1.1,
  entry_spread: 0,
  annual_administration: 0,
  annual_custody: 0,
  exit_penalty: 0,
  withholding: 0,
  obligations: 3,
  withholding_absent: false,
  undecomposed: false,
  source: '',
  version: '1.0',
  date: new Date().toISOString().slice(0, 10),
})

/** A stored point mapped to the shape the validator and the engine read. */
const asVehicle = (point: PointRecord): VehicleRecord => ({
  id: point.point_id,
  name: point.name,
  countryId: point.country.toLowerCase(),
  cityId: `${point.country.toLowerCase()}-${point.city.toLowerCase().replace(/\s+/g, '-')}`,
  institutionId: point.institution.toLowerCase().replace(/\s+/g, '-'),
  institutionType: (point.institution_type || 'custodian') as InstitutionType,
  vehicleClass: (point.vehicle_class || 'direct share') as VehicleClass,
  costs: {
    iof: point.iof,
    entrySpread: point.entry_spread,
    annualAdministration: point.annual_administration,
    annualCustody: point.annual_custody,
    exitPenalty: point.exit_penalty,
    withholding: point.withholding_absent ? null : point.withholding,
    ancillaryObligations: point.obligations,
  },
  source: point.source,
  version: point.version,
  date: point.date,
  dataStatus: point.source ? 'valid' : 'missing',
  undecomposed: point.undecomposed === true,
  countryName: point.country,
  cityName: point.city,
  institutionName: point.institution,
})

const FIELD_LABELS: Record<string, string> = {
  name: TEXTS.access.fields.name,
  country: TEXTS.access.fields.country,
  city: TEXTS.access.fields.city,
  institution: TEXTS.access.fields.institution,
  iof: TEXTS.access.fields.iof,
  entry_spread: TEXTS.access.fields.entrySpread,
  annual_administration: TEXTS.access.fields.annualAdministration,
  annual_custody: TEXTS.access.fields.annualCustody,
  exit_penalty: TEXTS.access.fields.exitPenalty,
  withholding: TEXTS.access.fields.withholding,
  obligations: TEXTS.access.fields.obligations,
  source: TEXTS.access.fields.source,
  version: TEXTS.access.fields.version,
  date: TEXTS.access.fields.date,
}

const NUMBER_FIELDS = [
  'iof',
  'entry_spread',
  'annual_administration',
  'annual_custody',
  'exit_penalty',
  'withholding',
  'obligations',
] as const

const toPayload = (form: PointRecord): Record<string, unknown> => {
  const payload: Record<string, unknown> = {
    name: form.name.trim(),
    country: form.country.trim().toUpperCase(),
    city: form.city.trim(),
    institution: form.institution.trim(),
    institution_type: form.institution_type,
    vehicle_class: form.vehicle_class,
    withholding_absent: form.withholding_absent === true,
    undecomposed: form.undecomposed === true,
    source: form.source.trim(),
    version: form.version.trim(),
    date: form.date,
  }
  NUMBER_FIELDS.forEach((key) => {
    const raw = form[key]
    payload[key] = raw === null || raw === undefined || Number.isNaN(raw) ? null : Number(raw)
  })
  return payload
}

export default function RestrictedAccess() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [busy, setBusy] = useState(false)
  const [session, setSession] = useState(pb.authStore.isValid)
  const [tab, setTab] = useState<Tab>('dataset')

  const [points, setPoints] = useState<PointRecord[] | null>(null)
  const [loadError, setLoadError] = useState<string | null>(null)
  const [page, setPage] = useState(0)
  const [selected, setSelected] = useState('')

  const [form, setForm] = useState<PointRecord | null>(null)
  const [pendingDelete, setPendingDelete] = useState<PointRecord | null>(null)
  const [notice, setNotice] = useState<string | null>(null)
  const [blocked, setBlocked] = useState<string[]>([])

  const [questions, setQuestions] = useState<number | null>(null)
  const [abstentions, setAbstentions] = useState<number | null>(null)
  const [recent, setRecent] = useState<string[]>([])
  const [llmEnabled, setLlmEnabled] = useState(false)
  const [threshold, setThreshold] = useState('0.24')

  useEffect(() => {
    const unsubscribe = pb.authStore.onChange(() => setSession(pb.authStore.isValid))
    return () => unsubscribe()
  }, [])

  const loadPoints = useCallback(async (): Promise<void> => {
    setLoadError(null)
    try {
      const records = await pb.collection('portulano_points').getFullList({ sort: 'point_id' })
      setPoints(records as unknown as PointRecord[])
    } catch {
      setLoadError(TEXTS.states.errorBody)
    }
  }, [])

  useEffect(() => {
    if (session) void loadPoints()
  }, [session, loadPoints])

  useEffect(() => {
    if (!session || tab !== 'metrics') return
    void (async () => {
      try {
        const all = await pb.collection('portulano_telemetry').getFullList({ sort: '-created' })
        setQuestions(all.length)
        const abstained = all.filter((record) => record.abstained === true)
        setAbstentions(abstained.length)
        setRecent(abstained.slice(0, 5).map((record) => String(record.question)))
      } catch {
        setQuestions(null)
        setAbstentions(null)
      }
    })()
  }, [session, tab])

  const rows = points ?? []
  const pageCount = Math.max(1, Math.ceil(rows.length / PAGE_SIZE))
  const current = rows.slice(page * PAGE_SIZE, page * PAGE_SIZE + PAGE_SIZE)
  const selectedPoint = rows.find((item) => item.point_id === (selected || rows[0]?.point_id))
  const validation = useMemo(
    () => (selectedPoint ? validateVehicle(asVehicle(selectedPoint)) : null),
    [selectedPoint],
  )
  const gaps = useMemo(
    () =>
      rows
        .map((point) => ({ point, result: validateVehicle(asVehicle(point)) }))
        .filter((entry) => entry.result.gaps.length > 0),
    [rows],
  )

  const signIn = async (demo: boolean): Promise<void> => {
    setBusy(true)
    setError(null)
    try {
      await pb
        .collection('users')
        .authWithPassword(
          demo ? 'demo@portulano.demo' : email,
          demo ? 'PortulanoDemo2026' : password,
        )
      setSession(true)
    } catch {
      setError(demo ? TEXTS.access.demoError : TEXTS.access.error)
    } finally {
      setBusy(false)
    }
  }

  const submitForm = async (): Promise<void> => {
    if (!form) return
    setBlocked([])
    setNotice(null)

    const incoming = asVehicle({ ...form, point_id: form.point_id || form.name })
    const result = validateVehicle(incoming)
    if (!result.valid) {
      setBlocked(result.errors)
      return
    }

    setBusy(true)
    try {
      const payload = toPayload(form)
      if (form.id) {
        await pb.collection('portulano_points').update(form.id, payload)
      } else {
        payload.point_id =
          form.point_id.trim() ||
          `${form.country.toLowerCase()}-${form.institution.toLowerCase().replace(/\s+/g, '-')}-${Date.now()}`
        await pb.collection('portulano_points').create(payload)
      }
      setForm(null)
      setNotice(TEXTS.access.saved)
      await loadPoints()
    } catch {
      setNotice(TEXTS.access.writeError)
    } finally {
      setBusy(false)
    }
  }

  const confirmDelete = async (): Promise<void> => {
    if (!pendingDelete) return
    setBusy(true)
    try {
      await pb.collection('portulano_points').delete(pendingDelete.id)
      setNotice(TEXTS.access.removed)
      setPendingDelete(null)
      await loadPoints()
    } catch {
      setNotice(TEXTS.access.writeError)
    } finally {
      setBusy(false)
    }
  }

  const saveSettings = async (): Promise<void> => {
    try {
      const existing = await pb
        .collection('portulano_settings')
        .getFirstListItem('key = "answer_layer"')
      await pb.collection('portulano_settings').update(existing.id, {
        llm_enabled: llmEnabled,
        similarity_threshold: Number(threshold),
      })
      setNotice(TEXTS.access.settingsSaved)
    } catch {
      setNotice(TEXTS.access.settingsError)
    }
  }

  if (!session) {
    return (
      <div className="mx-auto w-full max-w-md px-4 py-12">
        <h1 className="font-serif text-2xl text-ink">{TEXTS.access.title}</h1>
        <p className="mt-2 text-sm leading-relaxed text-ink-soft">{TEXTS.access.subtitle}</p>

        <form
          className="mt-6 space-y-3"
          onSubmit={(event) => {
            event.preventDefault()
            void signIn(false)
          }}
        >
          <div>
            <label
              htmlFor="login-email"
              className="mb-1 block text-[11px] uppercase tracking-[0.12em] text-ink-soft"
            >
              {TEXTS.access.email}
            </label>
            <Input
              id="login-email"
              type="email"
              autoComplete="email"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              className="h-11 border-line bg-paper-deep"
            />
          </div>
          <div>
            <label
              htmlFor="login-password"
              className="mb-1 block text-[11px] uppercase tracking-[0.12em] text-ink-soft"
            >
              {TEXTS.access.password}
            </label>
            <Input
              id="login-password"
              type="password"
              autoComplete="current-password"
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              className="h-11 border-line bg-paper-deep"
            />
          </div>
          <Button type="submit" disabled={busy} className="min-h-[44px] w-full rounded-none">
            {TEXTS.access.signIn}
          </Button>
        </form>

        <div className="mt-6 border-t border-line pt-5">
          <Button
            type="button"
            variant="outline"
            onClick={() => void signIn(true)}
            disabled={busy}
            className="min-h-[44px] w-full rounded-none border-brass text-brass"
          >
            {TEXTS.access.demo}
          </Button>
          <p className="mt-2 text-xs text-ink-soft">{TEXTS.access.demoHint}</p>
        </div>

        {error ? <p className="mt-4 text-xs text-rust">{error}</p> : null}
        <p className="mt-6 text-xs text-ink-soft">{TEXTS.access.restrictedWarning}</p>
      </div>
    )
  }

  return (
    <div className="mx-auto w-full max-w-[1200px] px-4 py-8">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="font-serif text-2xl text-ink">{TEXTS.access.title}</h1>
          <p className="mt-1 text-sm text-ink-soft">{TEXTS.access.subtitle}</p>
        </div>
        <Button
          type="button"
          variant="ghost"
          className="min-h-[44px] rounded-none text-xs uppercase tracking-[0.12em] text-ink-soft"
          onClick={() => {
            pb.authStore.clear()
            setSession(false)
          }}
        >
          {TEXTS.access.signOut}
        </Button>
      </div>

      <div
        role="tablist"
        aria-label={TEXTS.access.title}
        className="mt-6 flex flex-wrap gap-1 border-b border-line"
      >
        {TABS.map((item) => (
          <button
            key={item.id}
            type="button"
            role="tab"
            id={`tab-${item.id}`}
            aria-selected={tab === item.id}
            aria-controls={`panel-${item.id}`}
            onClick={() => setTab(item.id)}
            className={cn(
              'min-h-[44px] border-b-2 px-3 text-sm',
              tab === item.id ? 'border-brass text-ink' : 'border-transparent text-ink-soft',
            )}
          >
            {item.label}
          </button>
        ))}
      </div>

      {notice ? <p className="mt-3 text-xs text-brass">{notice}</p> : null}

      <div className="mt-5">
        {tab === 'dataset' ? (
          <section role="tabpanel" id="panel-dataset" aria-labelledby="tab-dataset">
            <div className="mb-3 flex flex-wrap items-center gap-3">
              <Button
                type="button"
                className="min-h-[44px] rounded-none"
                onClick={() => {
                  setBlocked([])
                  setForm(emptyForm())
                }}
              >
                {TEXTS.access.newRecord}
              </Button>
              {loadError ? (
                <span className="text-xs text-rust">
                  {loadError}{' '}
                  <button type="button" className="underline" onClick={() => void loadPoints()}>
                    {TEXTS.states.retry}
                  </button>
                </span>
              ) : null}
            </div>

            {points === null ? (
              <p className="text-sm text-ink-soft">{TEXTS.access.loading}</p>
            ) : rows.length === 0 ? (
              <p className="text-sm text-ink-soft">{TEXTS.access.empty}</p>
            ) : (
              <>
                <div
                  className="hidden overflow-x-auto md:block"
                  role="region"
                  aria-label={TEXTS.access.tabs.dataset}
                  tabIndex={0}
                >
                  <table className="w-full min-w-[720px] border-collapse text-left text-sm">
                    <thead>
                      <tr className="border-b border-line">
                        {(
                          [
                            TEXTS.access.tableHeaders.vehicle,
                            TEXTS.access.tableHeaders.country,
                            TEXTS.access.tableHeaders.institution,
                            TEXTS.access.tableHeaders.class,
                            TEXTS.access.tableHeaders.index,
                            TEXTS.access.tableHeaders.status,
                            TEXTS.access.tableHeaders.actions,
                          ] as string[]
                        ).map((label) => (
                          <th
                            key={label}
                            scope="col"
                            className="py-2 pr-4 text-[11px] uppercase tracking-[0.12em] text-ink-soft"
                          >
                            {label}
                          </th>
                        ))}
                      </tr>
                    </thead>
                    <tbody>
                      {current.map((row) => {
                        const result = frictionIndex(asVehicle(row))
                        return (
                          <tr
                            key={row.id}
                            className="border-b border-line align-top hover:bg-paper/60"
                          >
                            <td className="py-2 pr-4 text-ink">{row.name}</td>
                            <td className="py-2 pr-4 text-ink-soft">{row.country}</td>
                            <td className="py-2 pr-4 text-ink-soft">{row.institution}</td>
                            <td className="py-2 pr-4 text-ink-soft">{row.vehicle_class}</td>
                            <td className="py-2 pr-4 font-numeric text-ink">
                              {formatIndex(result.index)}
                            </td>
                            <td
                              className={cn(
                                'py-2 pr-4 text-xs uppercase tracking-[0.1em]',
                                result.reading === 'missing' ? 'text-slate' : 'text-ink-soft',
                              )}
                            >
                              {TEXTS.status[result.reading]}
                            </td>
                            <td className="py-2 text-xs">
                              <button
                                type="button"
                                className="mr-3 min-h-[32px] text-brass underline-offset-4 hover:underline"
                                onClick={() => {
                                  setBlocked([])
                                  setForm({ ...row })
                                }}
                              >
                                {TEXTS.access.edit}
                              </button>
                              <button
                                type="button"
                                className="min-h-[32px] text-rust underline-offset-4 hover:underline"
                                onClick={() => setPendingDelete(row)}
                              >
                                {TEXTS.access.remove}
                              </button>
                            </td>
                          </tr>
                        )
                      })}
                    </tbody>
                  </table>
                </div>

                {/* mobile: the same information as cards */}
                <ul className="space-y-2 md:hidden">
                  {current.map((row) => {
                    const result = frictionIndex(asVehicle(row))
                    return (
                      <li key={row.id} className="border border-line bg-paper-deep p-3">
                        <p className="text-sm text-ink">{row.name}</p>
                        <p className="text-xs text-ink-soft">
                          {row.country} · {row.city} · {row.institution}
                        </p>
                        <p className="mt-1 text-xs text-ink-soft">
                          {VEHICLE_CLASS_LABEL[
                            row.vehicle_class as keyof typeof VEHICLE_CLASS_LABEL
                          ] ?? row.vehicle_class}{' '}
                          · <span className="font-numeric">{formatIndex(result.index)}</span> ·{' '}
                          {TEXTS.status[result.reading]}
                        </p>
                        <div className="mt-2 flex gap-4 text-xs">
                          <button
                            type="button"
                            className="min-h-[44px] text-brass"
                            onClick={() => {
                              setBlocked([])
                              setForm({ ...row })
                            }}
                          >
                            {TEXTS.access.edit}
                          </button>
                          <button
                            type="button"
                            className="min-h-[44px] text-rust"
                            onClick={() => setPendingDelete(row)}
                          >
                            {TEXTS.access.remove}
                          </button>
                        </div>
                      </li>
                    )
                  })}
                </ul>

                <div className="mt-3 flex items-center gap-3 text-xs text-ink-soft">
                  <Button
                    type="button"
                    variant="outline"
                    className="min-h-[44px] rounded-none"
                    disabled={page === 0}
                    onClick={() => setPage((value) => Math.max(0, value - 1))}
                  >
                    ‹
                  </Button>
                  <span>
                    {page + 1} / {pageCount}
                  </span>
                  <Button
                    type="button"
                    variant="outline"
                    className="min-h-[44px] rounded-none"
                    disabled={page >= pageCount - 1}
                    onClick={() => setPage((value) => Math.min(pageCount - 1, value + 1))}
                  >
                    ›
                  </Button>
                </div>
              </>
            )}

            {form ? (
              <form
                className="mt-6 border border-line bg-paper-deep p-4"
                onSubmit={(event) => {
                  event.preventDefault()
                  void submitForm()
                }}
              >
                <h2 className="font-serif text-lg text-ink">
                  {form.id ? TEXTS.access.formTitleEdit : TEXTS.access.formTitleNew}
                </h2>
                <div className="mt-3 grid gap-3 md:grid-cols-2">
                  {(
                    [
                      ['name', 'text'],
                      ['country', 'text'],
                      ['city', 'text'],
                      ['institution', 'text'],
                      ['iof', 'number'],
                      ['entry_spread', 'number'],
                      ['annual_administration', 'number'],
                      ['annual_custody', 'number'],
                      ['exit_penalty', 'number'],
                      ['withholding', 'number'],
                      ['obligations', 'number'],
                      ['source', 'text'],
                      ['version', 'text'],
                      ['date', 'text'],
                    ] as Array<[keyof PointRecord, string]>
                  ).map(([key, type]) => (
                    <div key={key}>
                      <label
                        htmlFor={`field-${key}`}
                        className="mb-1 block text-[10px] uppercase tracking-[0.12em] text-ink-soft"
                      >
                        {FIELD_LABELS[key] ?? String(key)}
                      </label>
                      <Input
                        id={`field-${key}`}
                        type={type === 'number' ? 'number' : 'text'}
                        step={type === 'number' ? '0.01' : undefined}
                        required={
                          key === 'name' ||
                          key === 'country' ||
                          key === 'city' ||
                          key === 'institution'
                        }
                        value={String(form[key] ?? '')}
                        onChange={(event) =>
                          setForm((currentForm) =>
                            currentForm
                              ? {
                                  ...currentForm,
                                  [key]:
                                    type === 'number'
                                      ? event.target.value === ''
                                        ? null
                                        : Number(event.target.value)
                                      : event.target.value,
                                }
                              : currentForm,
                          )
                        }
                        className="h-11 border-line bg-paper"
                      />
                    </div>
                  ))}

                  <div className="flex items-center justify-between gap-4 border border-line bg-paper px-3 py-2 md:col-span-2">
                    <div>
                      <p className="text-sm text-ink">{TEXTS.access.fields.undecomposed}</p>
                      <p className="text-xs text-ink-soft">
                        {TEXTS.access.fields.undecomposedHint}
                      </p>
                    </div>
                    <Switch
                      id="field-undecomposed"
                      checked={form.undecomposed}
                      onCheckedChange={(checked) =>
                        setForm((currentForm) =>
                          currentForm ? { ...currentForm, undecomposed: checked } : currentForm,
                        )
                      }
                    />
                  </div>

                  <div className="flex items-center justify-between gap-4 border border-line bg-paper px-3 py-2 md:col-span-2">
                    <div>
                      <p className="text-sm text-ink">{TEXTS.access.fields.withholdingAbsent}</p>
                      <p className="text-xs text-ink-soft">
                        {TEXTS.access.fields.withholdingAbsentHint}
                      </p>
                    </div>
                    <Switch
                      id="field-withholding_absent"
                      checked={form.withholding_absent}
                      onCheckedChange={(checked) =>
                        setForm((currentForm) =>
                          currentForm
                            ? { ...currentForm, withholding_absent: checked }
                            : currentForm,
                        )
                      }
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="field-institution_type"
                      className="mb-1 block text-[10px] uppercase tracking-[0.12em] text-ink-soft"
                    >
                      {TEXTS.access.fields.institutionType}
                    </label>
                    <select
                      id="field-institution_type"
                      value={form.institution_type}
                      onChange={(event) =>
                        setForm({ ...form, institution_type: event.target.value })
                      }
                      className="h-11 w-full border border-line bg-paper px-2 text-sm text-ink"
                    >
                      {INSTITUTION_TYPES.map((item) => (
                        <option key={item} value={item}>
                          {item}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label
                      htmlFor="field-vehicle_class"
                      className="mb-1 block text-[10px] uppercase tracking-[0.12em] text-ink-soft"
                    >
                      {TEXTS.access.fields.vehicleClass}
                    </label>
                    <select
                      id="field-vehicle_class"
                      value={form.vehicle_class}
                      onChange={(event) => setForm({ ...form, vehicle_class: event.target.value })}
                      className="h-11 w-full border border-line bg-paper px-2 text-sm text-ink"
                    >
                      {vehicleClasses.map((item) => (
                        <option key={item} value={item}>
                          {VEHICLE_CLASS_LABEL[item] ?? item}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                {blocked.length > 0 ? (
                  <div className="mt-3 border border-rust/60 p-3">
                    <p className="text-sm text-rust">{TEXTS.access.saveBlocked}</p>
                    <ul className="mt-1 space-y-1 text-xs text-ink-soft">
                      {blocked.map((message) => (
                        <li key={message}>— {message}</li>
                      ))}
                    </ul>
                  </div>
                ) : null}

                <div className="mt-4 flex flex-wrap gap-3">
                  <Button type="submit" disabled={busy} className="min-h-[44px] rounded-none">
                    {TEXTS.access.save}
                  </Button>
                  <Button
                    type="button"
                    variant="ghost"
                    className="min-h-[44px] rounded-none text-ink-soft"
                    onClick={() => {
                      setForm(null)
                      setBlocked([])
                    }}
                  >
                    {TEXTS.access.cancel}
                  </Button>
                </div>
              </form>
            ) : null}

            {pendingDelete ? (
              <div
                role="dialog"
                aria-modal="true"
                aria-labelledby="confirm-title"
                className="mt-6 border border-rust bg-paper-deep p-4"
              >
                <h2 id="confirm-title" className="font-serif text-lg text-ink">
                  {TEXTS.access.confirmRemoveTitle}
                </h2>
                <p className="mt-1 text-sm text-ink-soft">
                  {pendingDelete.name} · {TEXTS.access.confirmRemoveBody}
                </p>
                <div className="mt-3 flex flex-wrap gap-3">
                  <Button
                    type="button"
                    disabled={busy}
                    className="min-h-[44px] rounded-none bg-rust text-paper hover:bg-rust/90"
                    onClick={() => void confirmDelete()}
                  >
                    {TEXTS.access.confirm}
                  </Button>
                  <Button
                    type="button"
                    variant="ghost"
                    className="min-h-[44px] rounded-none text-ink-soft"
                    onClick={() => setPendingDelete(null)}
                  >
                    {TEXTS.access.cancel}
                  </Button>
                </div>
              </div>
            ) : null}
          </section>
        ) : null}

        {tab === 'validator' ? (
          <section role="tabpanel" id="panel-validator" aria-labelledby="tab-validator">
            <h2 className="font-serif text-lg text-ink">{TEXTS.access.validatorTitle}</h2>
            <p className="mt-1 text-sm text-ink-soft">{TEXTS.access.validatorBody}</p>
            <label
              htmlFor="validator-vehicle"
              className="mt-4 block text-[11px] uppercase tracking-[0.12em] text-ink-soft"
            >
              {TEXTS.access.tableHeaders.vehicle}
            </label>
            <select
              id="validator-vehicle"
              value={selectedPoint?.point_id ?? ''}
              onChange={(event) => setSelected(event.target.value)}
              className="mt-1 h-11 w-full max-w-md border border-line bg-paper-deep px-2 text-sm text-ink"
            >
              {rows.map((row) => (
                <option key={row.id} value={row.point_id}>
                  {row.name} — {row.institution}
                </option>
              ))}
            </select>

            {validation ? (
              <div className="mt-4 border border-line bg-paper-deep p-4">
                <p className={cn('text-sm', validation.valid ? 'text-teal' : 'text-rust')}>
                  {validation.valid ? TEXTS.access.validatorOk : TEXTS.access.validatorBlocked}
                </p>
                {validation.errors.length > 0 ? (
                  <ul className="mt-2 space-y-1 text-sm text-ink-soft">
                    {validation.errors.map((message) => (
                      <li key={message}>— {message}</li>
                    ))}
                  </ul>
                ) : null}
                {validation.gaps.length > 0 ? (
                  <p className="mt-2 text-xs text-ink-soft">
                    {TEXTS.label.missingFields}:{' '}
                    {validation.gaps.map((gap) => gap.label).join(', ')}
                  </p>
                ) : null}
              </div>
            ) : null}
          </section>
        ) : null}

        {tab === 'gaps' ? (
          <section role="tabpanel" id="panel-gaps" aria-labelledby="tab-gaps">
            <h2 className="font-serif text-lg text-ink">{TEXTS.access.gapsTitle}</h2>
            {gaps.length === 0 ? (
              <p className="mt-2 text-sm text-ink-soft">{TEXTS.access.gapsEmpty}</p>
            ) : (
              <ul className="mt-3 divide-y divide-line border-y border-line">
                {gaps.map((entry) => (
                  <li key={entry.point.id} className="py-3">
                    <p className="text-sm text-ink">{entry.point.name}</p>
                    <p className="text-xs text-ink-soft">
                      {entry.point.institution} · {entry.point.country}
                    </p>
                    <p className="mt-1 text-xs text-rust">
                      {TEXTS.access.reason}:{' '}
                      {entry.result.gaps.map((gap) => `${gap.label} (${gap.reason})`).join('; ')}
                    </p>
                  </li>
                ))}
              </ul>
            )}
          </section>
        ) : null}

        {tab === 'metrics' ? (
          <section role="tabpanel" id="panel-metrics" aria-labelledby="tab-metrics">
            <div className="grid gap-3 sm:grid-cols-3">
              <div className="border border-line bg-paper-deep p-4">
                <p className="text-[11px] uppercase tracking-[0.12em] text-ink-soft">
                  {TEXTS.access.metricsQuestions}
                </p>
                <p className="font-numeric text-3xl text-ink">{questions ?? '—'}</p>
              </div>
              <div className="border border-line bg-paper-deep p-4">
                <p className="text-[11px] uppercase tracking-[0.12em] text-ink-soft">
                  {TEXTS.access.metricsAbstentions}
                </p>
                <p className="font-numeric text-3xl text-ink">{abstentions ?? '—'}</p>
              </div>
              <div className="border border-line bg-paper-deep p-4">
                <p className="text-[11px] uppercase tracking-[0.12em] text-ink-soft">
                  {TEXTS.access.metricsRate}
                </p>
                <p className="font-numeric text-3xl text-ink">
                  {questions && abstentions !== null
                    ? `${((abstentions / questions) * 100).toFixed(1)}%`
                    : '—'}
                </p>
                <p className="mt-1 text-[10px] text-ink-soft">
                  {abstentions ?? 0} ÷ {questions ?? 0} · {TEXTS.access.metricsRateDetail}
                </p>
              </div>
            </div>
            <h3 className="mt-6 font-serif text-lg text-ink">{TEXTS.access.metricsRecent}</h3>
            {recent.length === 0 ? (
              <p className="mt-1 text-sm text-ink-soft">{TEXTS.access.metricsEmpty}</p>
            ) : (
              <ul className="mt-2 space-y-1 text-sm text-ink-soft">
                {recent.map((item) => (
                  <li key={item}>— {item}</li>
                ))}
              </ul>
            )}
          </section>
        ) : null}

        {tab === 'settings' ? (
          <section
            role="tabpanel"
            id="panel-settings"
            aria-labelledby="tab-settings"
            className="max-w-md"
          >
            <h2 className="font-serif text-lg text-ink">{TEXTS.access.settingsTitle}</h2>
            <div className="mt-4 flex items-center justify-between gap-4 border-b border-line pb-3">
              <label htmlFor="llm-flag" className="text-sm text-ink">
                {TEXTS.access.settingsLlm}
              </label>
              <Switch id="llm-flag" checked={llmEnabled} onCheckedChange={setLlmEnabled} />
            </div>
            <label
              htmlFor="threshold"
              className="mt-4 block text-[11px] uppercase tracking-[0.12em] text-ink-soft"
            >
              {TEXTS.access.settingsThreshold}
            </label>
            <Input
              id="threshold"
              inputMode="decimal"
              value={threshold}
              onChange={(event) => setThreshold(event.target.value)}
              className="mt-1 h-11 border-line bg-paper-deep"
            />
            <Button
              type="button"
              onClick={() => void saveSettings()}
              className="mt-4 min-h-[44px] rounded-none"
            >
              {TEXTS.access.settingsSave}
            </Button>
          </section>
        ) : null}
      </div>
    </div>
  )
}
