import { useEffect, useState } from 'react'
import { Eye, EyeOff, Pencil, Plus, Trash2 } from 'lucide-react'
import api from '../../api'

const money = n => new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', maximumFractionDigits: 0 }).format(n)
const empty = { id: null, name: '', description: '', price: '', category_id: '', image_url: '', is_active: true }

export default function AdminMenu() {
  const [items, setItems] = useState([])
  const [categories, setCategories] = useState([])
  const [form, setForm] = useState(empty)
  const [open, setOpen] = useState(false)
  const load = () => api.get('/admin/menu').then(r => { setItems(r.data.items); setCategories(r.data.categories) })
  useEffect(() => { load() }, [])
  const save = async e => { e.preventDefault(); await api.post(form.id ? `/admin/menu/${form.id}` : '/admin/menu', form); setForm(empty); setOpen(false); load() }
  const edit = item => { setForm(item); setOpen(true) }
  const toggle = async item => { try { await api.patch(`/admin/menu/${item.id}/active`, { is_active: !item.is_active }); load() } catch (err) { alert(err.response?.data?.message || 'Gagal mengubah status menu.') } }
  const remove = async item => { if (confirm(`Hapus permanen "${item.name}" dari database?\nTindakan ini tidak bisa dibatalkan. Riwayat pesanan lama tetap tersimpan.\n\n(Kalau hanya ingin menyembunyikan dari customer, pilih Nonaktifkan.)`)) { try { await api.delete(`/admin/menu/${item.id}`); load() } catch (err) { alert(err.response?.data?.message || 'Gagal menghapus menu.') } } }
  return <div className="staff-content"><div className="content-actions"><div></div><button className="primary-button small" onClick={() => { setForm(empty); setOpen(true) }}><Plus size={17} /> Tambah Menu</button></div><section className="panel"><div className="table-wrap"><table><thead><tr><th>Menu</th><th>Kategori</th><th>Harga</th><th>Status</th><th></th></tr></thead><tbody>{items.map(i => <tr key={i.id}><td><div className="table-item"><img src={i.image_url} alt="" /><div><strong>{i.name}</strong><small>{i.description}</small></div></div></td><td>{i.category_name}</td><td>{money(i.price)}</td><td><span className={`status-pill ${i.is_active ? 'status--completed' : 'status--cancelled'}`}>{i.is_active ? 'Aktif' : 'Nonaktif'}</span></td><td><div className="row-actions"><button title="Edit" onClick={() => edit(i)}><Pencil size={16} /></button><button className={`toggle-btn ${i.is_active ? 'toggle-btn--off' : 'toggle-btn--on'}`} title={i.is_active ? 'Nonaktifkan menu' : 'Aktifkan menu'} onClick={() => toggle(i)}>{i.is_active ? <EyeOff size={15} /> : <Eye size={15} />}{i.is_active ? 'Nonaktifkan' : 'Aktifkan'}</button><button className="danger-icon" title="Hapus permanen" onClick={() => remove(i)}><Trash2 size={16} /></button></div></td></tr>)}</tbody></table></div></section>
    {open && <div className="modal-backdrop"><form className="modal" onSubmit={save}><h2>{form.id ? 'Edit Menu' : 'Tambah Menu'}</h2><label>Nama<input required value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} /></label><label>Kategori<select required value={form.category_id} onChange={e => setForm({ ...form, category_id: e.target.value })}><option value="">Pilih kategori</option>{categories.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}</select></label><label>Harga<input required type="number" value={form.price} onChange={e => setForm({ ...form, price: e.target.value })} /></label><label>Gambar URL<input value={form.image_url} onChange={e => setForm({ ...form, image_url: e.target.value })} /></label><label>Deskripsi<textarea value={form.description || ''} onChange={e => setForm({ ...form, description: e.target.value })} /></label><div className="modal-actions"><button type="button" className="ghost-button" onClick={() => setOpen(false)}>Batal</button><button className="primary-button" type="submit">Simpan</button></div></form></div>}
  </div>
}
