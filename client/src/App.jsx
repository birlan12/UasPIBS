import { Routes, Route, Navigate, useLocation } from 'react-router-dom'
import CustomerPage from './pages/customer/CustomerPage'
import CustomerOrder from './pages/customer/CustomerOrder'
import LoginPage from './pages/auth/LoginPage'
import AdminPage from './pages/admin/AdminPage'
import CashierPage from './pages/cashier/CashierPage'
import { getAuthUser } from './auth'

function Protected({ role, children }) {
  const location = useLocation()
  const user = getAuthUser()
  if (!user) return <Navigate to={`/login?next=${encodeURIComponent(location.pathname + location.search)}`} replace />
  if (role && user.role !== role) return <Navigate to={user.role === 'admin' ? '/admin' : '/cashier'} replace />
  return children
}

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<CustomerPage />} />
      <Route path="/order" element={<CustomerOrder />} />
      <Route path="/login" element={<LoginPage />} />
      <Route path="/admin/*" element={<Protected role="admin"><AdminPage /></Protected>} />
      <Route path="/cashier/*" element={<Protected role="cashier"><CashierPage /></Protected>} />
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  )
}
