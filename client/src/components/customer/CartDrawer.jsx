import { Minus, Plus, ShoppingBag, X } from 'lucide-react'
import { motion, AnimatePresence } from 'framer-motion'

const formatIDR = (n) => new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', maximumFractionDigits: 0 }).format(n)

export default function CartDrawer({ open, cart, onClose, updateQty, total, onCheckout }) {
  return (
    <AnimatePresence>
      {open && (
        <>
          <motion.div className="drawer-backdrop" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={onClose} />
          <motion.aside className="cart-drawer" initial={{ x: '100%' }} animate={{ x: 0 }} exit={{ x: '100%' }} transition={{ type: 'spring', damping: 24 }}>
            <header className="drawer-header">
              <div><ShoppingBag size={19} /><strong>Keranjang</strong></div>
              <button className="icon-button" onClick={onClose}><X size={19} /></button>
            </header>
            <div className="drawer-list">
              {cart.length === 0 ? <div className="empty-state">Keranjang kamu masih kosong.</div> : cart.map(({ item, qty }) => (
                <div className="cart-row" key={item.id}>
                  <img src={item.image_url} alt="" />
                  <div className="cart-row__main">
                    <strong>{item.name}</strong>
                    <span>{formatIDR(item.price)}</span>
                    <div className="qty-controls">
                      <button onClick={() => updateQty(item.id, qty - 1)}><Minus size={14} /></button>
                      <span>{qty}</span>
                      <button onClick={() => updateQty(item.id, qty + 1)}><Plus size={14} /></button>
                    </div>
                  </div>
                  <strong>{formatIDR(item.price * qty)}</strong>
                </div>
              ))}
            </div>
            <footer className="drawer-footer">
              <div className="drawer-total"><span>Total</span><strong>{formatIDR(total)}</strong></div>
              <button className="primary-button" disabled={!cart.length} onClick={onCheckout}>Pesan Sekarang</button>
            </footer>
          </motion.aside>
        </>
      )}
    </AnimatePresence>
  )
}
