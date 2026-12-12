/* OWNER: Richi (Network + Authentication security)
   PURPOSE: USB Devices page
   VIVA: be ready to explain the input, the processing and the output of this file. */
import { useState } from 'react'
import { Search, History, Save, Info, Usb as UsbIcon, Zap, ShieldCheck } from 'lucide-react'
import { api, saveBaseline } from '../api'
import { useScan } from '../hooks/useScan'
import { Badge, Btn, Card, ErrorBox, Table } from '../components/ui'

export default function Usb({ src, bump }) {
  const { data, loading, error, run } = useScan('usb', src)
  const [hist, setHist] = useState(null)
  const [simDevs, setSimDevs] = useState([])
  const [msg, setMsg] = useState('')
  const [err, setErr] = useState('')

  const guard = f => async () => {
    setErr('')
    setMsg('')
    try {
      await f()
    } catch (e) {
      setErr(e.message)
    }
  }

  const allRows = [...simDevs, ...(data?.rows || [])]
  const newDevs = allRows.filter(d => d.status === 'NEW')

  return (
    <div>
      {/* ── Hardware Peripherals Header ── */}
      <div className="card" style={{ padding: '16px 20px', marginBottom: 14 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: 12 }}>
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 4 }}>
              <UsbIcon size={18} color="var(--dim)" />
              <h3 style={{ margin: 0, color: 'var(--fg)', fontSize: 16, fontWeight: 600 }}>
                USB and peripheral devices
              </h3>
              <Badge v={data?.rows?.length > 0 ? `${data.rows.length} connected` : 'Monitored'} tone="g" />
            </div>
            <p className="dim" style={{ fontSize: 12, margin: '4px 0 0', maxWidth: 740, lineHeight: 1.5 }}>
              Audits hardware buses and plug-and-play devices for unauthorized external peripherals.
            </p>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <Badge v={`Platform: ${src.toUpperCase()}`} tone="c" />
          </div>
        </div>
      </div>

      {/* ── Toolbar ── */}
      <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', alignItems: 'center', marginBottom: 14 }}>
        <Btn onClick={() => run(true)} loading={loading}>
          <Search size={14} /> Scan USB
        </Btn>
        <Btn
          variant="danger"
          onClick={guard(async () => {
            const s = src === 'linux' ? 'linux' : 'windows'
            const res = await api(`/api/usb/simulate?source=${s}`, 'POST')
            if (res.device) setSimDevs([res.device])
            setMsg(`Simulated unauthorized USB: ${res.device?.name}`)
            bump?.()
          })}
        >
          <Zap size={14} /> Simulate Unauthorized USB
        </Btn>
        <Btn
          onClick={guard(async () =>
            setHist(
              (await api('/api/history/usb')).items.map(i => ({
                ...i,
                first_seen: new Date(i.first_seen * 1000).toLocaleString(),
                last_seen: new Date(i.last_seen * 1000).toLocaleString()
              }))
            )
          )}
        >
          <History size={14} /> Show History
        </Btn>
        <Btn
          onClick={guard(async () => {
            await saveBaseline('usb', src)
            run()
          })}
        >
          <Save size={14} /> Save Baseline
        </Btn>
        <span className="dim" style={{ marginLeft: 'auto', fontSize: 12 }}>
          {data?.rows?.length || 0} connected peripheral devices
        </span>
      </div>

      <ErrorBox error={error || err} errors={data?.errors} />

      {msg && (
        <div style={{ marginBottom: 10, fontSize: 12, color: 'var(--g)', display: 'flex', alignItems: 'center', gap: 6 }}>
          <ShieldCheck size={14} /> {msg}
        </div>
      )}

      {newDevs.map((d, idx) => (
        <div
          key={idx}
          className="card"
          style={{
            marginBottom: 12,
            borderLeft: '4px solid var(--a)',
            background: 'rgba(251, 191, 36, 0.08)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            flexWrap: 'wrap',
            gap: 10,
          }}
        >
          <div>
            <Badge v="NEW USB" tone="a" /> <b style={{ fontSize: 12.5 }}>{d.name}</b>{' '}
            <span className="dim mono" style={{ fontSize: 11 }}>VID:{d.vendor_id} PID:{d.product_id}</span>
          </div>
          <Btn
            variant="primary"
            className="btn-sm"
            onClick={guard(async () => {
              const s = d.source || (src === 'linux' ? 'linux' : 'windows')
              await api(`/api/usb/trust?source=${s}`, 'POST', d)
              setSimDevs(prev => prev.filter(x => x.serial !== d.serial))
              await run(true)
              bump?.()
              setMsg(`Trusted & whitelisted USB device: ${d.name}`)
            })}
          >
            Trust Device (Whitelist)
          </Btn>
        </div>
      ))}

      {data?.alerts.map((a, i) => (
        <div key={i} style={{ marginBottom: 6 }}>
          <Badge v={a.severity} /> {a.message}
        </div>
      ))}

      {src === 'linux' && data && !data.rows.length && (
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: 10,
            padding: '10px 14px',
            borderRadius: 8,
            background: 'rgba(56, 189, 248, 0.08)',
            border: '1px solid rgba(56, 189, 248, 0.25)',
            marginBottom: 14
          }}
        >
          <Info size={16} color="var(--c)" />
          <span className="dim" style={{ fontSize: 12 }}>
            WSL2 cannot see USB devices without usbipd (normal). Switch the source to windows or both.
          </span>
        </div>
      )}

      {/* ── Active USB Devices Table ── */}
      <Table
        rows={allRows}
        cols={['source', 'name', 'vendor_id', 'product_id', 'serial', 'first_seen', 'status']}
      />

      {hist && (
        <div style={{ marginTop: 16 }}>
          <Card title="USB history">
            <Table rows={hist} />
          </Card>
        </div>
      )}
    </div>
  )
}
