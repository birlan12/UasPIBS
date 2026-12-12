import { useNavigate } from 'react-router-dom'
import { BarChart3, ClipboardList, LogOut, MenuSquare, Settings2, UsersRound, WalletCards } from 'lucide-react'
import Logo from '../customer/Logo'
import { clearAuth, getAuthUser } from '../../auth'

export default function StaffShell({ children, active, title, subtitle }) {
  const nav = useNavigate()
  const user = getAuthUser()
  const items = user?.role === 'admin'
    ? [
      ['dashboard', 'Dashboard', BarChart3, '/admin'],
      ['menu', 'Menu', MenuSquare, '/admin/menu'],
      ['orders', 'Pesanan', ClipboardList, '/admin/orders'],
      ['users', 'Akun Kasir', UsersRound, '/admin/users'],
      ['reports', 'Penghasilan', WalletCards, '/admin/reports']
    ]
    : [
      ['orders', 'Pesanan Masuk', ClipboardList, '/cashier'],
      ['history', 'Riwayat', BarChart3, '/cashier/history']
    ]

  function logout() { clearAuth(); nav('/login', { replace: true }) }

  return <div className="staff-shell">
    <aside className="staff-sidebar"><Logo /><nav>{items.map(([key, label, Icon, href]) => <a key={key} className={active === key ? 'nav-active' : ''} href={href}><Icon size={18} />{label}</a>)}</nav><div className="sidebar-bottom"><div className="staff-user"><div className="avatar">{user?.name?.[0] || 'S'}</div><div><strong>{user?.name}</strong><small>{user?.role}</small></div></div><button className="logout-button" onClick={logout}><LogOut size={16} /> Keluar</button></div></aside>
    <main className="staff-main"><header className="staff-header"><div><span className="eyebrow">Sushiyang Management</span><h1>{title}</h1><p>{subtitle}</p></div><div className="staff-role"><Settings2 size={17} /> {user?.role === 'admin' ? 'Admin' : 'Kasir'}</div></header>{children}</main>
  </div>
}
