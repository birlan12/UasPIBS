import { Routes, Route, Navigate, useLocation } from 'react-router-dom'
import { useState } from 'react'
import { Bell, Check, ChefHat, CircleAlert, PackageCheck } from 'lucide-react'
import api from '../../api'
import StaffShell from '../../components/auth/StaffShell'
import useLive from '../../useLive'
import { ORDER_STATUS, PAYMENT_STATUS } from '../../labels'

const money = n => new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', maximumFractionDigits: 0 }).format(n)
const labels = { NEW: 'Pesanan Masuk', PREPARING: 'Sedang Dikerjakan', READY: 'Siap', COMPLETED: 'Selesai', CANCELLED: 'Dibatalkan', PENDING_PAYMENT: 'Menunggu Bayar' }

function useOrders(showHistory = false) {
  const [orders, setOrders] = useState([])
  const [notice, setNotice] = useState('')
  const load = () => api.get(`/cashier/orders?history=${showHistory ? '1' : '0'}`).then(r => setOrders(r.data.orders)).catch(() => {})
  useLive(load, 5000, order => { if (!showHistory) { setNotice(`Pesanan baru ${order.order_code}`); setTimeout(() => setNotice(''), 3500) } })
  return { orders, setOrders, notice }
}

function updateStatus(orderId, status, setOrders) { return api.patch(`/cashier/orders/${orderId}/status`, { status }).then(r => setOrders(prev => prev.map(x => x.id === orderId ? r.data.order : x))) }

function Queue() {
  const { orders, setOrders, notice } = useOrders(false)
  return <div className="staff-content">
    {notice && <div className="live-notice"><Bell size={17} /> {notice}</div>}
    <div className="queue-grid">{orders.map(order => <article key={order.id} className={`order-ticket ${order.status === 'PREPARING' ? 'ticket--working' : ''}`}><div className="ticket-top"><div><strong>{order.order_code}</strong><span>Meja {order.table_number}</span></div><span className={`status-pill status--${order.status.toLowerCase()}`}>{labels[order.status]}</span></div><div className="ticket-items">{order.items.map(i => <div key={i.id}><span>{i.qty}× {i.name}</span><b>{money(i.qty * i.price)}</b></div>)}</div><div className="ticket-total"><span>Total</span><strong>{money(order.total_amount)}</strong></div><div className="ticket-actions">{order.status === 'NEW' && <button className="primary-button" onClick={() => updateStatus(order.id, 'PREPARING', setOrders)}><ChefHat size={17} /> Proses</button>}{order.status === 'PREPARING' && <button className="primary-button" onClick={() => updateStatus(order.id, 'READY', setOrders)}><PackageCheck size={17} /> Selesai</button>}{order.status === 'READY' && <button className="secondary-button" onClick={() => updateStatus(order.id, 'COMPLETED', setOrders)}><Check size={17} /> Tutup Pesanan</button>}</div></article>)}{!orders.length && <div className="empty-panel"><CircleAlert size={28} /><h3>Tidak ada pesanan aktif</h3><p>Pesanan yang sudah dibayar akan muncul otomatis di sini.</p></div>}</div>
  </div>
}

function History() {
  const { orders } = useOrders(true)
  return <div className="staff-content"><section className="panel"><div className="table-wrap"><table><thead><tr><th>Pesanan</th><th>Meja</th><th>Total</th><th>Pembayaran</th><th>Status</th><th>Waktu</th></tr></thead><tbody>{orders.map(o => <tr key={o.id}><td>{o.order_code}</td><td>{o.table_number}</td><td>{money(o.total_amount)}</td><td><span className={`status-pill ${(PAYMENT_STATUS[o.payment_status] || [])[1]}`}>{(PAYMENT_STATUS[o.payment_status] || [o.payment_status])[0]}</span></td><td><span className={`status-pill status--${o.status.toLowerCase()}`}>{ORDER_STATUS[o.status] || o.status}</span></td><td>{new Date(o.created_at).toLocaleString('id-ID')}</td></tr>)}</tbody></table></div></section></div>
}

export default function CashierPage() {
  const location = useLocation()
  const isHistory = location.pathname.includes('history')
  return <StaffShell active={isHistory ? 'history' : 'orders'} title={isHistory ? 'Riwayat Pesanan' : 'Pesanan Masuk'} subtitle={isHistory ? 'Lihat transaksi yang sudah diproses.' : 'Notifikasi real-time pesanan customer yang sudah dibayar.'}><Routes><Route path="/" element={<Queue />} /><Route path="/history" element={<History />} /><Route path="*" element={<Navigate to="/cashier" replace />} /></Routes></StaffShell>
}
