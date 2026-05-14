import { useEffect, useState } from 'react'
import { useParams, Link } from 'react-router-dom'
import { supabase } from '../libs/supabase'
import SeatMap from '../components/SeatMap'
import SeatPanel from '../components/SeatPanel'

export default function PublicBusPage() {
  const { busId } = useParams()
  const [bus, setBus] = useState(null)
  const [seats, setSeats] = useState({})
  const [loading, setLoading] = useState(true)
  const [selectedSeat, setSelectedSeat] = useState(null)
  const [notFound, setNotFound] = useState(false)

  useEffect(() => {
    if (!busId) return
    fetchData()

    const channel = supabase
      .channel(`public-seats-${busId}`)
      .on(
        'postgres_changes',
        { event: 'UPDATE', schema: 'public', table: 'seats', filter: `bus_id=eq.${busId}` },
        (payload) => {
          const s = payload.new
          setSeats(prev => ({ ...prev, [s.seat_number]: s }))
        }
      )
      .subscribe()

    return () => supabase.removeChannel(channel)
  }, [busId])

  async function fetchData() {
    setLoading(true)
    const { data: busData, error } = await supabase
      .from('buses')
      .select('*, profiles(full_name)')
      .eq('id', busId)
      .single()

    if (error || !busData) { setNotFound(true); setLoading(false); return }
    setBus(busData)

    const { data: seatsData } = await supabase
      .from('seats')
      .select('*')
      .eq('bus_id', busId)
      .order('seat_number')

    const map = {}
    seatsData?.forEach(s => { map[s.seat_number] = s })
    setSeats(map)
    setLoading(false)
  }

  const seatValues  = Object.values(seats)
  const emptySeats  = seatValues.filter(s => s.status === 'empty').length
  const filledSeats = seatValues.filter(s => s.status === 'filled' || s.status === 'reserved').length
  const total       = seatValues.filter(s => s.status !== 'unavailable').length

  /* ── Loading ── */
  if (loading) return (
    <div className="flex items-center justify-center gap-3 h-screen bg-bg text-text2 text-[13px]">
      <div className="w-4 h-4 rounded-full border-2 border-border2 border-t-green animate-spin" />
      Memuat denah...
    </div>
  )

  /* ── Not found ── */
  if (notFound) return (
    <div className="flex flex-col items-center justify-center h-screen bg-bg text-text2 gap-2">
      <span className="text-4xl">🚌</span>
      <h3 className="text-base font-semibold text-text1">Bus tidak ditemukan</h3>
      <p className="text-[12px] text-text3">Link mungkin sudah kadaluarsa atau tidak valid.</p>
    </div>
  )

  return (
    <div className="min-h-screen bg-bg text-text1">
      <div className="max-w-4xl mx-auto px-4 py-6">

        {/* Header */}
        <header className="flex items-start justify-between mb-5">
          <div>
            <h1 className="text-xl font-bold">🚌 {bus.name}</h1>
            <p className="text-[12px] text-text2 mt-1">
              {bus.route}
              {bus.event_date
                ? ` · ${new Date(bus.event_date).toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' })}`
                : ''}
            </p>
          </div>
          <div className="flex justify-end gap-4">
                <Link
                to="/bus"
                className="text-[12px] font-medium text-text2 border border-border2 rounded px-3 py-1.5 hover:border-text2 hover:text-text1 transition-colors shrink-0"
              >
                Kembali
              </Link>
              <Link
                to="/login"
                className="text-[12px] font-medium text-text2 border border-border2 rounded px-3 py-1.5 hover:border-text2 hover:text-text1 transition-colors shrink-0"
              >
                Admin Login
              </Link>
          </div>
        </header>

        {/* Stats */}
        <div className="flex gap-3 mb-4">
          {[
            { label: 'total',    value: total,       color: 'text-text1' },
            { label: 'tersedia', value: emptySeats,  color: 'text-green' },
            { label: 'terisi',   value: filledSeats, color: 'text-amber' },
          ].map(({ label, value, color }) => (
            <div key={label} className="bg-bg2 border border-border rounded px-4 py-2.5 flex flex-col items-center gap-0.5 min-w-[70px]">
              <span className={`text-xl font-bold ${color}`}>{value}</span>
              <span className="text-[11px] text-text2">{label}</span>
            </div>
          ))}
        </div>

        <div className="bg-bg2 border border-border rounded px-3 py-2 text-[11px] text-text2 mb-5">
          👁 Tampilan hanya bisa dilihat
        </div>

        {/* Layout — mobile */}
        <div className="flex flex-col md:flex-row gap-4 items-start">
          <div className="flex flex-col gap-4">
            <div className="overflow-x-auto">
              <SeatMap
                seats={seats}
                selectedSeat={selectedSeat}
                onSeatClick={setSelectedSeat}
                bus={bus}
                isOwner={false}
              />
            </div>

            {/* Legend */}
            <div className="flex gap-4 flex-wrap">
              {[
                { label: 'Kosong',   dot: 'bg-bg3 border-border2' },
                { label: 'Terisi',   dot: 'bg-green-bg border-green' },
                { label: 'Reserved', dot: 'bg-amber-bg border-amber' },
                { label: 'TL', dot: 'bg-blue-bg border-blue' },
              ].map(({ label, dot }) => (
                <div key={label} className="flex items-center gap-1.5 text-[11px] text-text2">
                  <div className={`w-3 h-3 rounded-sm border ${dot}`} />
                  {label}
                </div>
              ))}
            </div>
          </div>

          {/* Seat Panel */}
          {selectedSeat && (
            <div className="w-full md:w-60 bg-bg2 border border-border rounded-lg shrink-0">
              <SeatPanel
                seatNumber={selectedSeat}
                seat={seats[selectedSeat]}
                isOwner={false}
                onClose={() => setSelectedSeat(null)}
              />
            </div>
          )}
        </div>

      </div>
    </div>
  )
}