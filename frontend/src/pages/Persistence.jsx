/* OWNER: Alfi (Collectors, Terminal, Reports, QA)
   PURPOSE: Persistence page
   VIVA: be ready to explain the input, the processing and the output of this file. */
import { useState } from 'react'
import { Search, Save, Filter, Database, Zap, Trash2, CheckCircle2 } from 'lucide-react'
import { api, saveBaseline } from '../api'
import { useScan } from '../hooks/useScan'
import { Badge, Btn, Card, ErrorBox } from '../components/ui'

export default function Persistence({ src, bump }) {
  const { data, loading, error, run } = useScan('persistence', src)
  const [onlyNew, setOnlyNew] = useState(false)
  const [busy, setBusy] = useState(false)
  const [msg, setMsg] = useState('')
  const [err, setErr] = useState('')

  const rows = (data?.rows || []).filter(r => !onlyNew || r.status === 'NEW')
  const groups = rows.reduce((m, r) => {
    ;(m[r.type] ||= []).push(r)
    return m
  }, {})

  const save = async () => {
    try {
      await saveBaseline('persistence', src)
      run()
    } catch (e) {
      setErr(e.message)
    }
  }

  return (
    <div>
      {/* ── Persistence Watch Header ── */}
      <div className="card" style={{ padding: '16px 20px', marginBottom: 14 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: 12 }}>
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 4 }}>
              <Database size={18} color="var(--dim)" />
              <h3 style={{ margin: 0, color: 'var(--fg)', fontSize: 16, fontWeight: 600 }}>
                Persistence hooks
              </h3>
              <Badge v="Audited" tone="g" />
            </div>
            <p className="dim" style={{ fontSize: 12, margin: '4px 0 0', maxWidth: 740, lineHeight: 1.5 }}>
              Audits cron jobs (/etc/cron*), systemd services, and autostart registry entries across reboots.
            </p>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <Badge v={`Hooks: ${rows.length}`} tone="c" />
          </div>
        </div>
      </div>

      {/* ── Toolbar ── */}
      <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', alignItems: 'center', marginBottom: 14 }}>
        <Btn onClick={() => run(true)} loading={loading}>
          <Search size={14} /> Hunt Persistence
        </Btn>
        <Btn
          variant="danger"
          loading={busy}
          onClick={async () => {
            setBusy(true)
            setErr('')
            setMsg('')
            try {
              const s = src === 'linux' ? 'linux' : 'windows'
              await api(`/api/demo/${s === 'linux' ? 'port' : 'startup'}?source=${s}`, 'POST')
              await run(true)
              bump?.()
              setMsg('Simulated startup persistence entry (GuardianDemo)')
            } catch (e) {
              setErr(e.message || 'Simulation failed')
            } finally {
              setBusy(false)
            }
          }}
        >
          <Zap size={14} /> Simulate Startup Persistence
        </Btn>
        <Btn onClick={save}>
          <Save size={14} /> Save Baseline
        </Btn>
        <Btn on={onlyNew} onClick={() => setOnlyNew(!onlyNew)}>
          <Filter size={14} /> Show Only NEW
        </Btn>
        <span className="dim" style={{ marginLeft: 'auto', fontSize: 12 }}>
          {rows.length} autostart / hook entries detected
        </span>
      </div>

      {msg && (
        <div style={{ marginBottom: 10, fontSize: 12, color: 'var(--g)', display: 'flex', alignItems: 'center', gap: 6 }}>
          <CheckCircle2 size={14} /> {msg}
        </div>
      )}

      <ErrorBox error={error || err} errors={data?.errors} />

      {data?.alerts.map((a, i) => (
        <div key={i} style={{ marginBottom: 6 }}>
          <Badge v={a.severity} /> {a.message}
        </div>
      ))}

      {/* ── Autostart Groups ── */}
      <div className="grid">
        {Object.entries(groups).map(([t, l]) => (
          <Card key={t} title={`${t} (${l.length})`}>
            {l.map((r, i) => (
              <div
                key={i}
                style={{
                  padding: '8px 0',
                  borderBottom: i < l.length - 1 ? '1px solid var(--line-light)' : 'none'
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginBottom: 4, flexWrap: 'wrap' }}>
                  <Badge v={r.source} />
                  {r.status === 'NEW' && <Badge v="NEW" />}
                  <span style={{ fontWeight: 600, wordBreak: 'break-all', fontSize: 12, flex: 1 }}>
                    {r.location}
                  </span>
                  {(r.status === 'NEW' || String(r.location).includes('GuardianDemo')) && (
                    <Btn
                      variant="danger"
                      className="btn-sm"
                      onClick={async () => {
                        setErr('')
                        setMsg('')
                        try {
                          await api(`/api/persistence/remove?source=${r.source || 'windows'}`, 'POST', { location: r.location })
                          await run(true)
                          bump?.()
                          setMsg(`Removed startup entry: ${r.location}`)
                        } catch (e) {
                          setErr(e.message || 'Removal failed')
                        }
                      }}
                    >
                      <Trash2 size={12} /> Remove / Quarantine
                    </Btn>
                  )}
                </div>
                <div className="dim" style={{ fontSize: 11 }}>
                  first seen {r.first_seen || '-'}
                </div>
              </div>
            ))}
          </Card>
        ))}
      </div>

      {!rows.length && !loading && (
        <Card>
          <p className="dim" style={{ margin: 0, textAlign: 'center', padding: '16px' }}>
            Nothing to show.
          </p>
        </Card>
      )}
    </div>
  )
}
