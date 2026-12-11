/* OWNER: Sohom (Deadlock Lab + Attack demo)
   PURPOSE: Demo page wrapper (intentionally tiny: all logic lives in components/AttackSimulator.jsx)
   VIVA: be ready to explain the input, the processing and the output of this file. */
import AttackSimulator from '../components/AttackSimulator'

export default function Demo({ src }) {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
      <AttackSimulator src={src} />
    </div>
  )
}
