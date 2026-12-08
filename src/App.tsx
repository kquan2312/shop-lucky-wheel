import { useState } from 'react'
import './App.css'

const prizes = ['Giảm 10%', 'Freeship', 'Quà bất ngờ', 'Chúc bạn may mắn lần sau']
const normalize = (value: string) => value.replace(/\D/g, '').replace(/^84/, '').replace(/^0/, '')

function App() {
  const [phone, setPhone] = useState(''); const [busy, setBusy] = useState(false); const [result, setResult] = useState(''); const [error, setError] = useState(''); const [rotation, setRotation] = useState(0)
  function spin() { setError(''); setResult(''); const normalized = normalize(phone); if (!/^[0-9]{9,10}$/.test(normalized)) { setError('Vui lòng nhập số điện thoại Việt Nam hợp lệ.'); return }; const index = Math.floor(Math.random() * prizes.length); const key = `spin:${normalized}`; if (localStorage.getItem(key)) { setError('Số điện thoại này đã quay rồi.'); return }; setBusy(true); localStorage.setItem(key, '1'); setRotation(value => value + 1440 + index * 90); window.setTimeout(() => { setResult(prizes[index]); setBusy(false) }, 1200) }
  return <main><section className="card"><div className="eyebrow">SHOP LUCKY DAY</div><h1>Quay một vòng,<br /><span>nhận quà liền tay!</span></h1><p className="intro">Nhập số điện thoại để tham gia. Mỗi số chỉ được quay một lần.</p><div className="wheel-wrap"><div className="pointer">▼</div><div className="wheel" style={{ transform: `rotate(${rotation}deg)` }}>{prizes.map((prize, index) => <div className="slice" key={prize} style={{ transform: `rotate(${index * 90}deg) skewY(-45deg)` }}><b style={{ transform: 'skewY(45deg) rotate(45deg)' }}>{prize}</b></div>)}</div><div className="hub">QUAY</div></div><label htmlFor="phone">Số điện thoại</label><input id="phone" value={phone} onChange={event => setPhone(event.target.value)} placeholder="09xx xxx xxx" inputMode="tel" disabled={busy} /><button onClick={spin} disabled={busy}>{busy ? 'ĐANG QUAY…' : 'QUAY NGAY ✦'}</button>{result && <div className="success">🎉 {result}</div>}{error && <div className="error">{error}</div>}<small>Demo local — kết nối Supabase ở bước tiếp theo.</small></section></main>
}
export default App
