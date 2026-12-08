import { useState } from 'react'
import { createClient } from '@supabase/supabase-js'
import './App.css'

const prizes = ['Giảm 25%', 'Giảm 30%', 'Giảm 35%', 'Giảm 40%', 'Giảm 45%', 'Tặng 1 slot test khi thuê fes']
const normalize = (value: string) => value.replace(/\D/g, '').replace(/^84/, '').replace(/^0/, '')
const supabase = createClient(import.meta.env.VITE_SUPABASE_URL, import.meta.env.VITE_SUPABASE_ANON_KEY)
const colors = ['#fb923c', '#f59e0b', '#eab308', '#22c55e', '#06b6d4', '#8b5cf6']
const point = (angle: number, radius = 190) => { const radians = (angle - 90) * Math.PI / 180; return `${200 + radius * Math.cos(radians)} ${200 + radius * Math.sin(radians)}` }
const sectorPath = (index: number) => { const start = point(index * 60); const end = point((index + 1) * 60); return `M 200 200 L ${start} A 190 190 0 0 1 ${end} Z` }

function App() {
  const [phone, setPhone] = useState(''); const [busy, setBusy] = useState(false); const [result, setResult] = useState(''); const [error, setError] = useState(''); const [rotation, setRotation] = useState(0)
  async function spin() { setError(''); setResult(''); const normalized = normalize(phone); if (!/^[0-9]{9,10}$/.test(normalized)) { setError('Vui lòng nhập số điện thoại Việt Nam hợp lệ.'); return }; setBusy(true); const { data, error: rpcError } = await supabase.rpc('spin_wheel', { input_phone: phone }); if (rpcError) { setBusy(false); setError(rpcError.message.includes('ALREADY_SPUN') ? 'Số điện thoại này đã quay rồi.' : 'Không thể quay lúc này, vui lòng thử lại.'); return }; const index = Math.max(0, prizes.indexOf(data?.[0]?.prize_label ?? '')); setRotation(value => value + 1440 + index * 60); window.setTimeout(() => { setResult(data?.[0]?.prize_label ?? 'Bạn đã nhận được phần quà!'); setBusy(false) }, 1200) }
  return <main><section className="card"><div className="eyebrow">SHOP LUCKY DAY</div><h1>Quay một vòng,<br /><span>nhận quà liền tay!</span></h1><p className="intro">Nhập số điện thoại để tham gia. Mỗi số chỉ được quay một lần.</p><div className="wheel-wrap"><div className="pointer">▼</div><svg className="wheel-svg" viewBox="0 0 400 400" style={{ transform: `rotate(${rotation}deg)` }}>{prizes.map((prize, index) => <g key={prize}><path d={sectorPath(index)} fill={colors[index]} /><text className="wheel-label" transform={`rotate(${index * 60 + 30} 200 200)`} x="200" y="83"><tspan x="200" dy="0">{index === 5 ? 'Tặng 1 slot test' : prize}</tspan>{index === 5 && <tspan x="200" dy="21">khi thuê fes</tspan>}</text></g>)}<circle cx="200" cy="200" r="190" fill="none" stroke="#431407" strokeWidth="12" /><circle cx="200" cy="200" r="43" fill="#fff" stroke="#431407" strokeWidth="8" /></svg><div className="hub">QUAY</div></div><label htmlFor="phone">Số điện thoại</label><input id="phone" value={phone} onChange={event => setPhone(event.target.value)} placeholder="09xx xxx xxx" inputMode="tel" disabled={busy} /><button onClick={spin} disabled={busy}>{busy ? 'ĐANG QUAY…' : 'QUAY NGAY ✦'}</button>{result && <div className="success">🎉 {result}</div>}{error && <div className="error">{error}</div>}<small>Thông tin chỉ dùng để xác nhận lượt chơi.</small></section></main>
}
export default App
