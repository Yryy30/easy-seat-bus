import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { supabase } from '../libs/supabase'

export default function PublicListPage() {
  const [buses, setBuses] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    supabase
      .from('buses')
      .select('id, name, route, event_date, tl_name, profiles(full_name)')
      .order('created_at')
      .then(({ data }) => { setBuses(data ?? []); setLoading(false) })
  }, [])

  return (
    <div className="min-h-screen bg-bg text-text1">
      <div className="max-w-4xl mx-auto px-4 py-6">

        {/* Header */}
        <header className="flex items-start justify-between mb-8">
          <div>
            <h1 className="text-xl font-bold text-text1">🚌 EasySeatBus</h1>
            <p className="text-xs text-text2 mt-1">Pilih bus untuk melihat denah bangku</p>
          </div>
          <Link
            to="/login"
            className="text-[12px] font-medium text-text2 border border-border2 rounded px-3 py-1.5 hover:border-text2 hover:text-text1 transition-colors"
          >
            Admin Login
          </Link>
        </header>

        {/* Content */}
        {loading ? (
          <div className="flex items-center justify-center h-40 text-text2 text-[13px]">
            Memuat...
          </div>
        ) : buses.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-60 text-text3 gap-2">
            <span className="text-4xl">🚌</span>
            <p className="text-[13px]">Belum ada bus yang tersedia</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {buses.map(b => (
              <Link
                key={b.id}
                to={`/bus/${b.id}`}
                className="bg-bg2 border border-border rounded-lg p-4 flex flex-col gap-1 hover:border-green hover:bg-bg3 transition-colors"
              >
                <span className="text-2xl mb-1">🚌</span>
                <div className="text-[14px] font-semibold text-text1">{b.name}</div>
                {b.route && (
                  <div className="text-[11px] text-text2">{b.route}</div>
                )}
                {b.event_date && (
                  <div className="text-[11px] text-text2">
                    {new Date(b.event_date).toLocaleDateString('id-ID', {
                      day: 'numeric', month: 'long', year: 'numeric'
                    })}
                  </div>
                )}
                {b.tl_name && (
                  <div className="text-[11px] text-blue">Tour Leader: {b.tl_name}</div>
                )}
                <div className="text-[10px] text-text3">{b.profiles?.full_name}</div>
                <div className="text-[12px] text-green font-medium mt-2">Lihat Denah →</div>
              </Link>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}