/**
 * pages/AIInsights.jsx  -  OWNER: Abid (Lead Developer)
 * UI for the AI layer (backend/ai).  Shows:
 *   1. anomaly gauges  - is CPU / RAM / network unusual vs this PC's own baseline?
 *   2. kill-chain strip - which attack stages the active alerts touch
 *   3. plain-English explanations with recommended next steps
 * Data comes from GET /api/ai/insights (real SQLite data, refreshed every 5 s).
 */
import { useEffect, useState } from 'react'
import { BrainCircuit } from 'lucide-react'
import { api } from '../api'
import { Badge, Card, ErrorBox } from '../components/ui'

const LEVEL_COLOR = { normal: 'var(--g)', warning: 'var(--a)', critical: 'var(--r)' }
const LABEL = { cpu: 'CPU', ram: 'RAM', rx: 'Network ↓', tx: 'Network ↑' }

export default function AIInsights({ src }) {
  const [data, setData] = useState(null)
  const [error, setError] = useState(null)

  useEffect(() => {
    let alive = true
    const load = () =>
      api(`/api/ai/insights${src && src !== 'both' ? `?source=${src}` : ''}`)
        .then(d => { if (alive) { setData(d); setError(null) } })
        .catch(e => alive && setError(e))
    load()
    const t = setInterval(load, 5000)
    return () => { alive = false; clearInterval(t) }
  }, [src])

  return (
    <div style={{ display: 'grid', gap: 12 }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
        <BrainCircuit size={22} color="var(--p)" />
        <h2 style={{ margin: 0 }}>AI Insights</h2>
        <span className="dim" style={{ fontSize: 12 }}>learns what is normal for this PC, explains what is not</span>
      </div>

      <ErrorBox error={error} />

      {data && (
        <>
          <Card title="Situation summary">
            <p style={{ margin: 0 }}>{data.narrative}</p>
          </Card>

          <Card title="Anomaly detector (EWMA + z-score)">
            {!data.ready ? (
              <p className="dim" style={{ margin: 0 }}>Learning… {data.samples} samples collected. Open Live Stream and press Snapshot to give the AI more data.</p>
            ) : (
              <div className="ai-grid">
                {data.anomalies.map(a => (
                  <div key={a.metric} className="stat" style={{ padding: 12 }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                      <b>{LABEL[a.metric] || a.metric}</b>
                      <span style={{ color: LEVEL_COLOR[a.level], fontWeight: 700 }}>{a.level.toUpperCase()}</span>
                    </div>
                    <div className="mono" style={{ fontSize: 12, margin: '6px 0' }}>now {a.value} · normal ≈ {a.baseline} · z = {a.z}</div>
                    <div className="ai-gauge"><i style={{ width: `${Math.min(100, Math.abs(a.z) * 20)}%`, background: LEVEL_COLOR[a.level] }} /></div>
                  </div>
                ))}
              </div>
            )}
          </Card>

          <Card title="Attack kill chain">
            <div className="kc-row">
              {data.kill_chain.map(s => <span key={s.stage} className={`kc-step ${s.active ? 'on' : ''}`}>{s.stage}</span>)}
            </div>
          </Card>

          <Card title={`Explained alerts (${data.explanations.length})`}>
            {data.explanations.length === 0 && <p className="dim" style={{ margin: 0 }}>Nothing to explain – no active alerts.</p>}
            {data.explanations.map((e, i) => (
              <div key={i} style={{ padding: '10px 0', borderTop: i ? '1px solid var(--line)' : 'none' }}>
                <div style={{ display: 'flex', gap: 8, alignItems: 'center', flexWrap: 'wrap' }}>
                  <Badge v={e.severity} /> <b>{e.message}</b> <span className="dim" style={{ fontSize: 11 }}>· {e.tactic}</span>
                </div>
                <div style={{ fontSize: 12, marginTop: 4 }}>{e.why}</div>
                <div style={{ fontSize: 12, marginTop: 2, color: 'var(--c)' }}>➜ {e.action}</div>
              </div>
            ))}
          </Card>
        </>
      )}
    </div>
  )
}
