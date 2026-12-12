import { Routes, Route, Navigate, useLocation } from 'react-router-dom'
import StaffShell from '../../components/auth/StaffShell'
import AdminDashboard from './AdminDashboard'
import AdminMenu from './AdminMenu'
import AdminOrders from './AdminOrders'
import AdminUsers from './AdminUsers'
import AdminReports from './AdminReports'

const config = {
  '/admin': ['dashboard', 'Admin Dashboard', 'Pantau menu, pesanan, kasir, dan penghasilan.'],
  '/admin/menu': ['menu', 'Kelola Menu', 'Atur kategori, harga, stok, dan gambar menu.'],
  '/admin/orders': ['orders', 'Semua Pesanan', 'Pantau alur pesanan dari pembayaran hingga selesai.'],
  '/admin/users': ['users', 'Akun Kasir', 'Kelola akun staff kasir dan akses operasional.'],
  '/admin/reports': ['reports', 'Penghasilan', 'Ringkasan omzet dan riwayat transaksi.']
}

export default function AdminPage() {
  const location = useLocation()
  const [active, title, subtitle] = config[location.pathname] || config['/admin']
  return <StaffShell active={active} title={title} subtitle={subtitle}><Routes>
    <Route path="/" element={<AdminDashboard />} />
    <Route path="/menu" element={<AdminMenu />} />
    <Route path="/orders" element={<AdminOrders />} />
    <Route path="/users" element={<AdminUsers />} />
    <Route path="/reports" element={<AdminReports />} />
    <Route path="*" element={<Navigate to="/admin" replace />} />
  </Routes></StaffShell>
}
