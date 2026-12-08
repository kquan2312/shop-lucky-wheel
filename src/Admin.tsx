import { useEffect, useState } from 'react'
import { createClient } from '@supabase/supabase-js'
import './admin.css'

type Spin = { id: string; phone_normalized: string; prize_id: string; created_at: string }
type Prize = { id: string; label: string }
const supabase = createClient(import.meta.env.VITE_SUPABASE_URL, import.meta.env.VITE_SUPABASE_ANON_KEY)

export default function Admin() {
  const [spins, setSpins] = useState<Spin[]>([]); const [prizes, setPrizes] = useState<Record<string, string>>({}); const [loading, setLoading] = useState(true); const [error, setError] = useState('')
  async function load() { setLoading(true); setError(''); const [{ data: spinData, error: spinError }, { data: prizeData, error: prizeError }] = await Promise.all([supabase.from('wheel_spins').select('id,phone_normalized,prize_id,created_at').order('created_at', { ascending: false }), supabase.from('wheel_prizes').select('id,label')]); if (spinError || prizeError) setError('Không thể tải lịch sử. Hãy chạy policy đọc dữ liệu trong Supabase.'); setSpins(spinData ?? []); setPrizes(Object.fromEntries(((prizeData ?? []) as Prize[]).map(prize => [prize.id, prize.label]))); setLoading(false) }
  useEffect(() => { load() }, [])
  return <main className="admin-page"><div className="admin-head"><div><p className="admin-kicker">MEOWIIE RENTAL</p><h1>Lịch sử tham gia</h1><p>Đã có {spins.length} lượt quay</p></div><button onClick={load}>↻ Làm mới</button></div>{error && <div className="admin-error">{error}</div>}{loading ? <div className="admin-empty">Đang tải…</div> : <div className="table-wrap"><table><thead><tr><th>Thời gian</th><th>Số điện thoại</th><th>Phần thưởng</th></tr></thead><tbody>{spins.map(spin => <tr key={spin.id}><td>{new Date(spin.created_at).toLocaleString('vi-VN')}</td><td>{spin.phone_normalized}</td><td>{prizes[spin.prize_id] ?? 'Không xác định'}</td></tr>)}</tbody></table>{!spins.length && <div className="admin-empty">Chưa có lượt tham gia.</div>}</div>}<a className="back-link" href="/">← Về vòng quay</a></main>
}
