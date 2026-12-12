import { useState } from 'react'
import api from '../../api'
import useLive from '../../useLive'
const money = n => new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', maximumFractionDigits: 0 }).format(n)
export default function AdminReports() {
  const [report, setReport] = useState(null)
  useLive(() => api.get('/admin/reports').then(r => setReport(r.data)).catch(() => {}))
  if (!report) return <div className="panel">Memuat laporan...</div>
  return <div className="staff-content"><div className="kpi-grid"><div className="kpi-card"><span>Hari Ini</span><strong>{money(report.today)}</strong><small>Paid / settled</small></div><div className="kpi-card"><span>7 Hari</span><strong>{money(report.week)}</strong><small>Paid / settled</small></div><div className="kpi-card"><span>Bulan Ini</span><strong>{money(report.month)}</strong><small>Paid / settled</small></div></div><section className="panel"><div className="panel-header"><h2>Transaksi Terbaru</h2></div><div className="table-wrap"><table><thead><tr><th>Order</th><th>Total</th><th>Status</th><th>Waktu</th></tr></thead><tbody>{report.transactions.map(x => <tr key={x.id}><td>{x.order_code}</td><td>{money(x.total_amount)}</td><td><span className="status-pill status--completed">PAID</span></td><td>{new Date(x.created_at).toLocaleString('id-ID')}</td></tr>)}</tbody></table></div></section></div>
}
