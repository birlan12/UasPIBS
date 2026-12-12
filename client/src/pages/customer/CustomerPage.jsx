import { useEffect, useMemo, useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { ChevronRight, Coffee, Search, Sparkles } from 'lucide-react'
import { useSearchParams, useNavigate } from 'react-router-dom'
import api from '../../api'
import CustomerShell from '../../components/customer/CustomerShell'
import MenuCard from '../../components/customer/MenuCard'
import CartDrawer from '../../components/customer/CartDrawer'

const formatIDR = (n) => new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', maximumFractionDigits: 0 }).format(n)

const defaultHero = 'https://images.unsplash.com/photo-1579871494447-9811cf80d66c?auto=format&fit=crop&w=1400&q=85'

export default function CustomerPage() {
  const [params] = useSearchParams()
  const navigate = useNavigate()
  const table = params.get('table') || ''
  const token = params.get('token') || ''
  const [context, setContext] = useState(null)
  const [banner, setBanner] = useState(null)
  const [items, setItems] = useState([])
  const [categories, setCategories] = useState([])
  const [activeCategory, setActiveCategory] = useState('all')
  const [search, setSearch] = useState('')
  const [cart, setCart] = useState([])
  const [cartOpen, setCartOpen] = useState(false)
  const [loading, setLoading] = useState(true)
  const [toast, setToast] = useState('')

  useEffect(() => {
    const saved = JSON.parse(localStorage.getItem(`sushiyang_cart_${token || table || 'guest'}`) || '[]')
    setCart(saved)
  }, [token, table])

  useEffect(() => {
    async function load() {
      try {
        const q = token ? `?table=${encodeURIComponent(table)}&token=${encodeURIComponent(token)}` : ''
        const res = await api.get(`/public/menu${q}`)
        setContext(res.data.context)
        setBanner(res.data.banner || null)
        setItems(res.data.items)
        setCategories(res.data.categories)
      } finally {
        setLoading(false)
      }
    }
    load()
  }, [table, token])

  useEffect(() => {
    localStorage.setItem(`sushiyang_cart_${token || table || 'guest'}`, JSON.stringify(cart))
  }, [cart, token, table])

  const filtered = useMemo(() => items.filter(i => {
    const catOk = activeCategory === 'all' || i.category_slug === activeCategory
    const text = `${i.name} ${i.description || ''}`.toLowerCase()
    return catOk && text.includes(search.toLowerCase())
  }), [items, activeCategory, search])

  const total = cart.reduce((s, x) => s + x.item.price * x.qty, 0)
  const count = cart.reduce((s, x) => s + x.qty, 0)

  function addToCart(item) {
    setCart(current => {
      const found = current.find(x => x.item.id === item.id)
      return found ? current.map(x => x.item.id === item.id ? { ...x, qty: x.qty + 1 } : x) : [...current, { item, qty: 1 }]
    })
    setToast(`${item.name} ditambahkan ke keranjang`)
    setTimeout(() => setToast(''), 1700)
  }

  function updateQty(id, qty) {
    setCart(current => qty <= 0 ? current.filter(x => x.item.id !== id) : current.map(x => x.item.id === id ? { ...x, qty } : x))
  }

  function goCheckout() {
    if (!context?.table_id) {
      setToast('Scan QR meja terlebih dahulu untuk memesan.')
      return
    }
    navigate(`/order?table=${encodeURIComponent(table)}&token=${encodeURIComponent(token)}`)
  }

  if (loading) return <div className="page-loading">Memuat menu Sushiyang...</div>

  return (
    <CustomerShell tableNumber={context?.table_number} cartCount={count} onCart={() => setCartOpen(true)} search={search} setSearch={setSearch}>
      <section id="home" className="hero-card" style={{ backgroundImage: `linear-gradient(90deg, rgba(4,69,75,.94), rgba(8,102,107,.62), rgba(8,102,107,.05)), url(${banner?.image_url || context?.hero_image || defaultHero})` }}>
        <div className="hero-content">
          <span className="eyebrow"><Sparkles size={14} /> {banner?.discount_text || 'Fresh Sushi, Better Mood'}</span>
          <h1>Selamat Datang di<br /><b>Sushiyang</b></h1>
          <p>{banner?.subtitle || 'Pesan langsung dari meja kamu. Cepat, fresh, tanpa antre.'}</p>
          <div className="hero-swoosh">〰〰</div>
        </div>
        <div className="hero-table">Meja {context?.table_number || '—'} <span>⌂</span></div>
      </section>

      <div className="search-desktop"><Search size={17} /><input value={search} onChange={e => setSearch(e.target.value)} placeholder="Cari menu..." /><kbd>⌕</kbd></div>

      <section id="menu" className="category-strip">
        <button className={activeCategory === 'all' ? 'cat-active' : ''} onClick={() => setActiveCategory('all')}><Coffee size={19} /><span>Semua</span></button>
        {categories.map(cat => <button key={cat.slug} className={activeCategory === cat.slug ? 'cat-active' : ''} onClick={() => setActiveCategory(cat.slug)}><span className="category-glyph">{cat.icon}</span><span>{cat.name}</span></button>)}
      </section>

      <section className="section-header">
        <div><h2>Menu Populer</h2><p>Pilih favorit kamu hari ini.</p></div>
        <a href="#menu">Lihat Semua <ChevronRight size={16} /></a>
      </section>

      <section className="menu-grid">
        <AnimatePresence mode="popLayout">
          {filtered.map(item => <MenuCard key={item.id} item={item} onAdd={addToCart} />)}
        </AnimatePresence>
      </section>

      <section id="orders" className="customer-hint-card">
        <div><strong>Sudah pesan?</strong><span>Lihat status pesanan kamu dan teruskan pembayaran dari halaman pesanan.</span></div>
        <button className="secondary-button" onClick={() => navigate(`/order?table=${encodeURIComponent(table)}&token=${encodeURIComponent(token)}`)}>Pesanan Saya</button>
      </section>

      <CartDrawer open={cartOpen} cart={cart} onClose={() => setCartOpen(false)} updateQty={updateQty} total={total} onCheckout={goCheckout} />
      {toast && <motion.div className="toast" initial={{ y: 20, opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ opacity: 0 }}>{toast}</motion.div>}
      <div className="customer-footer">© 2026 Sushiyang Restaurant · Fresh Sushi, Better Mood · Total sementara {formatIDR(total)}</div>
    </CustomerShell>
  )
}
