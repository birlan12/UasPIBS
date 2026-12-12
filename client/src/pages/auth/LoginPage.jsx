import { useState } from 'react'
import { LockKeyhole, UserRound, ArrowRight } from 'lucide-react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import api from '../../api'
import { saveAuth } from '../../auth'
import Logo from '../../components/customer/Logo'

export default function LoginPage() {
  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [params] = useSearchParams()
  const navigate = useNavigate()

  async function submit(e) {
    e.preventDefault()
    try {
      const res = await api.post('/auth/login', { username, password })
      saveAuth(res.data)
      const next = params.get('next')
      navigate(next || (res.data.user.role === 'admin' ? '/admin' : '/cashier'), { replace: true })
    } catch (err) {
      setError(err.response?.data?.message || 'Username atau password salah.')
    }
  }

  return <div className="auth-page">
    <div className="auth-panel">
      <Logo />
      <div className="auth-copy"><span className="eyebrow">Staff Access</span><h1>Masuk ke Sushiyang</h1><p>Admin dan kasir menggunakan halaman ini untuk mengelola operasional restoran.</p></div>
      <form onSubmit={submit} className="auth-form">
        <label>Username<div className="field"><UserRound size={18} /><input value={username} onChange={e => setUsername(e.target.value)} autoComplete="username" required /></div></label>
        <label>Password<div className="field"><LockKeyhole size={18} /><input value={password} onChange={e => setPassword(e.target.value)} autoComplete="current-password" type="password" required /></div></label>
        {error && <div className="inline-error">{error}</div>}
        <button className="primary-button" type="submit">Masuk <ArrowRight size={18} /></button>
      </form>
      <div className="auth-help">Customer tidak perlu login. Gunakan QR meja untuk langsung membuka menu.</div>
    </div>
    <div className="auth-art" style={{ backgroundImage: 'linear-gradient(120deg, rgba(3,81,88,.96), rgba(11,116,117,.48)), url(https://images.unsplash.com/photo-1579871494447-9811cf80d66c?auto=format&fit=crop&w=1400&q=85)' }}>
      <div><span className="eyebrow">Fresh Sushi, Better Mood</span><h2>Operasional yang rapi,<br />pesanan yang jelas.</h2></div>
    </div>
  </div>
}
