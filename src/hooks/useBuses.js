import { useEffect, useState } from 'react'
import { supabase } from '../libs/supabase'
import { useAuth } from './useAuth'

export function useBuses() {
  const { user } = useAuth()
  const [buses, setBuses] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetchBuses()

    // Realtime: update bus list
    const channel = supabase
      .channel('buses-changes')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'buses' }, fetchBuses)
      .subscribe()

    return () => supabase.removeChannel(channel)
  }, [])

  async function fetchBuses() {
    const { data } = await supabase
      .from('buses')
      .select('*, profiles(full_name)')
      .order('created_at', { ascending: true })
    setBuses(data ?? [])
    setLoading(false)
  }

  async function createBus({ name, route, eventDate }) {
    if (!user) return { error: 'Tidak ada sesi login' }
    const { data, error } = await supabase
      .from('buses')
      .insert({ name, route, event_date: eventDate, owner_id: user.id })
      .select()
      .single()
    return { data, error }
  }

  async function updateBusTL(busId, { tlName, tlContact }) {
    const { error } = await supabase
      .from('buses')
      .update({ tl_name: tlName, tl_contact: tlContact })
      .eq('id', busId)
    return { error }
  }

  async function deleteBus(busId) {
    const { error } = await supabase.from('buses').delete().eq('id', busId)
    return { error }
  }

  return { buses, loading, createBus, updateBusTL, deleteBus }
}