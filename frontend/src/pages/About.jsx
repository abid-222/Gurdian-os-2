/* OWNER: Abir (2nd Lead - Frontend / UI / 3D)
   PURPOSE: About / 5-member team page with clear portraits, Lead Developer on top, and balanced grid
   VIVA: be ready to explain the input, the processing and the output of this file. */
import { useState } from 'react'
import { Users, ShieldCheck } from 'lucide-react'
import { Badge, Card } from '../components/ui'

const LEAD = {
  name: 'Md. Abid Hossain',
  id: 'DIU-241-15-222',
  initials: 'AH',
  photo: '/team/abid.jpg',
  pos: 'center 32%',
  scale: 1.48,
  role: 'Lead Developer & Full-Stack Systems Architect',
  modules: ['FastAPI Engine', 'Risk Engine (19 Rules)', 'AI Insights', 'SQLite WAL'],
  highlights: [
    { k: '19 RULES', v: 'Behavioral Engine' },
    { k: 'EWMA + Z', v: 'Explainable AI' },
    { k: 'SQLITE WAL', v: 'Forensic Store' },
  ],
  contribution: 'Architected the core FastAPI backend, behavioral risk engine, explainable EWMA + Z-score AI layer, and SQLite WAL storage.'
}

const MEMBERS = [
  {
    name: 'Md. Abiur Rahman',
    id: 'DIU-241-15-004',
    initials: 'AR',
    photo: '/team/abir.jpg',
    pos: 'center 26%',
    scale: 1.08,
    role: 'Frontend Experience & Process Tree',
    modules: ['Design System', 'Process Tree', 'Alerts UI', 'Overview'],
    contribution: 'Built the responsive dashboard shell, process tree visualization, alert evidence drawer, and shared UI component system.'
  },
  {
    name: 'Sohom Roy',
    id: 'DIU-241-15-097',
    initials: 'SR',
    photo: '/team/sohom.jpg',
    pos: 'center 18%',
    scale: 1.08,
    role: 'Deadlock Lab & Attack Simulation',
    modules: ['Deadlock Lab', 'Banker Algorithm', 'WFG Cycle', 'Demo Lab'],
    contribution: 'Developed the interactive Deadlock Lab (WFG, Banker safety, 3D visualizer) and controlled attack simulation scenarios.'
  },
  {
    name: 'Most. Richi Khatun',
    id: 'DIU-241-15-176',
    initials: 'RK',
    photo: '/team/richi.jpg',
    pos: 'center 52%',
    scale: 1.28,
    role: 'Network & Authentication Security',
    modules: ['Auth Guard', 'Network Radar', 'Auth Logs', 'USB Monitor'],
    contribution: 'Implemented network port baseline comparison, login auditing, USB device tracking, and PBKDF2 authentication.'
  },
  {
    name: 'Alfi Rahman',
    id: 'DIU-241-15-206',
    initials: 'AF',
    photo: '/team/alfi.jpg',
    pos: 'center 16%',
    scale: 1.1,
    role: 'OS Monitoring, Reports & QA',
    modules: ['Safe Terminal', 'File Vault', 'Reports Export', 'QA Suite'],
    contribution: 'Engineered the sandboxed WebSocket terminal, SHA-256 file integrity vault, JSON/HTML reporting, and contract tests.'
  }
]

function MemberPhoto({ m, style }) {
  const [imgErr, setImgErr] = useState(false)
  if (!imgErr && m.photo) {
    return (
      <img
        src={m.photo}
        alt={m.name}
        onError={() => setImgErr(true)}
        style={{
          objectFit: 'cover',
          objectPosition: m.pos || 'center top',
          transform: m.scale ? `scale(${m.scale})` : undefined,
          transformOrigin: m.pos || 'center center',
          display: 'block',
          background: 'var(--bg)',
          ...style,
        }}
      />
    )
  }
  return (
    <div
      style={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        background: 'rgba(255,255,255,0.05)',
        color: 'var(--fg)',
        fontSize: 28,
        fontWeight: 800,
        ...style,
      }}
    >
      {m.initials}
    </div>
  )
}

export default function About() {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 8 }}>
        <h3 style={{ margin: 0, color: 'var(--fg)', fontSize: 16, display: 'flex', alignItems: 'center', gap: 8 }}>
          <Users size={18} color="var(--c)" />
          <span>Team Members &amp; Roles</span>
        </h3>
        <span className="dim" style={{ fontSize: 12 }}>
          5 Contributing Members · Smart OS Guardian
        </span>
      </div>

      {/* ── Featured Lead Developer Card on Top ── */}
      <Card
        style={{
          padding: 22,
          marginBottom: 0,
          borderColor: 'rgba(56, 189, 248, 0.4)',
          background: 'linear-gradient(135deg, rgba(16, 24, 42, 0.96) 0%, rgba(12, 22, 36, 0.92) 100%)',
        }}
      >
        <div style={{ display: 'flex', gap: 24, alignItems: 'center', flexWrap: 'wrap' }}>
          <div
            style={{
              width: 220,
              height: 240,
              borderRadius: 16,
              overflow: 'hidden',
              flexShrink: 0,
              border: '2px solid rgba(56, 189, 248, 0.55)',
              boxShadow: '0 10px 28px rgba(0, 0, 0, 0.5)',
            }}
          >
            <MemberPhoto m={LEAD} style={{ width: '100%', height: '100%' }} />
          </div>

          <div style={{ flex: 1, minWidth: 260 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap', marginBottom: 6 }}>
              <h4 style={{ margin: 0, color: 'var(--fg)', fontSize: 22, fontWeight: 700, border: 'none', padding: 0 }}>
                {LEAD.name}
              </h4>
              <Badge v={LEAD.id} tone="p" />
              <span
                className="mono"
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: 5,
                  fontSize: 10.5,
                  fontWeight: 700,
                  padding: '3px 9px',
                  borderRadius: 999,
                  color: '#34d399',
                  background: 'rgba(16, 185, 129, 0.14)',
                  border: '1px solid rgba(16, 185, 129, 0.35)',
                }}
              >
                <ShieldCheck size={12} /> LEAD DEVELOPER
              </span>
            </div>

            <div style={{ fontWeight: 600, color: 'var(--c)', fontSize: 14, marginBottom: 10 }}>
              {LEAD.role}
            </div>

            <p className="dim" style={{ fontSize: 13, margin: '0 0 14px', lineHeight: 1.6, maxWidth: 680 }}>
              {LEAD.contribution}
            </p>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(140px, 1fr))', gap: 10, marginBottom: 14, maxWidth: 520 }}>
              {LEAD.highlights.map(h => (
                <div
                  key={h.k}
                  style={{
                    padding: '8px 12px',
                    borderRadius: 10,
                    background: 'rgba(255, 255, 255, 0.03)',
                    border: '1px solid var(--line)',
                  }}
                >
                  <div className="mono" style={{ fontSize: 11, fontWeight: 700, color: 'var(--c)' }}>{h.k}</div>
                  <div style={{ fontSize: 11, color: 'var(--dim)', marginTop: 2 }}>{h.v}</div>
                </div>
              ))}
            </div>

            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
              {LEAD.modules.map(mod => (
                <Badge key={mod} v={mod} tone="c" />
              ))}
            </div>
          </div>
        </div>
      </Card>

      {/* ── 4-Column Single Row (Left: Abiur & Sohom, Right: Richi & Alfi) ── */}
      <div className="grid" style={{ gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: 16 }}>
        {MEMBERS.map(m => (
          <Card key={m.id} style={{ padding: 0, marginBottom: 0, overflow: 'hidden', display: 'flex', flexDirection: 'column' }}>
            <div style={{ position: 'relative', width: '100%', height: 270, overflow: 'hidden', borderBottom: '1px solid var(--line)' }}>
              <MemberPhoto m={m} style={{ width: '100%', height: '100%' }} />
              <div
                style={{
                  position: 'absolute',
                  inset: 0,
                  background: 'linear-gradient(to top, rgba(16, 22, 38, 0.92) 0%, transparent 32%)',
                  pointerEvents: 'none',
                }}
              />
            </div>

            <div style={{ padding: 16, display: 'flex', flexDirection: 'column', flex: 1 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8, marginBottom: 4, flexWrap: 'wrap' }}>
                <h4 style={{ margin: 0, color: 'var(--fg)', fontSize: 16, fontWeight: 700, border: 'none', padding: 0 }}>
                  {m.name}
                </h4>
                <Badge v={m.id} tone="c" />
              </div>

              <div style={{ fontWeight: 600, color: 'var(--g)', fontSize: 12, marginBottom: 8 }}>
                {m.role}
              </div>

              <p className="dim" style={{ fontSize: 12, margin: '0 0 12px', lineHeight: 1.5, flex: 1 }}>
                {m.contribution}
              </p>

              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
                {m.modules.map(mod => (
                  <Badge key={mod} v={mod} tone="c" />
                ))}
              </div>
            </div>
          </Card>
        ))}
      </div>
    </div>
  )
}
