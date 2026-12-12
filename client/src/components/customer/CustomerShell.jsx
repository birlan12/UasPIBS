import { House, Menu as MenuIcon, ReceiptText, Search, ShoppingCart } from 'lucide-react'
import Logo from './Logo'

export default function CustomerShell({ children, tableNumber, cartCount, onCart, active = 'home', search, setSearch }) {
  return (
    <div className="customer-shell">
      <aside className="customer-sidebar">
        <Logo />
        <nav>
          <a className={active === 'home' ? 'nav-active' : ''} href="#home"><House size={18} /> Home</a>
          <a className={active === 'menu' ? 'nav-active' : ''} href="#menu"><MenuIcon size={18} /> Menu</a>
          <a className={active === 'orders' ? 'nav-active' : ''} href="#orders"><ReceiptText size={18} /> Pesanan Saya</a>
        </nav>
        <div className="sidebar-table">◉ <span>Meja {tableNumber || '—'}</span></div>
        <div className="wave-art" aria-hidden="true">⌁⌁⌁</div>
      </aside>
      <main className="customer-main">
        <header className="mobile-topbar"><Logo /><button className="cart-pill" onClick={onCart}><ShoppingCart size={18} /><span>{cartCount}</span></button></header>
        <div className="content-wrap">
          <div className="search-mobile">
            <Search size={17} />
            <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Cari menu..." />
          </div>
          {children}
        </div>
        <button className="floating-cart" onClick={onCart} aria-label="Buka keranjang">
          <ShoppingCart size={20} />{cartCount > 0 && <span>{cartCount}</span>}
        </button>
        <div className="mobile-bottom-nav">
          <a href="#home"><House size={20} /><small>Home</small></a>
          <a href="#menu"><MenuIcon size={20} /><small>Menu</small></a>
          <button onClick={onCart}><ShoppingCart size={20} /><small>Keranjang</small></button>
          <a href="#orders"><ReceiptText size={20} /><small>Pesanan</small></a>
        </div>
      </main>
    </div>
  )
}
