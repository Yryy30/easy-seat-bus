import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../hooks/useAuth'
import toast from 'react-hot-toast'

export default function LoginPage() {
  const { signIn } = useAuth()
  const navigate = useNavigate()
  const [form, setForm] = useState({ email: '', password: '' })
  const [loading, setLoading] = useState(false)

  async function handleSubmit(e) {
    e.preventDefault()
    setLoading(true)
    const { error } = await signIn(form.email, form.password)
    if (error) { toast.error(error.message); setLoading(false); return }
    toast.success('Selamat datang!')
    navigate('/admin')
  }

  return (
    <div className="min-h-screen flex items-center justify-center px-4 py-8 bg-bg">
      <div className="w-full max-w-sm bg-bg2 border border-border rounded-lg p-8 shadow-card">

        {/* Logo */}
        <div className="text-4xl text-center mb-2">🚌</div>
        <h1 className="text-xl font-bold text-center text-text1 mb-1">EasySeatBus</h1>
        <p className="text-xs text-text2 text-center mb-6">Login Admin Panitia</p>

        {/* Form */}
        <form onSubmit={handleSubmit} className="flex flex-col gap-4">
          <div className="flex flex-col gap-1">
            <label className="text-[11px] font-medium text-text2 uppercase tracking-wide">
              Email
            </label>
            <input
              type="email"
              placeholder="email@contoh.com"
              value={form.email}
              onChange={e => setForm(p => ({ ...p, email: e.target.value }))}
              required
              autoFocus
              className="bg-bg3 border border-border2 rounded text-text1 text-[13px] px-3 py-2 w-full outline-none transition-colors placeholder:text-text3 focus:border-green"
            />
          </div>

          <div className="flex flex-col gap-1">
            <label className="text-[11px] font-medium text-text2 uppercase tracking-wide">
              Password
            </label>
            <input
              type="password"
              placeholder="Password"
              value={form.password}
              onChange={e => setForm(p => ({ ...p, password: e.target.value }))}
              required
              className="bg-bg3 border border-border2 rounded text-text1 text-[13px] px-3 py-2 w-full outline-none transition-colors placeholder:text-text3 focus:border-green"
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full mt-1 bg-green text-green-lt border border-green rounded px-4 py-2 text-[13px] font-medium cursor-pointer transition-colors hover:bg-[#16825e] disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {loading ? 'Memproses...' : 'Masuk'}
          </button>
        </form>

        <p className="text-[11px] text-text2 text-center mt-5">
          Penumpang?{' '}
          <a href="/bus" className="text-green hover:underline">
            Lihat denah tanpa login →
          </a>
        </p>
      </div>
    </div>
  )
}