import { Plus } from 'lucide-react'
import { motion } from 'framer-motion'

const formatIDR = (n) => new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', maximumFractionDigits: 0 }).format(n)

export default function MenuCard({ item, onAdd }) {
  return (
    <motion.article className="menu-card" whileHover={{ y: -3 }} whileTap={{ scale: 0.985 }}>
      <img src={item.image_url} alt={item.name} loading="lazy" />
      <div className="menu-card__body">
        <div className="menu-card__name">{item.name}</div>
        <div className="menu-card__footer">
          <strong>{formatIDR(item.price)}</strong>
          <button className="icon-button icon-button--teal" onClick={() => onAdd(item)} aria-label={`Tambah ${item.name}`}>
            <Plus size={18} strokeWidth={2.5} />
          </button>
        </div>
      </div>
    </motion.article>
  )
}
