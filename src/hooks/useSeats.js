import { useEffect, useState } from 'react'
import { supabase } from '../libs/supabase'
import { useAuth } from './useAuth'

export function useSeats(busId) {
  const { user } = useAuth()
  const [seats, setSeats] = useState({})
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (!busId) return
    fetchSeats()

    // Realtime: update seat
    const channel = supabase
      .channel(`seats-${busId}`)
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

  async function fetchSeats() {
    setLoading(true)
    const { data } = await supabase
      .from('seats')
      .select('*')
      .eq('bus_id', busId)
      .order('seat_number', { ascending: true })

    const map = {}
    data?.forEach(s => { map[s.seat_number] = s })
    setSeats(map)
    setLoading(false)
  }

  async function updateSeat(seatNumber, { status, passengerName, ticketNumber, notes }) {
    if (!user) return { error: 'Tidak ada sesi login' }
    const { error } = await supabase
      .from('seats')
      .update({
        status,
        passenger_name: passengerName,
        ticket_number: ticketNumber,
        notes,
        updated_by: user.id,
      })
      .eq('bus_id', busId)
      .eq('seat_number', seatNumber)
    return { error }
  }

  async function clearSeat(seatNumber) {
    return updateSeat(seatNumber, {
      status: 'empty',
      passengerName: null,
      ticketNumber: null,
      notes: null,
    })
  }

  return { seats, loading, updateSeat, clearSeat, refetch: fetchSeats }
}