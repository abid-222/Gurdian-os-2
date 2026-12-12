/**
 * pages/AIInsights.jsx  -  OWNER: Abid (Lead Developer)
 * UI for the AI layer (backend/ai). Shows:
 *   1. Situation summary + Risk Score + Collect Sample / Refresh controls
 *   2. Anomaly gauges - is CPU / RAM / network unusual vs this PC's own baseline?
 *   3. MITRE ATT&CK Kill-Chain pipeline
 *   4. Plain-English explanations with recommended next steps
 * Data comes from GET /api/ai/insights (real SQLite data, refreshed every 5 s).
 */
import { useCallback, useEffect, useState } from 'react'
import {
  BrainCircuit,
  RefreshCw,
  Activity,
  ShieldAlert,
  ShieldCheck,
  ArrowRight,
  Sparkles,
  CheckCircle2,
} from 'lucide-react'
import { api } from '../api'
import { Badge, Btn, Card, ErrorBox } from '../components/ui'

const LEVEL_COLOR = { normal: 'var(--g)', warning: 'var(--a)', critical: 'var(--r)' }
const LEVEL_TONE = { normal: 'g', warning: 'a', critical: 'r' }
const LABEL = { cpu: 'CPU Usage', ram: 'RAM Usage', rx: 'Network ↓ (RX)', tx: 'Network ↑ (TX)' }
const UNIT = { cpu: '%', ram: '%', rx: ' KB/s', tx: ' KB/s' }

export default function AIInsights({ src }) {
  const [data, setData] = useState(null)
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const [sampling, setSampling] = useState(false)

  const load = useCallback(async () => {
    setLoading(true)
    try {
      const d = await api(`/api/ai/insights${src && src !== 'both' ? `?source=${src}` : ''}`)
      setData(d)
      setError('')
    } catch (e) {
      setError(e?.message || 'Failed to load AI insights')
    } finally {
      setLoading(false)
    }
  }, [src])

  useEffect(() => {
    let alive = true
    const fetchInsights = () =>
      api(`/api/ai/insights${src && src !== 'both' ? `?source=${src}` : ''}`)
        .then(d => { if (alive) { setData(d); setError('') } })
        .catch(e => { if (alive) setError(e?.message || 'Failed to load AI insights') })
    fetchInsights()
    const t = setInterval(fetchInsights, 5000)
    return () => { alive = false; clearInterval(t) }
  }, [src])

  const collectSample = async () => {
    setSampling(true)
    setError('')
    try {
      const s = src === 'linux' ? 'linux' : 'windows'
      await api(`/api/scan/system?source=${s}&fresh=1`, 'POST')
      await load()
    } catch (e) {
      setError(e?.message || 'Failed to collect system sample')
    } finally {
      setSampling(false)
    }
  }

  const score = data?.score ?? 0
  const scoreColor = score >= 60 ? 'var(--r)' : score >= 30 ? 'var(--a)' : 'var(--g)'
  const activeStages = (data?.kill_chain || []).filter(s => s.active).length

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
      {/* ── Header Card ── */}
      <div className="card" style={{ padding: '16px 20px', marginBottom: 0 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 12 }}>
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 4, flexWrap: 'wrap' }}>
              <BrainCircuit size={20} color="var(--p)" />
              <h3 style={{ margin: 0, color: 'var(--fg)', fontSize: 16, fontWeight: 600 }}>
                AI Security Insights
              </h3>
              {data && (
                <Badge
                  v={data.ready ? `AI Ready (${data.samples} samples)` : `Learning (${data.samples}/5 samples)`}
                  tone={data.ready ? 'g' : 'a'}
                />
              )}
              {data && (
                <Badge
                  v={`Risk Score: ${score}/100`}
                  tone={score >= 60 ? 'r' : score >= 30 ? 'a' : 'g'}
                />
              )}
            </div>
            <p className="dim" style={{ fontSize: 12, margin: '4px 0 0', lineHeight: 1.5 }}>
              Explainable statistical AI (EWMA + Z-score) that learns normal host behavior and translates alerts into MITRE ATT&amp;CK stages and next steps.
            </p>
          </div>
          <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
            <Btn onClick={collectSample} loading={sampling}>
              <Activity size={14} /> Collect Sample
            </Btn>
            <Btn variant="primary" onClick={load} loading={loading}>
              <RefreshCw size={14} /> Refresh
            </Btn>
          </div>
        </div>
      </div>

      <ErrorBox error={error} />

      {data && (
        <>
          {/* ── Situation Summary ── */}
          <div
            className="card"
            style={{
              marginBottom: 0,
              borderLeft: `4px solid ${scoreColor}`,
              background: score >= 60 ? 'rgba(229, 72, 77, 0.06)' : score >= 30 ? 'rgba(251, 191, 36, 0.06)' : 'rgba(16, 185, 129, 0.05)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              gap: 14,
              flexWrap: 'wrap',
            }}
          >
            <div style={{ display: 'flex', alignItems: 'flex-start', gap: 10, flex: 1, minWidth: 240 }}>
              {score >= 30 ? <ShieldAlert size={18} color={scoreColor} style={{ marginTop: 2, flexShrink: 0 }} /> : <ShieldCheck size={18} color="var(--g)" style={{ marginTop: 2, flexShrink: 0 }} />}
              <div>
                <div style={{ fontSize: 11, fontWeight: 600, color: scoreColor, textTransform: 'uppercase', letterSpacing: '0.06em', marginBottom: 4 }}>
                  Situation Summary
                </div>
                <p style={{ margin: 0, fontSize: 13.5, lineHeight: 1.5, color: 'var(--fg)' }}>{data.narrative}</p>
              </div>
            </div>
            <div className="mono" style={{ fontSize: 11.5, color: 'var(--dim)', textAlign: 'right' }}>
              <div>Active Alerts: <b style={{ color: 'var(--fg)' }}>{data.explanations.length}</b></div>
              <div>Kill-Chain Hits: <b style={{ color: activeStages > 0 ? 'var(--r)' : 'var(--g)' }}>{activeStages}/{data.kill_chain.length}</b></div>
            </div>
          </div>

          {/* ── Anomaly Detector ── */}
          <Card title="Behavioral Anomaly Detector (EWMA + Z-Score)" style={{ marginBottom: 0 }}>
            {!data.ready ? (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: 12.5 }}>
                  <span>Building host baseline… <b>{data.samples} / 5</b> telemetry samples collected.</span>
                  <span className="dim">{Math.min(100, Math.round((data.samples / 5) * 100))}%</span>
                </div>
                <div className="ai-gauge" style={{ height: 10 }}>
                  <i style={{ width: `${Math.min(100, (data.samples / 5) * 100)}%`, background: 'var(--c)' }} />
                </div>
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 8 }}>
                  <span className="dim" style={{ fontSize: 11.5 }}>
                    Click &ldquo;Collect Sample&rdquo; a few times (or run Live Stream) to activate Z-score anomaly detection.
                  </span>
                  <Btn className="btn-sm" onClick={collectSample} loading={sampling}>
                    <Sparkles size={12} /> Collect Sample Now
                  </Btn>
                </div>
              </div>
            ) : (
              <div className="ai-grid">
                {data.anomalies.map(a => (
                  <div
                    key={a.metric}
                    style={{
                      padding: 14,
                      borderRadius: 10,
                      background: 'rgba(255,255,255,0.025)',
                      border: `1px solid ${a.level === 'critical' ? 'rgba(229,72,77,0.45)' : a.level === 'warning' ? 'rgba(251,191,36,0.35)' : 'var(--line)'}`,
                      display: 'flex',
                      flexDirection: 'column',
                      gap: 8,
                    }}
                  >
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8 }}>
                      <b style={{ fontSize: 13 }}>{LABEL[a.metric] || a.metric}</b>
                      <Badge v={a.level.toUpperCase()} tone={LEVEL_TONE[a.level] || 'c'} />
                    </div>
                    <div style={{ display: 'flex', alignItems: 'baseline', justifyContent: 'space-between' }}>
                      <span className="mono" style={{ fontSize: 20, fontWeight: 700, color: LEVEL_COLOR[a.level] }}>
                        {a.value}{UNIT[a.metric] || ''}
                      </span>
                      <span className="mono dim" style={{ fontSize: 11 }}>
                        normal ≈ {a.baseline} · z={a.z}
                      </span>
                    </div>
                    <div className="ai-gauge">
                      <i style={{ width: `${Math.max(8, Math.min(100, Math.abs(a.z) * 20))}%`, background: LEVEL_COLOR[a.level] }} />
                    </div>
                  </div>
                ))}
              </div>
            )}
          </Card>

          {/* ── Kill Chain ── */}
          <Card title="MITRE ATT&CK Kill-Chain Progression" style={{ marginBottom: 0 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
              {data.kill_chain.map((s, idx) => (
                <div key={s.stage} style={{ display: 'inline-flex', alignItems: 'center', gap: 8 }}>
                  <span
                    className={`kc-step ${s.active ? 'on' : ''}`}
                    style={{
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: 6,
                      fontWeight: s.active ? 700 : 500,
                      padding: '7px 13px',
                    }}
                  >
                    <span
                      style={{
                        width: 7,
                        height: 7,
                        borderRadius: '50%',
                        background: s.active ? '#fb7185' : 'var(--dim)',
                        boxShadow: s.active ? '0 0 8px #fb7185' : 'none',
                      }}
                    />
                    {s.stage}
                  </span>
                  {idx < data.kill_chain.length - 1 && <ArrowRight size={13} color="var(--dim)" />}
                </div>
              ))}
            </div>
          </Card>

          {/* ── Explained Alerts ── */}
          <Card title={`Explained Alerts & Remediation (${data.explanations.length})`} style={{ marginBottom: 0 }}>
            {data.explanations.length === 0 ? (
              <div style={{ display: 'flex', alignItems: 'center', gap: 8, color: 'var(--g)', fontSize: 13 }}>
                <CheckCircle2 size={16} />
                <span>All clear — no active unacknowledged alerts to explain.</span>
              </div>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                {data.explanations.map((e, i) => (
                  <div
                    key={i}
                    style={{
                      padding: 12,
                      borderRadius: 10,
                      background: 'rgba(255,255,255,0.02)',
                      border: '1px solid var(--line)',
                      borderLeft: `3px solid ${e.severity === 'HIGH' || e.severity === 'CRITICAL' ? 'var(--r)' : e.severity === 'MEDIUM' ? 'var(--a)' : 'var(--c)'}`,
                    }}
                  >
                    <div style={{ display: 'flex', gap: 8, alignItems: 'center', flexWrap: 'wrap', marginBottom: 6 }}>
                      <Badge v={e.severity} />
                      <b style={{ fontSize: 13 }}>{e.message}</b>
                      <Badge v={e.tactic} tone="p" />
                    </div>
                    <div style={{ fontSize: 12.5, color: 'var(--fg)', lineHeight: 1.5 }}>{e.why}</div>
                    <div
                      style={{
                        marginTop: 8,
                        padding: '6px 10px',
                        borderRadius: 6,
                        background: 'rgba(56, 189, 248, 0.08)',
                        border: '1px solid rgba(56, 189, 248, 0.22)',
                        fontSize: 12,
                        color: 'var(--c)',
                        display: 'flex',
                        alignItems: 'center',
                        gap: 6,
                      }}
                    >
                      <ArrowRight size={13} style={{ flexShrink: 0 }} />
                      <span><b>Next Step:</b> {e.action}</span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </Card>
        </>
      )}
    </div>
  )
}
