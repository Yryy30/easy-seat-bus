import { useState } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import { useAuth } from '../hooks/useAuth'
import toast from 'react-hot-toast'

const REGISTER_SECRET = import.meta.env.VITE_REGISTER_SECRET

export default function RegisterPage() {
  const { signUp } = useAuth()
  const navigate = useNavigate()
  const [step, setStep] = useState(1)
  const [secretInput, setSecretInput] = useState('')
  const [form, setForm] = useState({ fullName: '', email: '', password: '', confirmPassword: '' })
  const [loading, setLoading] = useState(false)

  function handleVerifySecret(e) {
    e.preventDefault()
    if (!REGISTER_SECRET) {
      toast.error('VITE_REGISTER_SECRET belum diset di .env')
      return
    }
    if (secretInput.trim() === REGISTER_SECRET) {
      setStep(2)
      toast.success('Kode valid. Silakan isi data akun.')
    } else {
      toast.error('Kode rahasia salah.')
      setSecretInput('')
    }
  }

  async function handleRegister(e) {
    e.preventDefault()
    if (!form.fullName.trim()) { toast.error('Nama lengkap wajib diisi'); return }
    if (form.password.length < 6) { toast.error('Password minimal 6 karakter'); return }
    if (form.password !== form.confirmPassword) { toast.error('Password tidak cocok'); return }

    setLoading(true)
    const { error } = await signUp(form.email, form.password, form.fullName)
    if (error) { toast.error(error.message); setLoading(false); return }
    toast.success('Akun berhasil dibuat! Silakan login.')
    navigate('/login')
  }

  return (
    <div className="min-h-screen flex items-center justify-center px-4 py-8 bg-bg">
      <div className="w-full max-w-sm bg-bg2 border border-border rounded-lg p-8 shadow-card">

        {/* Logo */}
        <div className="text-4xl text-center mb-2">🔐</div>
        <h1 className="text-xl font-bold text-center text-text1 mb-1">Daftar Admin</h1>
        <p className="text-xs text-text2 text-center mb-5">
          {step === 1 ? 'Masukkan kode rahasia untuk melanjutkan' : 'Buat akun panitia baru'}
        </p>

        {/* Step indicator */}
        <div className="flex items-center justify-center mb-6">
          <div className={`w-7 h-7 rounded-full border text-xs font-semibold flex items-center justify-center transition-colors
            ${step >= 1 ? 'bg-green border-green text-white' : 'bg-bg3 border-border2 text-text3'}`}>
            1
          </div>
          <div className="w-10 h-px bg-border2 mx-1" />
          <div className={`w-7 h-7 rounded-full border text-xs font-semibold flex items-center justify-center transition-colors
            ${step >= 2 ? 'bg-green border-green text-white' : 'bg-bg3 border-border2 text-text3'}`}>
            2
          </div>
        </div>

        {step === 1 ? (
          <form onSubmit={handleVerifySecret} className="flex flex-col gap-4">
            <div className="flex flex-col gap-1">
              <label className="text-[11px] font-medium text-text2 uppercase tracking-wide">
                Kode Rahasia
              </label>
              <input
                type="password"
                placeholder="Masukkan kode dari koordinator..."
                value={secretInput}
                onChange={e => setSecretInput(e.target.value)}
                required
                autoFocus
                autoComplete="off"
                className="bg-bg3 border border-border2 rounded text-text1 text-[13px] px-3 py-2 w-full outline-none transition-colors placeholder:text-text3 focus:border-green"
              />
              <p className="text-[11px] text-text3 mt-1">
                Hubungi koordinator untuk mendapatkan kode ini.
              </p>
            </div>

            <button
              type="submit"
              className="w-full bg-green text-green-lt border border-green rounded px-4 py-2 text-[13px] font-medium cursor-pointer transition-colors hover:bg-[#16825e]"
            >
              Verifikasi →
            </button>
          </form>
        ) : (
          <form onSubmit={handleRegister} className="flex flex-col gap-4">
            {[
              { label: 'Nama Lengkap', key: 'fullName', type: 'text', placeholder: 'Nama panitia...', autoFocus: true },
              { label: 'Email',        key: 'email',    type: 'email', placeholder: 'email@contoh.com' },
              { label: 'Password',     key: 'password', type: 'password', placeholder: 'Min. 6 karakter' },
              { label: 'Konfirmasi Password', key: 'confirmPassword', type: 'password', placeholder: 'Ulangi password' },
            ].map(({ label, key, type, placeholder, autoFocus }) => (
              <div key={key} className="flex flex-col gap-1">
                <label className="text-[11px] font-medium text-text2 uppercase tracking-wide">
                  {label}
                </label>
                <input
                  type={type}
                  placeholder={placeholder}
                  value={form[key]}
                  onChange={e => setForm(p => ({ ...p, [key]: e.target.value }))}
                  required
                  autoFocus={autoFocus}
                  className="bg-bg3 border border-border2 rounded text-text1 text-[13px] px-3 py-2 w-full outline-none transition-colors placeholder:text-text3 focus:border-green"
                />
              </div>
            ))}

            <button
              type="submit"
              disabled={loading}
              className="w-full bg-green text-green-lt border border-green rounded px-4 py-2 text-[13px] font-medium cursor-pointer transition-colors hover:bg-[#16825e] disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {loading ? 'Membuat akun...' : 'Buat Akun'}
            </button>

            <button
              type="button"
              onClick={() => { setStep(1); setSecretInput('') }}
              className="w-full bg-bg3 border border-border2 text-text1 rounded px-4 py-2 text-[13px] font-medium cursor-pointer transition-colors hover:bg-bg2"
            >
              ← Kembali
            </button>
          </form>
        )}

        <p className="text-[11px] text-text2 text-center mt-5">
          Sudah punya akun?{' '}
          <Link to="/login" className="text-green hover:underline">Login →</Link>
        </p>
      </div>
    </div>
  )
}