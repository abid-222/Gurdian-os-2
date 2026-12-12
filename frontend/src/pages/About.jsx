/* OWNER: Abir (2nd Lead - Frontend / UI / 3D)
   PURPOSE: About / 5-member team page with portraits and roles
   VIVA: be ready to explain the input, the processing and the output of this file. */
import { useState } from 'react'
import { Users } from 'lucide-react'
import { Badge, Card } from '../components/ui'

const TEAM = [
  {
    name: 'Md. Abid Hossain',
    id: 'DIU-241-15-222',
    initials: 'AH',
    photo: '/team/abid.jpg',
    role: 'Team Lead & Full-Stack Systems Architect',
    lead: true,
    modules: ['FastAPI Engine', 'Risk Engine (19 Rules)', 'AI Insights', 'SQLite WAL'],
    contribution: 'Architected the core FastAPI backend, behavioral risk engine, explainable EWMA + Z-score AI layer, and SQLite WAL storage.'
  },
  {
    name: 'Abir',
    id: 'DIU-241-15-004',
    initials: 'AB',
    photo: '/team/abir.jpg',
    role: '2nd Lead — Frontend Experience & Process Tree',
    lead: false,
    modules: ['Design System', 'Process Tree', 'Alerts UI', 'Overview'],
    contribution: 'Built the responsive dashboard shell, process tree visualization, alert evidence drawer, and shared UI component system.'
  },
  {
    name: 'Richi',
    id: 'DIU-241-15-176',
    initials: 'RI',
    photo: '/team/richi.jpg',
    role: 'Network & Authentication Security',
    lead: false,
    modules: ['Auth Guard', 'Network Radar', 'Auth Logs', 'USB Monitor'],
    contribution: 'Implemented network port baseline comparison, login auditing, USB device tracking, and PBKDF2 authentication.'
  },
  {
    name: 'Sohom',
    id: 'DIU-241-15-097',
    initials: 'SO',
    photo: '/team/sohom.jpg',
    role: 'Deadlock Lab & Attack Simulation',
    lead: false,
    modules: ['Deadlock Lab', 'Banker Algorithm', 'WFG Cycle', 'Demo Lab'],
    contribution: 'Developed the interactive Deadlock Lab (WFG, Banker safety, 3D visualizer) and controlled attack simulation scenarios.'
  },
  {
    name: 'Alfi',
    id: 'DIU-241-15-206',
    initials: 'AL',
    photo: '/team/alfi.jpg',
    role: 'OS Monitoring, Reports & QA',
    lead: false,
    modules: ['Safe Terminal', 'File Vault', 'Reports Export', 'QA Suite'],
    contribution: 'Engineered the sandboxed WebSocket terminal, SHA-256 file integrity vault, JSON/HTML reporting, and contract tests.'
  }
]

function MemberAvatar({ m }) {
  const [imgErr, setImgErr] = useState(false)
  if (!imgErr && m.photo) {
    return (
      <img
        src={m.photo}
        alt={m.name}
        onError={() => setImgErr(true)}
        style={{
          width: 92,
          height: 92,
          borderRadius: 14,
          objectFit: 'cover',
          objectPosition: 'center top',
          flexShrink: 0,
          border: `2px solid ${m.lead ? 'var(--c)' : 'rgba(56, 189, 248, 0.35)'}`,
          boxShadow: m.lead ? '0 0 18px rgba(56, 189, 248, 0.25)' : '0 4px 12px rgba(0, 0, 0, 0.35)',
          background: 'var(--bg)',
        }}
      />
    )
  }
  return (
    <div
      style={{
        width: 92,
        height: 92,
        borderRadius: 14,
        background: m.lead
          ? 'linear-gradient(135deg, rgba(99,102,241,0.3) 0%, rgba(56,189,248,0.3) 100%)'
          : 'rgba(255,255,255,0.06)',
        border: `2px solid ${m.lead ? 'rgba(99,102,241,0.5)' : 'var(--line)'}`,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        color: m.lead ? 'var(--c)' : 'var(--fg)',
        fontSize: 22,
        fontWeight: 800,
        flexShrink: 0,
      }}
    >
      {m.initials}
    </div>
  )
}

export default function About() {
  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14, flexWrap: 'wrap', gap: 8 }}>
        <h3 style={{ margin: 0, color: 'var(--fg)', fontSize: 16, display: 'flex', alignItems: 'center', gap: 8 }}>
          <Users size={18} color="var(--c)" />
          <span>Team Members &amp; Roles</span>
        </h3>
        <span className="dim" style={{ fontSize: 12 }}>
          5 Contributing Members · Smart OS Guardian
        </span>
      </div>

      <div className="grid" style={{ gridTemplateColumns: 'repeat(auto-fit, minmax(360px, 1fr))' }}>
        {TEAM.map(m => (
          <Card key={`${m.id}-${m.initials}`} style={{ padding: 18, marginBottom: 0 }}>
            <div style={{ display: 'flex', gap: 16, alignItems: 'flex-start' }}>
              <MemberAvatar m={m} />

              <div style={{ flex: 1, minWidth: 0 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8, marginBottom: 4, flexWrap: 'wrap' }}>
                  <h4 style={{ margin: 0, color: 'var(--fg)', fontSize: 15.5, fontWeight: 700, border: 'none', padding: 0 }}>
                    {m.name}
                  </h4>
                  <Badge v={m.id} tone={m.lead ? 'p' : 'c'} />
                </div>

                <div style={{ fontWeight: 600, color: m.lead ? 'var(--c)' : 'var(--g)', fontSize: 12, marginBottom: 8 }}>
                  {m.role}
                </div>

                <p className="dim" style={{ fontSize: 12, margin: '0 0 10px', lineHeight: 1.5 }}>
                  {m.contribution}
                </p>

                <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
                  {m.modules.map(mod => (
                    <Badge key={mod} v={mod} tone="c" />
                  ))}
                </div>
              </div>
            </div>
          </Card>
        ))}
      </div>
    </div>
  )
}
