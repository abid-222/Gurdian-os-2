/* OWNER: Abir (2nd Lead - Frontend / UI / 3D)
   PURPOSE: About / 5-member team page with clear portraits, Lead Developer on top, and balanced grid
   VIVA: be ready to explain the input, the processing and the output of this file. */
import { useState } from 'react'
import { Users } from 'lucide-react'
import { Badge, Card } from '../components/ui'

const LEAD = {
  name: 'Md. Abid Hossain',
  id: 'DIU-241-15-222',
  initials: 'AH',
  photo: '/team/abid.jpg',
  pos: 'center 20%',
  role: 'Lead Developer & Full-Stack Systems Architect',
  modules: ['FastAPI Engine', 'Risk Engine (19 Rules)', 'AI Insights', 'SQLite WAL'],
  contribution: 'Architected the core FastAPI backend, behavioral risk engine, explainable EWMA + Z-score AI layer, and SQLite WAL storage.'
}

const MEMBERS = [
  {
    name: 'Abir',
    id: 'DIU-241-15-004',
    initials: 'AB',
    photo: '/team/abir.jpg',
    pos: 'center 24%',
    role: 'Frontend Experience & Process Tree',
    modules: ['Design System', 'Process Tree', 'Alerts UI', 'Overview'],
    contribution: 'Built the responsive dashboard shell, process tree visualization, alert evidence drawer, and shared UI component system.'
  },
  {
    name: 'Richi',
    id: 'DIU-241-15-176',
    initials: 'RI',
    photo: '/team/richi.jpg',
    pos: 'center 38%',
    role: 'Network & Authentication Security',
    modules: ['Auth Guard', 'Network Radar', 'Auth Logs', 'USB Monitor'],
    contribution: 'Implemented network port baseline comparison, login auditing, USB device tracking, and PBKDF2 authentication.'
  },
  {
    name: 'Sohom',
    id: 'DIU-241-15-097',
    initials: 'SO',
    photo: '/team/sohom.jpg',
    pos: 'center 18%',
    role: 'Deadlock Lab & Attack Simulation',
    modules: ['Deadlock Lab', 'Banker Algorithm', 'WFG Cycle', 'Demo Lab'],
    contribution: 'Developed the interactive Deadlock Lab (WFG, Banker safety, 3D visualizer) and controlled attack simulation scenarios.'
  },
  {
    name: 'Alfi',
    id: 'DIU-241-15-206',
    initials: 'AL',
    photo: '/team/alfi.jpg',
    pos: 'center 14%',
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
    <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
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
      <Card style={{ padding: 20, marginBottom: 0, borderColor: 'rgba(56, 189, 248, 0.35)' }}>
        <div style={{ display: 'flex', gap: 22, alignItems: 'center', flexWrap: 'wrap' }}>
          <MemberPhoto
            m={LEAD}
            style={{
              width: 200,
              height: 220,
              borderRadius: 14,
              flexShrink: 0,
              border: '2px solid rgba(56, 189, 248, 0.5)',
              boxShadow: '0 8px 24px rgba(0, 0, 0, 0.45)',
            }}
          />

          <div style={{ flex: 1, minWidth: 240 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap', marginBottom: 6 }}>
              <h4 style={{ margin: 0, color: 'var(--fg)', fontSize: 20, fontWeight: 700, border: 'none', padding: 0 }}>
                {LEAD.name}
              </h4>
              <Badge v={LEAD.id} tone="p" />
              <Badge v="LEAD DEVELOPER" tone="c" />
            </div>

            <div style={{ fontWeight: 600, color: 'var(--c)', fontSize: 13.5, marginBottom: 10 }}>
              {LEAD.role}
            </div>

            <p className="dim" style={{ fontSize: 13, margin: '0 0 14px', lineHeight: 1.6, maxWidth: 680 }}>
              {LEAD.contribution}
            </p>

            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
              {LEAD.modules.map(mod => (
                <Badge key={mod} v={mod} tone="c" />
              ))}
            </div>
          </div>
        </div>
      </Card>

      {/* ── 4-Member Balanced Grid Below ── */}
      <div className="grid" style={{ gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: 16 }}>
        {MEMBERS.map(m => (
          <Card key={m.id} style={{ padding: 0, marginBottom: 0, overflow: 'hidden', display: 'flex', flexDirection: 'column' }}>
            <div style={{ position: 'relative', width: '100%', height: 240, borderBottom: '1px solid var(--line)' }}>
              <MemberPhoto m={m} style={{ width: '100%', height: '100%' }} />
              <div style={{ position: 'absolute', top: 10, right: 10 }}>
                <Badge v={m.id} tone="c" />
              </div>
            </div>

            <div style={{ padding: 16, display: 'flex', flexDirection: 'column', flex: 1 }}>
              <h4 style={{ margin: '0 0 4px', color: 'var(--fg)', fontSize: 16, fontWeight: 700, border: 'none', padding: 0 }}>
                {m.name}
              </h4>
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
