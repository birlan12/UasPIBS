import { useState } from 'react'
import api from '../../api'
import useLive from '../../useLive'
import { ORDER_STATUS, PAYMENT_STATUS } from '../../labels'
const money = n => new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', maximumFractionDigits: 0 }).format(n)
export default function AdminOrders() {
  const [orders, setOrders] = useState([])
  useLive(() => api.get('/admin/orders').then(r => setOrders(r.data.orders)).catch(() => {}))
  return <div className="staff-content"><section className="panel"><div className="panel-header"><h2>Riwayat & Monitoring Pesanan</h2></div><div className="table-wrap"><table><thead><tr><th>Pesanan</th><th>Meja</th><th>Total</th><th>Pembayaran</th><th>Status</th><th>Waktu</th></tr></thead><tbody>{orders.map(o => { const [pl, pc] = PAYMENT_STATUS[o.payment_status] || [o.payment_status, 'status--pending']; return <tr key={o.id}><td><strong>{o.order_code}</strong></td><td>{o.table_number}</td><td>{money(o.total_amount)}</td><td><span className={`status-pill ${pc}`}>{pl}</span></td><td><span className={`status-pill status--${o.status.toLowerCase()}`}>{ORDER_STATUS[o.status] || o.status}</span></td><td>{new Date(o.created_at).toLocaleString('id-ID')}</td></tr> })}</tbody></table></div></section></div>
}
