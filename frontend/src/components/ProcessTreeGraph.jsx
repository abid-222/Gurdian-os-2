/**
 * components/ProcessTreeGraph.jsx  -  OWNER: Abir (Frontend / UI lead)
 *
 * Visual 3D process tree (parent -> child), top-down.
 *   - every node is a glass card with app icon, PID, CPU bar, memory
 *   - depth decides the neon colour (root = cyan, child = violet, deeper = green ...)
 *   - suspicious processes (flag != ok) pulse red
 *   - animated light packet runs down each connector (CSS only, see holo3d.css)
 *   - search box highlights matches, legend explains the colours
 * Props are unchanged (rows, openSet, onToggle, onSelect, selected, onExpandAll, onCollapseAll)
 * so Process.jsx and the Vitest tests keep working.
 */
import { useMemo, useState } from 'react'
import {
  Cpu, Folder, Globe, Terminal, Shield, Settings, Monitor, Code2, FileText,
  AlertTriangle, Network, Search,
} from 'lucide-react'

const DEPTH_COLORS = ['#38bdf8', '#a78bfa', '#34d399', '#fbbf24', '#fb923c', '#f472b6']
const MAX_CHILDREN = 14   // keep very wide branches readable
const MAX_DEPTH = 6

/** Pick an icon + colour from the process name (rule table, easy to extend). */
function getAppVisual(name = '', flag = 'ok') {
  const n = String(name).toLowerCase()
  if (flag && flag !== 'ok') return { Icon: AlertTriangle, color: '#fb7185' }
  if (/chrome|edge|firefox|brave|opera|browser/.test(n)) return { Icon: Globe, color: '#38bdf8' }
  if (/explorer|nautilus|finder/.test(n)) return { Icon: Folder, color: '#fbbf24' }
  if (/powershell|pwsh|cmd|bash|zsh|sh|terminal|conhost|wsl/.test(n)) return { Icon: Terminal, color: '#22d3ee' }
  if (/python|node|vite|uvicorn|code|java|ruby|go|rust/.test(n)) return { Icon: Code2, color: '#34d399' }
  if (/lsass|defender|msmpeng|security|guardian|antivirus/.test(n)) return { Icon: Shield, color: '#60a5fa' }
  if (/csrss|dwm|winlogon|xorg|wayland/.test(n)) return { Icon: Monitor, color: '#93c5fd' }
  if (/notepad|word|calc|editor/.test(n)) return { Icon: FileText, color: '#7dd3fc' }
  if (/svchost|services|system|smss|wininit|systemd|init/.test(n)) return { Icon: Settings, color: '#e2e8f0' }
  return { Icon: Cpu, color: '#38bdf8' }
}

function formatMem(kb) {
  if (kb == null) return '0 KB'
  const num = Number(kb)
  return num >= 1024 ? `${(num / 1024).toFixed(1)} MB` : `${Math.round(num)} KB`
}

/** One node + (recursively) its children. */
function TreeNodeBranch({ node, byParent, openSet, onToggle, onSelect, selectedKey, query, depth = 0 }) {
  const key = node.source + node.pid
  const children = byParent[key] || []
  const hasKids = children.length > 0
  const isOpen = openSet.has(key)
  const isSelected = selectedKey === key
  const isSuspect = node.flag && node.flag !== 'ok'
  const { Icon, color } = getAppVisual(node.name, node.flag)
  const lane = DEPTH_COLORS[depth % DEPTH_COLORS.length]
  const edge = isSuspect ? '#fb7185' : lane
  const match = query && String(node.name).toLowerCase().includes(query)
  const cpu = Math.min(100, Number(node.cpu) || 0)
  const visibleChildren = isOpen ? children.slice(0, MAX_CHILDREN) : []

  return (
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', position: 'relative' }}>
      <div
        className={`ptree-node ${isSuspect ? 'ptree-pulse' : ''}`}
        onClick={() => onSelect(node)}
        style={{
          minWidth: 196, maxWidth: 236, padding: '10px 12px', borderRadius: 14, cursor: 'pointer',
          background: isSelected
            ? `linear-gradient(135deg, ${edge}38, rgba(8,16,36,.96))`
            : 'linear-gradient(135deg, rgba(14,26,52,.9), rgba(7,13,30,.94))',
          border: `1.5px solid ${match ? '#facc15' : isSelected ? edge : edge + '88'}`,
          boxShadow: match
            ? '0 0 24px rgba(250,204,21,.6)'
            : `0 10px 22px rgba(0,0,0,.5), 0 0 ${isSelected ? 26 : 12}px ${edge}44, inset 0 1px 0 rgba(255,255,255,.1)`,
          display: 'flex', alignItems: 'center', gap: 10,
        }}
      >
        <div style={{
          width: 36, height: 36, borderRadius: 10, flexShrink: 0, display: 'flex', alignItems: 'center', justifyContent: 'center',
          background: `${color}22`, border: `1px solid ${color}66`, boxShadow: `0 0 14px ${color}44`,
        }}>
          <Icon size={18} color={color} />
        </div>

        <div style={{ flex: 1, minWidth: 0 }}>
          <div title={node.name} style={{
            fontSize: 12, fontWeight: 700, color: isSuspect ? '#fda4af' : '#f8fafc',
            overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap',
          }}>{node.name}</div>
          <div className="mono" style={{ fontSize: 10, color: '#94a3b8', marginTop: 2 }}>
            PID: {node.pid} · CPU: {node.cpu ?? 0}%
          </div>
          {/* CPU load bar */}
          <div style={{ height: 4, borderRadius: 4, background: 'rgba(255,255,255,.1)', margin: '4px 0 3px' }}>
            <div style={{ width: `${cpu}%`, height: '100%', borderRadius: 4, background: cpu > 60 ? '#fb7185' : edge, boxShadow: `0 0 8px ${edge}` }} />
          </div>
          <div className="mono" style={{ fontSize: 10, color: '#7dd3fc' }}>Mem: {formatMem(node.mem)}</div>
        </div>

        {hasKids && (
          <button
            onClick={e => { e.stopPropagation(); onToggle(key) }}
            title={isOpen ? 'Collapse children' : `Expand ${children.length} children`}
            style={{
              background: `${edge}28`, border: `1px solid ${edge}77`, borderRadius: 7,
              color: edge, fontSize: 11, fontWeight: 700, padding: '2px 6px', cursor: 'pointer', flexShrink: 0,
            }}
          >{isOpen ? '▾' : '▸'} {children.length}</button>
        )}
      </div>

      {hasKids && isOpen && depth < MAX_DEPTH && (
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
          {/* stem with a travelling light packet */}
          <div className="ptree-flow" style={{ width: 2, height: 20, background: `linear-gradient(180deg, ${edge}, ${edge}55)`, boxShadow: `0 0 8px ${edge}` }} />
          <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'center', gap: 16, position: 'relative', paddingTop: 14 }}>
            {visibleChildren.length > 1 && (
              <div style={{ position: 'absolute', top: 0, left: '12%', right: '12%', height: 2, background: `${edge}aa`, boxShadow: `0 0 8px ${edge}88` }} />
            )}
            {visibleChildren.map(child => (
              <div key={child.source + child.pid} style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', position: 'relative' }}>
                <div className="ptree-flow" style={{ position: 'absolute', top: -14, width: 2, height: 14, background: edge, boxShadow: `0 0 6px ${edge}` }} />
                <div style={{ position: 'absolute', top: -4, width: 0, height: 0, borderLeft: '4px solid transparent', borderRight: '4px solid transparent', borderTop: `5px solid ${edge}` }} />
                <TreeNodeBranch
                  node={child} byParent={byParent} openSet={openSet} onToggle={onToggle}
                  onSelect={onSelect} selectedKey={selectedKey} query={query} depth={depth + 1}
                />
              </div>
            ))}
          </div>
          {children.length > MAX_CHILDREN && (
            <div className="mono" style={{ fontSize: 10, color: '#94a3b8', marginTop: 6 }}>+{children.length - MAX_CHILDREN} more hidden</div>
          )}
        </div>
      )}
    </div>
  )
}

export default function ProcessTreeGraph({ rows = [], openSet, onToggle, onSelect, selected, onExpandAll, onCollapseAll }) {
  const [query, setQuery] = useState('')

  // Build parent -> children map and the list of root processes.
  const { roots, byParent, suspects } = useMemo(() => {
    const ids = new Set(rows.map(r => r.source + r.pid))
    const map = {}
    rows.forEach(r => { (map[r.source + r.ppid] ||= []).push(r) })
    const rootNodes = rows
      .filter(r => !ids.has(r.source + r.ppid) || r.ppid === 0 || r.ppid === '0')
      .sort((a, b) => (map[b.source + b.pid]?.length || 0) - (map[a.source + a.pid]?.length || 0))
      // Keep every root chain visible; the canvas is scrollable for large process sets.
    return { roots: rootNodes, byParent: map, suspects: rows.filter(r => r.flag && r.flag !== 'ok').length }
  }, [rows])

  const selectedKey = selected ? selected.source + selected.pid : ''
  const q = query.trim().toLowerCase()
  // Keep the search feedback honest: it counts matching process names in the full dataset.
  const matchingProcesses = q ? rows.filter(row => String(row.name || '').toLowerCase().includes(q)).length : rows.length
  const healthyProcesses = Math.max(0, rows.length - suspects)

  return (
    <div style={{
      borderRadius: 16, overflow: 'hidden',
      background: 'radial-gradient(circle at 50% 0%, #10244a 0%, #070e1f 62%, #04070f 100%)',
      border: '1px solid rgba(56,189,248,.32)',
      boxShadow: '0 18px 44px rgba(0,0,0,.6), inset 0 1px 0 rgba(56,189,248,.18)',
    }}>
      <div className="ptree-toolbar" style={{
        padding: '14px 18px', borderBottom: '1px solid rgba(56,189,248,.18)', background: 'rgba(8,16,36,.7)',
        display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 10,
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <Network size={16} color="#38bdf8" />
          <span style={{ fontSize: 14, fontWeight: 700, color: '#f8fafc' }}>Process Tree</span>
          <span className="mono" style={{ fontSize: 11, color: '#7dd3fc' }}>
            ({roots.length} root chains · {rows.length} processes)
          </span>
        </div>
        <div style={{ display: 'flex', gap: 6, alignItems: 'center' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 6, padding: '3px 8px', borderRadius: 8, border: '1px solid rgba(56,189,248,.3)', background: 'rgba(255,255,255,.04)' }}>
            <Search size={12} color="#7dd3fc" />
            <input
              value={query} onChange={e => setQuery(e.target.value)} placeholder="find process…" aria-label="Find process in tree"
              style={{ width: 120, margin: 0, padding: 0, border: 'none', background: 'transparent', fontSize: 11, color: '#e2e8f0' }}
            />
          </div>
          <button onClick={onExpandAll} className="btn btn-sm" style={{ background: 'rgba(56,189,248,.14)', borderColor: 'rgba(56,189,248,.35)', color: '#7dd3fc' }}>Expand All</button>
          <button onClick={onCollapseAll} className="btn btn-sm" style={{ background: 'rgba(255,255,255,.05)', borderColor: 'rgba(255,255,255,.12)', color: '#cbd5e1' }}>Collapse</button>
        </div>
      </div>

      {/* At-a-glance health summary; values always come from the live process rows. */}
      <div className="ptree-metrics">
        <div className="ptree-metric"><span className="ptree-metric-dot safe" /><strong>{healthyProcesses}</strong><span>Normal</span></div>
        <div className="ptree-metric"><span className="ptree-metric-dot danger" /><strong>{suspects}</strong><span>Flagged</span></div>
        <div className="ptree-metric"><span className="ptree-metric-dot info" /><strong>{roots.length}</strong><span>Root processes</span></div>
        <div className="ptree-metric ptree-search-result"><strong>{q ? matchingProcesses : rows.length}</strong><span>{q ? 'Search matches' : 'Tracked processes'}</span></div>
      </div>

      {/* legend */}
      <div className="ptree-legend" style={{ display: 'flex', gap: 14, flexWrap: 'wrap', padding: '9px 18px', fontSize: 10, color: '#94a3b8', borderBottom: '1px solid rgba(255,255,255,.05)' }}>
        {['Level 0 (root)', 'Level 1', 'Level 2', 'Level 3'].map((l, i) => (
          <span key={l} style={{ display: 'inline-flex', alignItems: 'center', gap: 5 }}>
            <i style={{ width: 9, height: 9, borderRadius: 3, background: DEPTH_COLORS[i], boxShadow: `0 0 8px ${DEPTH_COLORS[i]}` }} />{l}
          </span>
        ))}
        <span style={{ display: 'inline-flex', alignItems: 'center', gap: 5 }}>
          <i style={{ width: 9, height: 9, borderRadius: 3, background: '#fb7185', boxShadow: '0 0 8px #fb7185' }} />Suspicious
        </span>
      </div>

      {rows.length === 0 ? (
        <div className="ptree-empty"><Network size={28} /><strong>No process data available</strong><span>Run a fresh system scan to populate the process hierarchy.</span></div>
      ) : (
      <div className="ptree-canvas" style={{
        padding: '26px 20px 30px', overflow: 'auto', maxHeight: '62vh',
        display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 30,
      }}>
        {roots.map(root => (
          <TreeNodeBranch
            key={root.source + root.pid} node={root} byParent={byParent} openSet={openSet}
            onToggle={onToggle} onSelect={onSelect} selectedKey={selectedKey} query={q}
          />
        ))}
      </div>
      )}
    </div>
  )
}
