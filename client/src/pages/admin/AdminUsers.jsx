import { useEffect, useState } from 'react'
import { Plus, Trash2 } from 'lucide-react'
import api from '../../api'
const empty = { username: '', name: '', password: '' }
export default function AdminUsers() {
  const [users, setUsers] = useState([]), [form, setForm] = useState(empty)
  const load = () => api.get('/admin/cashiers').then(r => setUsers(r.data.users))
  useEffect(() => { load() }, [])
  async function add(e) { e.preventDefault(); await api.post('/admin/cashiers', form); setForm(empty); load() }
  async function remove(id) { if (confirm('Nonaktifkan akun kasir?')) { await api.delete(`/admin/cashiers/${id}`); load() } }
  return <div className="staff-content"><div className="two-col"><section className="panel"><div className="panel-header"><h2>Akun Kasir</h2></div><div className="table-wrap"><table><thead><tr><th>Nama</th><th>Username</th><th>Status</th><th></th></tr></thead><tbody>{users.map(u => <tr key={u.id}><td>{u.name}</td><td>{u.username}</td><td><span className="status-pill status--completed">Aktif</span></td><td><button className="danger-icon" onClick={() => remove(u.id)}><Trash2 size={16} /></button></td></tr>)}</tbody></table></div></section><section className="panel"><h2>Tambah Kasir</h2><form className="compact-form" onSubmit={add}><label>Nama<input required value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} /></label><label>Username<input required value={form.username} onChange={e => setForm({ ...form, username: e.target.value })} /></label><label>Password<input required type="password" value={form.password} onChange={e => setForm({ ...form, password: e.target.value })} /></label><button className="primary-button" type="submit"><Plus size={17} /> Buat Akun</button></form></section></div></div>
}
