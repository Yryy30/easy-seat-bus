import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import { Toaster } from 'react-hot-toast'
import { AuthProvider, useAuth } from './hooks/useAuth'
import LoginPage from './pages/LoginPage'
import RegisterPage from './pages/RegisterPage'
import AdminPage from './pages/AdminPage'
import PublicBusPage from './pages/PublicBusPage'
import PublicListPage from './pages/PublicListPage'
import './index.css'

function ProtectedRoute({ children }) {
  const { user, loading } = useAuth()
  if (loading) return <div className="loading-center">Memuat...</div>
  if (!user) return <Navigate to="/login" replace />
  return children
}

function GuestRoute({ children }) {
  const { user, loading } = useAuth()
  if (loading) return <div className="loading-center">Memuat...</div>
  if (user) return <Navigate to="/admin" replace />
  return children
}

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Toaster position="top-right" toastOptions={{ duration: 3000 }} />
        <Routes>
          {/* Publik */}
          <Route path="/bus" element={<PublicListPage />} />
          <Route path="/bus/:busId" element={<PublicBusPage />} />

          {/* Auth */}
          <Route path="/login" element={<GuestRoute><LoginPage /></GuestRoute>} />
          {/* Register + secret key */}
          <Route path="/register" element={<GuestRoute><RegisterPage /></GuestRoute>} />

          {/* Admin */}
          <Route path="/admin" element={<ProtectedRoute><AdminPage /></ProtectedRoute>} />

          {/* Default redirect */}
          <Route path="/" element={<Navigate to="/bus" replace />} />
          <Route path="*" element={<Navigate to="/bus" replace />} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  )
}