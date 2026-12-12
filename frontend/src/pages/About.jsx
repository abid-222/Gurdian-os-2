/* OWNER: Abir (2nd Lead - Frontend / UI / 3D)
   PURPOSE: About / 5-member team page
   VIVA: be ready to explain the input, the processing and the output of this file. */
import { Users } from 'lucide-react'
import { Badge, Card } from '../components/ui'

const TEAM = [
  {
    name: 'Md. Abid Hossain',
    id: 'DIU-241-15-222',
    initials: 'AH',
    role: 'Team Lead & Full-Stack Systems Architect',
    lead: true,
    modules: ['FastAPI Engine', 'Risk Engine (19 Rules)', 'AI Insights', 'SQLite WAL'],
    contribution: 'Architected the core FastAPI backend, behavioral risk engine, explainable EWMA + Z-score AI layer, and SQLite WAL storage.'
  },
  {
    name: 'Abir',
    id: 'Member #2',
    initials: 'AB',
    role: '2nd Lead — Frontend Experience & Process Tree',
    lead: false,
    modules: ['Design System', 'Process Tree', 'Alerts UI', 'Overview'],
    contribution: 'Built the responsive dashboard shell, process tree visualization, alert evidence drawer, and shared UI component system.'
  },
  {
    name: 'Richi',
    id: 'Member #3',
    initials: 'RI',
    role: 'Network & Authentication Security',
    lead: false,
    modules: ['Auth Guard', 'Network Radar', 'Auth Logs', 'USB Monitor'],
    contribution: 'Implemented network port baseline comparison, login auditing, USB device tracking, and PBKDF2 authentication.'
  },
  {
    name: 'Sohom',
    id: 'Member #4',
    initials: 'SO',
    role: 'Deadlock Lab & Attack Simulation',
    lead: false,
    modules: ['Deadlock Lab', 'Banker Algorithm', 'WFG Cycle', 'Demo Lab'],
    contribution: 'Developed the interactive Deadlock Lab (WFG, Banker safety, 3D visualizer) and controlled attack simulation scenarios.'
  },
  {
    name: 'Alfi',
    id: 'Member #5',
    initials: 'AL',
    role: 'OS Monitoring, Reports & QA',
    lead: false,
    modules: ['Safe Terminal', 'File Vault', 'Reports Export', 'QA Suite'],
    contribution: 'Engineered the sandboxed WebSocket terminal, SHA-256 file integrity vault, JSON/HTML reporting, and contract tests.'
  }
]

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

      <div className="grid" style={{ gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))' }}>
        {TEAM.map(m => (
          <Card key={`${m.id}-${m.initials}`} style={{ padding: 16, marginBottom: 0 }}>
            <div style={{ display: 'flex', gap: 12, alignItems: 'flex-start' }}>
              <div
                style={{
                  width: 46,
                  height: 46,
                  borderRadius: 12,
                  background: m.lead
                    ? 'linear-gradient(135deg, rgba(99,102,241,0.3) 0%, rgba(56,189,248,0.3) 100%)'
                    : 'rgba(255,255,255,0.06)',
                  border: `1px solid ${m.lead ? 'rgba(99,102,241,0.5)' : 'var(--line)'}`,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  color: m.lead ? 'var(--c)' : 'var(--fg)',
                  fontSize: 16,
                  fontWeight: 800,
                  flexShrink: 0,
                }}
              >
                {m.initials}
              </div>

              <div style={{ flex: 1, minWidth: 0 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8, marginBottom: 3 }}>
                  <h4 style={{ margin: 0, color: 'var(--fg)', fontSize: 15, fontWeight: 700, border: 'none', padding: 0 }}>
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
