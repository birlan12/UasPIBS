import { useEffect, useMemo, useState } from 'react'
import { useSearchParams, useNavigate } from 'react-router-dom'
import { ArrowLeft, CheckCircle2, CreditCard, Loader2, RefreshCw, Timer, XCircle } from 'lucide-react'
import { motion } from 'framer-motion'
import api from '../../api'

const formatIDR = (n) => new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', maximumFractionDigits: 0 }).format(n)

function loadCart(table, token) {
  return JSON.parse(localStorage.getItem(`sushiyang_cart_${token || table || 'guest'}`) || '[]')
}

export default function CustomerOrder() {
  const [params] = useSearchParams()
  const table = params.get('table') || ''
  const token = params.get('token') || ''
  const navigate = useNavigate()
  const [cart] = useState(() => loadCart(table, token))
  const [order, setOrder] = useState(null)
  const [creating, setCreating] = useState(false)
  const [paying, setPaying] = useState(false)
  const [message, setMessage] = useState('')

  const total = useMemo(() => cart.reduce((s, x) => s + x.item.price * x.qty, 0), [cart])

  useEffect(() => {
    const savedOrderId = localStorage.getItem(`sushiyang_last_order_${token || table}`)
    if (savedOrderId) syncOrder(savedOrderId)
  }, [table, token])

  const finished = order && ['COMPLETED', 'CANCELLED'].includes(order.status)
  useEffect(() => {
    if (!order?.id || finished) return
    const timer = setInterval(() => (order.payment_status === 'UNPAID' ? syncOrder(order.id) : fetchOrder(order.id)), 3000)
    return () => clearInterval(timer)
  }, [order?.id, order?.payment_status, finished])

  async function fetchOrder(id) {
    try {
      const res = await api.get(`/public/orders/${id}?table=${encodeURIComponent(table)}&token=${encodeURIComponent(token)}`)
      setOrder(res.data.order)
    } catch {}
  }

  // Minta server mengecek status pembayaran ke Midtrans (tidak bergantung pada webhook), lalu ambil data terbaru.
  async function syncOrder(id) {
    try { await api.post(`/payments/${id}/sync`, { table, token }) } catch {}
    await fetchOrder(id)
  }

  function newOrder() {
    localStorage.removeItem(`sushiyang_last_order_${token || table}`)
    setOrder(null)
    navigate(`/?table=${encodeURIComponent(table)}&token=${encodeURIComponent(token)}`)
  }

  async function cancelOrder() {
    if (!order?.id || !confirm('Batalkan pesanan ini?')) return
    try {
      const res = await api.post(`/payments/${order.id}/cancel`, { table, token })
      setMessage('')
      await fetchOrder(res.data.order.id)
    } catch (err) {
      setMessage(err.response?.data?.message || 'Gagal membatalkan pesanan.')
      fetchOrder(order.id)
    }
  }

  async function createOrder() {
    if (!cart.length) return
    try {
      setCreating(true)
      const payload = {
        table,
        token,
        items: cart.map(x => ({ menu_item_id: x.item.id, qty: x.qty }))
      }
      const res = await api.post('/public/orders', payload)
      setOrder(res.data.order)
      localStorage.setItem(`sushiyang_last_order_${token || table}`, String(res.data.order.id))
      localStorage.removeItem(`sushiyang_cart_${token || table || 'guest'}`)
    } catch (err) {
      setMessage(err.response?.data?.message || 'Gagal membuat pesanan.')
    } finally {
      setCreating(false)
    }
  }

  async function pay() {
    if (!order?.id) return
    try {
      setPaying(true)
      const config = await api.get('/public/config')
      if (!config.data.midtransClientKey) throw new Error('MIDTRANS_CLIENT_KEY belum diisi di .env server.')
      if (!window.snap) {
        await new Promise((resolve, reject) => {
          const script = document.createElement('script')
          script.src = 'https://app.sandbox.midtrans.com/snap/snap.js'
          script.setAttribute('data-client-key', config.data.midtransClientKey)
          script.onload = resolve
          script.onerror = () => reject(new Error('Snap.js gagal dimuat. Periksa koneksi internet.'))
          document.body.appendChild(script)
        })
      }
      const res = await api.post(`/payments/${order.id}/snap-token`, { table, token })
      window.snap.pay(res.data.token, {
        onSuccess: () => { setMessage(''); syncOrder(order.id) },
        onPending: () => { setMessage('Menunggu pembayaran kamu diselesaikan.'); syncOrder(order.id) },
        onError: () => { setMessage('Pembayaran gagal. Silakan coba lagi.'); syncOrder(order.id) },
        onClose: () => { setMessage('Pembayaran belum selesai. Kamu dapat melanjutkannya kapan saja.'); syncOrder(order.id) }
      })
    } catch (err) {
      setMessage(err.response?.data?.message || err.message)
    } finally {
      setPaying(false)
    }
  }

  const statusMap = {
    PENDING_PAYMENT: ['Menunggu Pembayaran', 'status--pending'],
    NEW: ['Pesanan Masuk', 'status--new'],
    PREPARING: ['Sedang Diproses', 'status--preparing'],
    READY: ['Siap Diambil', 'status--ready'],
    COMPLETED: ['Selesai', 'status--completed'],
    CANCELLED: ['Dibatalkan', 'status--cancelled']
  }

  return (
    <div className="order-page">
      <header className="order-topbar"><button className="icon-button" onClick={() => navigate(`/?table=${encodeURIComponent(table)}&token=${encodeURIComponent(token)}`)}><ArrowLeft /></button><strong>Pesanan Saya</strong><span>Meja {order?.table_number || table || '—'}</span></header>
      <main className="order-card">
        {!order ? (
          <>
            <div className="order-title"><div><span className="eyebrow">Meja {table || '—'}</span><h1>Konfirmasi Pesanan</h1><p>Periksa item sebelum dikirim ke dapur.</p></div><Timer size={38} /></div>
            <div className="order-items">
              {cart.length ? cart.map(x => <div className="order-item" key={x.item.id}><img src={x.item.image_url} alt="" /><div><strong>{x.item.name}</strong><span>{x.qty} × {formatIDR(x.item.price)}</span></div><b>{formatIDR(x.qty * x.item.price)}</b></div>) : <div className="empty-state">Belum ada item. Kembali ke menu untuk memilih.</div>}
            </div>
            <div className="order-total"><span>Total</span><strong>{formatIDR(total)}</strong></div>
            <button className="primary-button" disabled={!cart.length || creating} onClick={createOrder}>{creating ? <Loader2 className="spin" size={18} /> : 'Kirim Pesanan'}</button>
          </>
        ) : (
          <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }}>
            {order.status === 'CANCELLED'
              ? <div className="success-badge success-badge--cancelled"><XCircle size={46} /></div>
              : <div className="success-badge"><CheckCircle2 size={46} /></div>}
            <div className="center-text"><h1>{order.order_code}</h1><p>{order.status === 'CANCELLED' ? `Pesanan Meja ${order.table_number} dibatalkan.` : `Pesanan berhasil dibuat untuk Meja ${order.table_number}.`}</p></div>
            <div className="status-box">
              <div><span>Status</span><strong className={`status-pill ${statusMap[order.status]?.[1]}`}>{statusMap[order.status]?.[0] || order.status}</strong></div>
              <div><span>Total</span><strong>{formatIDR(order.total_amount)}</strong></div>
            </div>
            <div className="order-items">
              {order.items.map(x => <div className="order-item" key={x.id}><img src={x.image_url} alt="" /><div><strong>{x.name}</strong><span>{x.qty} × {formatIDR(x.price)}</span></div><b>{formatIDR(x.qty * x.price)}</b></div>)}
            </div>
            {order.payment_status === 'UNPAID' && order.status === 'PENDING_PAYMENT' && <>
              <button className="primary-button" onClick={pay} disabled={paying}><CreditCard size={18} /> {paying ? 'Menyiapkan Pembayaran...' : 'Bayar dengan Midtrans'}</button>
              <button className="ghost-button" onClick={cancelOrder}>Batalkan Pesanan</button>
            </>}
            {order.payment_status === 'PAID' && <div className="paid-note"><CheckCircle2 size={18} /> Pembayaran berhasil. Pesanan sudah masuk ke sistem kasir.</div>}
            {order.status === 'CANCELLED' && <div className="cancel-note"><XCircle size={18} /> Pembayaran gagal atau dibatalkan, jadi pesanan ini dibatalkan.</div>}
            {finished && <button className="primary-button" style={{ width: '100%', marginTop: 10 }} onClick={newOrder}>Buat Pesanan Baru</button>}
            <button className="ghost-button" onClick={() => syncOrder(order.id)}><RefreshCw size={16} /> Refresh Status</button>
            {message && <p className="inline-error">{message}</p>}
          </motion.div>
        )}
      </main>
    </div>
  )
}
