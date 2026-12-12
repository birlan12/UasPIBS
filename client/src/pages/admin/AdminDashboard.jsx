import { useState } from 'react'
import { ClipboardList, CircleDollarSign, Clock3, PackageCheck } from 'lucide-react'
import api from '../../api'
import useLive from '../../useLive'
import { ORDER_STATUS, PAYMENT_STATUS } from '../../labels'

const formatIDR = (n) => new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', maximumFractionDigits: 0 }).format(n)

export default function AdminDashboard() {
  const [data, setData] = useState(null)
  useLive(() => api.get('/admin/summary').then(r => setData(r.data)).catch(() => {}))
  if (!data) return <div className="panel">Memuat dashboard...</div>
  return <div className="staff-content">
    <div className="kpi-grid">
      <div className="kpi-card"><div className="kpi-icon"><CircleDollarSign /></div><span>Penghasilan Hari Ini</span><strong>{formatIDR(data.revenue_today)}</strong><small>Transaksi yang sudah paid</small></div>
      <div className="kpi-card"><div className="kpi-icon"><ClipboardList /></div><span>Pesanan Hari Ini</span><strong>{data.orders_today}</strong><small>Total pesanan dibuat</small></div>
      <div className="kpi-card"><div className="kpi-icon"><Clock3 /></div><span>Pesanan Aktif</span><strong>{data.active_orders}</strong><small>Belum selesai</small></div>
      <div className="kpi-card"><div className="kpi-icon"><PackageCheck /></div><span>Menu Aktif</span><strong>{data.active_menu}</strong><small>Item siap dijual</small></div>
    </div>
    <div className="two-col">
      <section className="panel"><div className="panel-header"><h2>Pesanan Terbaru</h2><a href="/admin/orders">Lihat semua</a></div><div className="table-wrap"><table><thead><tr><th>Pesanan</th><th>Meja</th><th>Total</th><th>Pembayaran</th><th>Status</th></tr></thead><tbody>{data.recent_orders.map(o => { const [pl, pc] = PAYMENT_STATUS[o.payment_status] || [o.payment_status, 'status--pending']; return <tr key={o.id}><td>{o.order_code}</td><td>{o.table_number}</td><td>{formatIDR(o.total_amount)}</td><td><span className={`status-pill ${pc}`}>{pl}</span></td><td><span className={`status-pill status--${o.status.toLowerCase()}`}>{ORDER_STATUS[o.status] || o.status}</span></td></tr> })}</tbody></table></div></section>
      <section className="panel dashboard-note"><div className="mini-logo">〰</div><h3>Alur Sushiyang</h3><p>QR meja → customer pilih menu → Midtrans → pesanan masuk → kasir proses → selesai.</p><div className="flow-pill"><span>01</span> Customer</div><div className="flow-pill"><span>02</span> Midtrans</div><div className="flow-pill"><span>03</span> Kasir</div></section>
    </div>
  </div>
}
