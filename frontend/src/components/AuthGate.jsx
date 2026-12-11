/* OWNER: Richi (Network + Authentication security)
   PURPOSE: 3D Guardian OS login / first-run choice screen
   VIVA: be ready to explain the input, the processing and the output of this file. */
import { useEffect, useRef, useState } from 'react'
import { Shield, Lock, Unlock, KeyRound, CheckCircle2, AlertTriangle, ChevronRight } from 'lucide-react'
import { api, setSessionToken } from '../api'
import { Btn } from './ui'

// Subtle full-screen cyber horizon grid + drifting constellation (never collides with foreground text)
function Guardian3DBackground({ mouseOffset }) {
  const canvasRef = useRef(null)

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')
    if (!ctx) return

    let animId = 0
    let frame = 0

    const stars = Array.from({ length: 70 }, (_, i) => ({
      x: ((i * 73) % 100) / 100,
      y: ((i * 137) % 100) / 100,
      r: (i % 2) + 0.9,
      speed: 0.00018 + (i % 4) * 0.00008,
      hue: i % 2 === 0 ? '56, 189, 248' : '16, 185, 129',
    }))

    const render = () => {
      frame++
      const w = canvas.clientWidth
      const h = canvas.clientHeight
      if (canvas.width !== w || canvas.height !== h) {
        canvas.width = w
        canvas.height = h
      }
      ctx.clearRect(0, 0, w, h)

      // Ambient top-left emerald & bottom-right cyan glow
      const g1 = ctx.createRadialGradient(w * 0.25, h * 0.35, 10, w * 0.25, h * 0.35, Math.max(w, h) * 0.55)
      g1.addColorStop(0, 'rgba(16, 185, 129, 0.14)')
      g1.addColorStop(0.5, 'rgba(56, 189, 248, 0.06)')
      g1.addColorStop(1, 'rgba(6, 9, 17, 0)')
      ctx.fillStyle = g1
      ctx.fillRect(0, 0, w, h)

      // Subtle scrolling perspective floor grid at bottom 42%
      const horizonY = h * 0.58
      const mx = mouseOffset.current.x * 28
      ctx.save()
      ctx.beginPath()
      ctx.rect(0, horizonY, w, h - horizonY)
      ctx.clip()

      const cols = 16
      for (let i = -cols; i <= cols; i++) {
        const xTop = w / 2 + i * (w / 24) + mx * 0.4
        const xBot = w / 2 + i * (w / 7) + mx
        ctx.beginPath()
        ctx.moveTo(xTop, horizonY)
        ctx.lineTo(xBot, h)
        ctx.strokeStyle = 'rgba(56, 189, 248, 0.10)'
        ctx.lineWidth = 1
        ctx.stroke()
      }
      const scroll = (frame * 0.45) % 40
      for (let row = 0; row < 10; row++) {
        const t = (row * 40 + scroll) / 400
        const y = horizonY + Math.pow(t, 1.7) * (h - horizonY)
        ctx.beginPath()
        ctx.moveTo(0, y)
        ctx.lineTo(w, y)
        ctx.strokeStyle = `rgba(16, 185, 129, ${0.03 + t * 0.11})`
        ctx.lineWidth = 1
        ctx.stroke()
      }
      ctx.restore()

      // Gentle drifting stars
      stars.forEach(st => {
        const sy = ((st.y - frame * st.speed) % 1 + 1) % 1
        const sx = st.x + mouseOffset.current.x * 0.012
        ctx.beginPath()
        ctx.arc(sx * w, sy * h, st.r, 0, Math.PI * 2)
        ctx.fillStyle = `rgba(${st.hue}, 0.38)`
        ctx.fill()
      })

      animId = requestAnimationFrame(render)
    }

    render()
    return () => {
      if (animId) cancelAnimationFrame(animId)
    }
  }, [mouseOffset])

  return (
    <canvas
      ref={canvasRef}
      style={{
        position: 'fixed',
        inset: 0,
        width: '100%',
        height: '100%',
        pointerEvents: 'none',
        zIndex: 0,
      }}
    />
  )
}

// Dedicated 3D Holographic Core Viewport (sharp, unobstructed, 60fps)
function CoreHologram({ mouseOffset }) {
  const canvasRef = useRef(null)

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')
    if (!ctx) return

    let animId = 0
    let frame = 0

    const phi = (1 + Math.sqrt(5)) / 2
    const outerVerts = [
      [-1, phi, 0], [1, phi, 0], [-1, -phi, 0], [1, -phi, 0],
      [0, -1, phi], [0, 1, phi], [0, -1, -phi], [0, 1, -phi],
      [phi, 0, -1], [phi, 0, 1], [-phi, 0, -1], [-phi, 0, 1],
    ].map(([x, y, z]) => {
      const len = Math.hypot(x, y, z)
      return [x / len, y / len, z / len]
    })

    const outerEdges = [
      [0, 11], [0, 5], [0, 1], [0, 7], [0, 10],
      [1, 5], [5, 11], [11, 10], [10, 7], [7, 1],
      [3, 9], [3, 4], [3, 2], [3, 6], [3, 8],
      [4, 9], [9, 8], [8, 6], [6, 2], [2, 4],
      [1, 9], [5, 4], [11, 2], [10, 6], [7, 8],
      [9, 5], [4, 11], [2, 10], [6, 7], [8, 1],
    ]

    const innerVerts = [
      [1, 0, 0], [-1, 0, 0], [0, 1, 0], [0, -1, 0], [0, 0, 1], [0, 0, -1],
    ]
    const innerEdges = [
      [0, 2], [0, 3], [0, 4], [0, 5],
      [1, 2], [1, 3], [1, 4], [1, 5],
      [2, 4], [4, 3], [3, 5], [5, 2],
    ]

    const render = () => {
      frame++
      const w = canvas.clientWidth
      const h = canvas.clientHeight
      if (canvas.width !== w || canvas.height !== h) {
        canvas.width = w
        canvas.height = h
      }
      ctx.clearRect(0, 0, w, h)

      const cx = w / 2
      const cy = h / 2
      const t = frame * 0.012 + mouseOffset.current.x * 0.55
      const p = frame * 0.007 + mouseOffset.current.y * 0.45
      const cosT = Math.cos(t)
      const sinT = Math.sin(t)
      const cosP = Math.cos(p)
      const sinP = Math.sin(p)

      const project = (x, y, z, rotOffset = 0) => {
        const cT = rotOffset ? Math.cos(t * rotOffset) : cosT
        const sT = rotOffset ? Math.sin(t * rotOffset) : sinT
        const x1 = x * cT - z * sT
        const z1 = x * sT + z * cT
        const y2 = y * cosP - z1 * sinP
        const z2 = y * sinP + z1 * cosP + 3.8
        if (z2 <= 0.35) return null
        const s = (Math.min(w, h) * 0.95) / z2
        return { x: cx + x1 * s, y: cy + y2 * s }
      }

      // Core glow
      const glow = ctx.createRadialGradient(cx, cy, 4, cx, cy, Math.min(w, h) * 0.48)
      glow.addColorStop(0, 'rgba(16, 185, 129, 0.24)')
      glow.addColorStop(0.55, 'rgba(56, 189, 248, 0.09)')
      glow.addColorStop(1, 'rgba(0, 0, 0, 0)')
      ctx.fillStyle = glow
      ctx.fillRect(0, 0, w, h)

      // Orbital rings
      const rings = [
        { rad: 1.52, tiltX: 0.45, color: 'rgba(16, 185, 129, 0.55)', speed: 0.024 },
        { rad: 1.76, tiltX: -0.55, color: 'rgba(56, 189, 248, 0.45)', speed: -0.018 },
      ]
      rings.forEach(rc => {
        ctx.beginPath()
        for (let a = 0; a <= 64; a++) {
          const ang = (a / 64) * Math.PI * 2
          const pr = project(Math.cos(ang) * rc.rad, Math.sin(ang) * rc.rad * rc.tiltX, Math.sin(ang) * rc.rad)
          if (!pr) continue
          if (a === 0) ctx.moveTo(pr.x, pr.y)
          else ctx.lineTo(pr.x, pr.y)
        }
        ctx.strokeStyle = rc.color
        ctx.lineWidth = 1.2
        ctx.stroke()

        const orbAng = frame * rc.speed
        const orbPr = project(Math.cos(orbAng) * rc.rad, Math.sin(orbAng) * rc.rad * rc.tiltX, Math.sin(orbAng) * rc.rad)
        if (orbPr) {
          ctx.beginPath()
          ctx.arc(orbPr.x, orbPr.y, 3.5, 0, Math.PI * 2)
          ctx.fillStyle = '#ffffff'
          ctx.shadowColor = '#34d399'
          ctx.shadowBlur = 12
          ctx.fill()
          ctx.shadowBlur = 0
        }
      })

      // Outer Icosahedron
      const projOuter = outerVerts.map(v => project(v[0] * 1.15, v[1] * 1.15, v[2] * 1.15))
      outerEdges.forEach(([a, b]) => {
        const pa = projOuter[a]
        const pb = projOuter[b]
        if (!pa || !pb) return
        ctx.beginPath()
        ctx.moveTo(pa.x, pa.y)
        ctx.lineTo(pb.x, pb.y)
        ctx.strokeStyle = 'rgba(16, 185, 129, 0.65)'
        ctx.lineWidth = 1.4
        ctx.stroke()
      })
      projOuter.forEach(pv => {
        if (!pv) return
        ctx.beginPath()
        ctx.arc(pv.x, pv.y, 3, 0, Math.PI * 2)
        ctx.fillStyle = '#38bdf8'
        ctx.fill()
      })

      // Inner Octahedron
      const pulse = 0.62 + Math.sin(frame * 0.04) * 0.06
      const projInner = innerVerts.map(v => project(v[0] * pulse, v[1] * pulse, v[2] * pulse, -1.4))
      innerEdges.forEach(([a, b]) => {
        const pa = projInner[a]
        const pb = projInner[b]
        if (!pa || !pb) return
        ctx.beginPath()
        ctx.moveTo(pa.x, pa.y)
        ctx.lineTo(pb.x, pb.y)
        ctx.strokeStyle = 'rgba(192, 132, 252, 0.85)'
        ctx.lineWidth = 1.6
        ctx.stroke()
      })

      animId = requestAnimationFrame(render)
    }

    render()
    return () => {
      if (animId) cancelAnimationFrame(animId)
    }
  }, [mouseOffset])

  return <canvas ref={canvasRef} style={{ width: '100%', height: '100%', display: 'block' }} />
}

export default function AuthGate({ authStatus, onSuccess }) {
  const isFirstRun = !authStatus.initialized
  const [setupChoice, setSetupChoice] = useState('choose')
  const [hoveredChoice, setHoveredChoice] = useState('')
  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')
  const [confirmPass, setConfirmPass] = useState('')
  const [loading, setLoading] = useState(false)
  const [err, setErr] = useState('')
  const mouseOffset = useRef({ x: 0, y: 0 })

  const handleMouseMove = e => {
    const nx = (e.clientX / window.innerWidth - 0.5) * 2
    const ny = (e.clientY / window.innerHeight - 0.5) * 2
    mouseOffset.current = { x: nx, y: ny }
  }

  const chooseOpenMode = async () => {
    setLoading(true)
    setErr('')
    try {
      const res = await api('/api/auth/setup', 'POST', { mode: 'open' })
      setSessionToken('')
      onSuccess(res)
    } catch (e) {
      setErr(e.message || 'Setup failed')
    } finally {
      setLoading(false)
    }
  }

  const handleProtectedSetup = async e => {
    e.preventDefault()
    if (password !== confirmPass) {
      setErr('Passwords do not match')
      return
    }
    setLoading(true)
    setErr('')
    try {
      const res = await api('/api/auth/setup', 'POST', {
        mode: 'protected',
        username: username.trim(),
        password,
      })
      if (res.session_token) setSessionToken(res.session_token)
      onSuccess(res)
    } catch (e2) {
      setErr(e2.message || 'Failed to enable protection')
    } finally {
      setLoading(false)
    }
  }

  const handleLogin = async e => {
    e.preventDefault()
    setLoading(true)
    setErr('')
    try {
      const res = await api('/api/auth/login', 'POST', {
        username: username.trim(),
        password,
      })
      if (res.session_token) setSessionToken(res.session_token)
      onSuccess(res)
    } catch (e2) {
      setErr(e2.message || 'Invalid User ID or Password')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div
      onMouseMove={handleMouseMove}
      style={{
        position: 'relative',
        minHeight: '100vh',
        background: 'radial-gradient(circle at 50% 35%, #111827 0%, #07090e 100%)',
        color: 'var(--fg)',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        padding: 24,
        perspective: 1200,
        overflow: 'hidden',
      }}
    >
      <style>{`
        @keyframes guardianSlideUp {
          from { opacity: 0; transform: translateY(14px) scale(0.98); }
          to   { opacity: 1; transform: translateY(0) scale(1); }
        }
        .guardian-fluid-panel {
          animation: guardianSlideUp 0.38s cubic-bezier(0.22, 1, 0.36, 1) both;
        }
        .guardian-choice-btn {
          transition: transform 0.24s cubic-bezier(0.22, 1, 0.36, 1),
                      border-color 0.24s ease,
                      box-shadow 0.24s ease,
                      background 0.24s ease;
        }
        .guardian-choice-btn:hover {
          transform: translateY(-3px) scale(1.015);
        }
      `}</style>

      <Guardian3DBackground mouseOffset={mouseOffset} />

      <div
        style={{
          position: 'relative',
          zIndex: 2,
          width: 'min(980px, 95vw)',
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))',
          gap: 32,
          alignItems: 'center',
        }}
      >
        {/* Left Command Console Identity + Dedicated 3D Core Viewport */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          <div>
            <div
              className="mono"
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: 8,
                padding: '4px 11px',
                borderRadius: 999,
                fontSize: 10.5,
                letterSpacing: '0.12em',
                color: '#34d399',
                background: 'rgba(16, 185, 129, 0.10)',
                border: '1px solid rgba(16, 185, 129, 0.30)',
                marginBottom: 12,
              }}
            >
              <span style={{ width: 6, height: 6, borderRadius: '50%', background: '#34d399', boxShadow: '0 0 8px #34d399' }} />
              HOST INTRUSION &amp; DEADLOCK MONITOR
            </div>

            <div
              className="mono"
              style={{
                fontSize: 38,
                fontWeight: 800,
                lineHeight: 1.05,
                letterSpacing: '0.10em',
                background: 'linear-gradient(135deg, #f8fafc 0%, #38bdf8 55%, #34d399 100%)',
                WebkitBackgroundClip: 'text',
                WebkitTextFillColor: 'transparent',
              }}
            >
              GUARDIAN OS
            </div>
            <div className="mono" style={{ fontSize: 11.5, color: '#94a3b8', letterSpacing: '0.16em', marginTop: 6 }}>
              KERNEL TELEMETRY &amp; INTRUSION DEFENSE
            </div>
          </div>

          {/* Dedicated Framed 3D Core Viewport */}
          <div
            style={{
              position: 'relative',
              height: 205,
              borderRadius: 14,
              background: 'rgba(8, 12, 22, 0.85)',
              border: '1px solid rgba(56, 189, 248, 0.24)',
              overflow: 'hidden',
              boxShadow: 'inset 0 0 30px rgba(16, 185, 129, 0.08)',
            }}
          >
            <CoreHologram mouseOffset={mouseOffset} />
            <div
              className="mono"
              style={{
                position: 'absolute',
                top: 10,
                left: 12,
                fontSize: 10,
                color: '#34d399',
                letterSpacing: '0.1em',
                pointerEvents: 'none',
              }}
            >
              CORE // ONLINE
            </div>
            <div
              className="mono"
              style={{
                position: 'absolute',
                bottom: 10,
                right: 12,
                fontSize: 10,
                color: '#64748b',
                letterSpacing: '0.08em',
                pointerEvents: 'none',
              }}
            >
              127.0.0.1 · ZERO CLOUD
            </div>
          </div>

          {/* 3 Clean Capability Tiles */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, minmax(0, 1fr))', gap: 10 }}>
            {[
              { k: '19 RULES', v: 'Behavioral HIDS' },
              { k: 'PBKDF2', v: 'SHA-256 Guard' },
              { k: 'WFG + BANKER', v: 'Deadlock Lab' },
            ].map(item => (
              <div
                key={item.k}
                style={{
                  padding: '10px 12px',
                  borderRadius: 10,
                  background: 'rgba(13, 18, 30, 0.85)',
                  border: '1px solid rgba(148, 163, 184, 0.16)',
                }}
              >
                <div className="mono" style={{ fontSize: 11, fontWeight: 700, color: '#38bdf8' }}>{item.k}</div>
                <div style={{ fontSize: 11, color: '#94a3b8', marginTop: 2 }}>{item.v}</div>
              </div>
            ))}
          </div>
        </div>

        {/* Crisp Security Setup / Login Card */}
        <div
          style={{
            position: 'relative',
            zIndex: 2,
            width: '100%',
            padding: 28,
            borderRadius: 18,
            background: 'rgba(13, 17, 28, 0.90)',
            border: '1px solid rgba(56, 189, 248, 0.28)',
            boxShadow: 'inset 0 1px 0 rgba(255,255,255,0.12), 0 24px 60px rgba(0, 0, 0, 0.65)',
          }}
        >
        <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 18 }}>
          <div
            style={{
              width: 42,
              height: 42,
              borderRadius: 11,
              background: 'linear-gradient(135deg, rgba(16,185,129,0.22), rgba(56,189,248,0.14))',
              border: '1px solid rgba(16, 185, 129, 0.42)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              color: '#34d399',
              boxShadow: '0 0 18px rgba(16, 185, 129, 0.25)',
            }}
          >
            {isFirstRun ? <Shield size={20} /> : <Lock size={20} />}
          </div>
          <div>
            <h2 style={{ margin: 0, fontSize: 17, fontWeight: 600 }}>
              {isFirstRun ? 'First-Time Security Setup' : 'Authenticate to Unlock'}
            </h2>
            <div className="dim" style={{ fontSize: 12 }}>
              {isFirstRun
                ? 'Choose Open Mode or protect with User ID & Password.'
                : `Account: ${authStatus.username || 'admin'}`}
            </div>
          </div>
        </div>

        {err && (
          <div
            className="guardian-fluid-panel"
            style={{
              padding: '8px 12px',
              borderRadius: 8,
              background: 'rgba(229, 72, 77, 0.14)',
              border: '1px solid rgba(229, 72, 77, 0.42)',
              color: '#fb7185',
              fontSize: 12,
              marginBottom: 14,
              display: 'flex',
              alignItems: 'center',
              gap: 8,
            }}
          >
            <AlertTriangle size={14} /> {err}
          </div>
        )}

        {isFirstRun && setupChoice === 'choose' && (
          <div key="choose" className="guardian-fluid-panel" style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            <button
              onClick={() => setSetupChoice('protected')}
              onMouseEnter={() => setHoveredChoice('protected')}
              onMouseLeave={() => setHoveredChoice('')}
              className="guardian-choice-btn"
              style={{
                textAlign: 'left',
                padding: 15,
                borderRadius: 12,
                background: hoveredChoice === 'protected' ? 'rgba(16, 185, 129, 0.14)' : 'rgba(16, 185, 129, 0.08)',
                border: `1px solid ${hoveredChoice === 'protected' ? 'rgba(16, 185, 129, 0.7)' : 'rgba(16, 185, 129, 0.35)'}`,
                boxShadow: hoveredChoice === 'protected' ? '0 10px 26px rgba(16, 185, 129, 0.18)' : 'none',
                color: 'var(--fg)',
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                gap: 12,
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                <Lock size={19} color="#34d399" />
                <div>
                  <div style={{ fontWeight: 600, fontSize: 13 }}>Protect with User ID &amp; Password</div>
                  <div className="dim" style={{ fontSize: 11, marginTop: 2 }}>
                    Lock terminal, simulation, and host controls with PBKDF2 security.
                  </div>
                </div>
              </div>
              <ChevronRight
                size={16}
                color="#34d399"
                style={{
                  transform: hoveredChoice === 'protected' ? 'translateX(4px)' : 'translateX(0)',
                  transition: 'transform 0.2s ease',
                  flexShrink: 0,
                }}
              />
            </button>

            <button
              onClick={chooseOpenMode}
              onMouseEnter={() => setHoveredChoice('open')}
              onMouseLeave={() => setHoveredChoice('')}
              disabled={loading}
              className="guardian-choice-btn"
              style={{
                textAlign: 'left',
                padding: 15,
                borderRadius: 12,
                background: hoveredChoice === 'open' ? 'rgba(56, 189, 248, 0.12)' : 'rgba(255, 255, 255, 0.03)',
                border: `1px solid ${hoveredChoice === 'open' ? 'rgba(56, 189, 248, 0.6)' : 'rgba(255, 255, 255, 0.12)'}`,
                boxShadow: hoveredChoice === 'open' ? '0 10px 26px rgba(56, 189, 248, 0.14)' : 'none',
                color: 'var(--fg)',
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                gap: 12,
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                <Unlock size={19} color="#38bdf8" />
                <div>
                  <div style={{ fontWeight: 600, fontSize: 13 }}>Keep Open &amp; Continue to Overview</div>
                  <div className="dim" style={{ fontSize: 11, marginTop: 2 }}>
                    Enter without password. You can add password protection anytime from the top bar.
                  </div>
                </div>
              </div>
              <ChevronRight
                size={16}
                color="#38bdf8"
                style={{
                  transform: hoveredChoice === 'open' ? 'translateX(4px)' : 'translateX(0)',
                  transition: 'transform 0.2s ease',
                  flexShrink: 0,
                }}
              />
            </button>
          </div>
        )}

        {isFirstRun && setupChoice === 'protected' && (
          <form key="protected-form" onSubmit={handleProtectedSetup} className="guardian-fluid-panel" style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            <div>
              <label className="dim" style={{ fontSize: 11, display: 'block', marginBottom: 4 }}>User ID (min 3 chars)</label>
              <input className="table-search" style={{ width: '100%' }} placeholder="e.g. admin" value={username} onChange={e => setUsername(e.target.value)} required />
            </div>
            <div>
              <label className="dim" style={{ fontSize: 11, display: 'block', marginBottom: 4 }}>Password (min 6 chars)</label>
              <input type="password" className="table-search" style={{ width: '100%' }} placeholder="••••••••" value={password} onChange={e => setPassword(e.target.value)} required />
            </div>
            <div>
              <label className="dim" style={{ fontSize: 11, display: 'block', marginBottom: 4 }}>Confirm Password</label>
              <input type="password" className="table-search" style={{ width: '100%' }} placeholder="••••••••" value={confirmPass} onChange={e => setConfirmPass(e.target.value)} required />
            </div>
            <div style={{ display: 'flex', gap: 8, marginTop: 4 }}>
              <Btn type="button" variant="secondary" onClick={() => setSetupChoice('choose')}>Back</Btn>
              <Btn type="submit" variant="primary" loading={loading} style={{ flex: 1, justifyContent: 'center' }}>
                <CheckCircle2 size={14} /> Create &amp; Protect
              </Btn>
            </div>
          </form>
        )}

        {!isFirstRun && (
          <form key="login-form" onSubmit={handleLogin} className="guardian-fluid-panel" style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            <div>
              <label className="dim" style={{ fontSize: 11, display: 'block', marginBottom: 4 }}>User ID</label>
              <input className="table-search" style={{ width: '100%' }} placeholder={authStatus.username || 'admin'} value={username} onChange={e => setUsername(e.target.value)} required />
            </div>
            <div>
              <label className="dim" style={{ fontSize: 11, display: 'block', marginBottom: 4 }}>Password</label>
              <input type="password" className="table-search" style={{ width: '100%' }} placeholder="••••••••" value={password} onChange={e => setPassword(e.target.value)} required />
            </div>
            <Btn type="submit" variant="primary" loading={loading} style={{ justifyContent: 'center', marginTop: 4 }}>
              <KeyRound size={14} /> Unlock Guardian OS
            </Btn>
          </form>
        )}
      </div>
      </div>
    </div>
  )
}
