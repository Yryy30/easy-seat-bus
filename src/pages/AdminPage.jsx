import { useState } from 'react'
import { useAuth } from '../hooks/useAuth'
import { useBuses } from '../hooks/useBuses'
import { useSeats } from '../hooks/useSeats'
import SeatMap from '../components/SeatMap'
import SeatPanel from '../components/SeatPanel'
import TLModal from '../components/TLModal'
import toast from 'react-hot-toast'

export default function AdminPage() {
  const { profile, signOut } = useAuth()
  const { buses, loading: busLoading, createBus, updateBusTL, deleteBus } = useBuses()
  const [selectedBusId, setSelectedBusId]   = useState(null)
  const [selectedSeat, setSelectedSeat]     = useState(null)
  const [showTLModal, setShowTLModal]       = useState(false)
  const [showNewBusForm, setShowNewBusForm] = useState(false)
  const [newBusForm, setNewBusForm]         = useState({ name: '', route: '', eventDate: '' })
  const [activeTab, setActiveTab]           = useState('seats')
  const [sidebarOpen, setSidebarOpen]       = useState(false)

  const selectedBus = buses.find(b => b.id === selectedBusId)
  const isOwner     = selectedBus?.owner_id === profile?.id

  const { seats, loading: seatsLoading, updateSeat, clearSeat } = useSeats(selectedBusId)

  const seatValues  = Object.values(seats)
  const totalSeats  = seatValues.filter(s => s.status !== 'unavailable').length
  const emptySeats  = seatValues.filter(s => s.status === 'empty').length
  const filledSeats = seatValues.filter(s => s.status === 'filled' || s.status === 'reserved').length

  function handleSelectBus(id) {
    setSelectedBusId(id)
    setSelectedSeat(null)
    setActiveTab('seats')
    setSidebarOpen(false)
  }

  async function handleUpdateSeat(seatNumber, form) {
    const { error } = await updateSeat(seatNumber, form)
    if (error) toast.error('Gagal menyimpan: ' + error.message)
    else toast.success('Bangku ' + seatNumber + ' diperbarui')
  }

  async function handleClearSeat(seatNumber) {
    const { error } = await clearSeat(seatNumber)
    if (error) toast.error('Gagal mengosongkan')
    else { toast.success('Bangku ' + seatNumber + ' dikosongkan'); setSelectedSeat(null) }
  }

  async function handleCreateBus(e) {
    e.preventDefault()
    if (!newBusForm.name.trim()) return
    const { data, error } = await createBus(newBusForm)
    if (error) { toast.error(error.message); return }
    toast.success('Bus berhasil dibuat!')
    setShowNewBusForm(false)
    setNewBusForm({ name: '', route: '', eventDate: '' })
    handleSelectBus(data.id)
  }

  async function handleSaveTL(form) {
    const { error } = await updateBusTL(selectedBusId, form)
    if (error) toast.error(error.message)
    else toast.success('Data Tour Leader disimpan')
  }

  async function handleDeleteBus(busId) {
    if (!confirm('Hapus bus ini? Semua data bangku ikut terhapus.')) return
    const { error } = await deleteBus(busId)
    if (error) toast.error(error.message)
    else {
      toast.success('Bus dihapus')
      if (selectedBusId === busId) { setSelectedBusId(null); setSelectedSeat(null) }
    }
  }

  const inputCls = 'bg-bg3 border border-border2 rounded text-text1 text-[13px] px-3 py-2 w-full outline-none transition-colors placeholder:text-text3 focus:border-green'
  const labelCls = 'text-[11px] font-medium text-text2 uppercase tracking-wide mb-1 block'

  return (
    <div className="flex h-screen bg-bg text-text1 overflow-hidden">

      {/* ── Mobile overlay ── */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 bg-black/50 z-20 md:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* ── Sidebar ── */}
      <aside className={[
        'fixed md:relative z-30 md:z-auto',
        'w-70 h-full bg-bg2 border-r border-border',
        'flex flex-col overflow-y-auto',
        'transition-transform duration-200',
        sidebarOpen ? 'translate-x-0' : '-translate-x-full md:translate-x-0',
      ].join(' ')}>

        {/* Sidebar header */}
        <div className="flex items-center justify-between px-4 py-4 border-b border-border shrink-0">
          <div>
            <div className="text-[16px] font-bold text-text1">EasySeatBus</div>
            <div className="text-[11px] text-text2 mt-0.5">{profile?.full_name}</div>
          </div>
          <button
            onClick={signOut}
            title="Keluar"
            className="text-text2 hover:text-text1 hover:bg-bg3 rounded p-1.5 text-base transition-colors cursor-pointer"
          >
            ↩
          </button>
        </div>

        {/* Tabs */}
        <div className="flex gap-1 px-3 pt-3 pb-2 shrink-0">
          {['seats', 'buses'].map(tab => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab)}
              className={[
                'flex-1 py-1.5 text-[12px] rounded border transition-all cursor-pointer',
                activeTab === tab
                  ? 'bg-bg3 text-text1 border-border2 font-medium'
                  : 'bg-transparent text-text2 border-transparent hover:text-text1',
              ].join(' ')}
            >
              {tab === 'seats' ? 'Denah' : 'Kelola Bus'}
            </button>
          ))}
        </div>

        {/* ── Tab: Denah ── */}
        {activeTab === 'seats' && (
          <div className="flex flex-col flex-1 overflow-y-auto">
            <div className="text-[10px] font-semibold text-text3 uppercase tracking-wider px-4 pt-2 pb-1.5">
              Pilih Bus
            </div>

            {busLoading ? (
              <div className="px-4 py-3 text-[12px] text-text2">Memuat...</div>
            ) : (
              <div className="flex flex-col gap-1 px-2">
                {buses.map(b => {
                  const mine = b.owner_id === profile?.id
                  return (
                    <button
                      key={b.id}
                      onClick={() => handleSelectBus(b.id)}
                      className={[
                        'text-left rounded border px-3 py-2 transition-all cursor-pointer',
                        selectedBusId === b.id
                          ? 'bg-bg3 border-green'
                          : 'bg-transparent border-transparent hover:bg-bg3 hover:border-border',
                      ].join(' ')}
                    >
                      <div className="text-[13px] font-medium text-text1">{b.name}</div>
                      <div className="text-[11px] text-text2 mt-0.5">{b.route}</div>
                      <div className="text-[11px] text-text2">{b.profiles?.full_name}</div>
                      {mine && (
                        <span className="inline-block mt-1 bg-green-bg text-green-lt border border-green rounded-full text-[9px] px-2 py-0.5 font-medium">
                          milik kamu
                        </span>
                      )}
                    </button>
                  )
                })}
              </div>
            )}

            {selectedBus && (
              <>
                <div className="border-t border-border my-2 mx-0 shrink-0" />

                {/* Stats */}
                <div className="grid grid-cols-3 gap-1.5 px-3">
                  {[
                    { label: 'total',  value: totalSeats,  color: 'text-text1' },
                    { label: 'kosong', value: emptySeats,  color: 'text-green' },
                    { label: 'terisi', value: filledSeats, color: 'text-amber' },
                  ].map(({ label, value, color }) => (
                    <div key={label} className="bg-bg3 border border-border rounded p-2 text-center">
                      <div className={`text-xl font-semibold ${color}`}>{value}</div>
                      <div className="text-[10px] text-text2 mt-0.5">{label}</div>
                    </div>
                  ))}
                </div>

                {/* Seat panel */}
                <div className="mt-2">
                  <SeatPanel
                    seatNumber={selectedSeat}
                    seat={seats[selectedSeat]}
                    isOwner={isOwner}
                    onSave={handleUpdateSeat}
                    onClear={handleClearSeat}
                    onClose={() => setSelectedSeat(null)}
                  />
                </div>

                {!isOwner && (
                  <div className="mx-3 mb-2 bg-amber-bg border border-amber text-amber rounded px-3 py-2 text-[11px]">
                    🔒 Bus milik admin lain. Hanya bisa melihat.
                  </div>
                )}

                <div className="border-t border-border my-2 shrink-0" />

                <div className="px-3 pb-3">
                  <a
                    href={`/bus/${selectedBusId}`}
                    target="_blank"
                    rel="noreferrer"
                    className="flex items-center justify-center w-full border border-border2 text-text2 rounded px-4 py-2 text-[13px] font-medium hover:border-text2 hover:text-text1 transition-colors"
                  >
                    🔗 Buka link publik
                  </a>
                </div>
              </>
            )}
          </div>
        )}

        {/* ── Tab: Bus list ── */}
        {activeTab === 'buses' && (
          <div className="flex flex-col flex-1 overflow-y-auto px-3 pt-2 pb-3 gap-2">
            <div className="text-[10px] font-semibold text-text3 uppercase tracking-wider px-1 mb-1">
              Semua Bus
            </div>

            <div className="flex flex-col gap-2">
              {buses.map(b => {
                const mine = b.owner_id === profile?.id
                return (
                  <div key={b.id} className="flex items-center justify-between border border-border rounded px-3 py-2">
                    <div>
                      <div className="text-[13px] font-medium text-text1 flex items-center gap-1.5">
                        {b.name}
                        {mine && (
                          <span className="bg-green-bg text-green-lt border border-green rounded-full text-[9px] px-2 py-0.5 font-medium">
                            milik kamu
                          </span>
                        )}
                      </div>
                      <div className="text-[11px] text-text2 mt-0.5">{b.route} · {b.profiles?.full_name}</div>
                    </div>
                    {mine && (
                      <button
                        onClick={() => handleDeleteBus(b.id)}
                        title="Hapus"
                        className="text-text3 hover:text-red text-[14px] p-1 rounded cursor-pointer transition-colors"
                      >
                        🗑
                      </button>
                    )}
                  </div>
                )
              })}
            </div>

            <div className="border-t border-border my-1 shrink-0" />

            {showNewBusForm ? (
              <form onSubmit={handleCreateBus} className="flex flex-col gap-3">
                <div>
                  <label className={labelCls}>Nama Bus</label>
                  <input
                    type="text"
                    placeholder="Bus A · Rombongan 1"
                    value={newBusForm.name}
                    onChange={e => setNewBusForm(p => ({ ...p, name: e.target.value }))}
                    required
                    className={inputCls}
                  />
                </div>
                <div>
                  <label className={labelCls}>Rute</label>
                  <input
                    type="text"
                    placeholder="Jakarta → Bandung"
                    value={newBusForm.route}
                    onChange={e => setNewBusForm(p => ({ ...p, route: e.target.value }))}
                    className={inputCls}
                  />
                </div>
                <div>
                  <label className={labelCls}>Tanggal</label>
                  <input
                    type="date"
                    value={newBusForm.eventDate}
                    onChange={e => setNewBusForm(p => ({ ...p, eventDate: e.target.value }))}
                    className={inputCls}
                  />
                </div>
                <button type="submit" className="w-full bg-green text-green-lt border border-green rounded px-4 py-2 text-[13px] font-medium cursor-pointer hover:bg-[#16825e] transition-colors">
                  Buat Bus
                </button>
                <button type="button" onClick={() => setShowNewBusForm(false)} className="w-full bg-bg3 border border-border2 text-text1 rounded px-4 py-2 text-[13px] font-medium cursor-pointer hover:bg-bg2 transition-colors">
                  Batal
                </button>
              </form>
            ) : (
              <button
                onClick={() => setShowNewBusForm(true)}
                className="w-full bg-green text-green-lt border border-green rounded px-4 py-2 text-[13px] font-medium cursor-pointer hover:bg-[#16825e] transition-colors"
              >
                + Buat Bus Baru
              </button>
            )}
          </div>
        )}
      </aside>

      {/* ── Main ── */}
      <main className="flex-1 flex flex-col overflow-y-auto min-w-0">

        {/* Mobile topbar */}
        <div className="flex items-center justify-between px-4 py-3 border-b border-border bg-bg2 md:hidden shrink-0">
          <button
            onClick={() => setSidebarOpen(true)}
            className="text-text2 hover:text-text1 text-xl cursor-pointer"
          >
            ☰
          </button>
          <span className="text-[13px] font-semibold text-text1">
            {selectedBus?.name ?? '🚌 BusSeat'}
          </span>
          <button onClick={signOut} className="text-text2 hover:text-text1 cursor-pointer">↩</button>
        </div>

        {selectedBus ? (
          <>
            {/* Header */}
            <div className="flex items-center justify-between px-5 pt-5 pb-0 shrink-0">
              <div>
                <h2 className="text-xl font-bold text-text1">{selectedBus.name}</h2>
                <p className="text-[12px] text-text2 mt-0.5">
                  {selectedBus.route} · {selectedBus.profiles?.full_name}
                </p>
              </div>
              <span className={[
                'px-3 py-1 rounded-full text-[11px] font-medium border',
                isOwner
                  ? 'bg-green-bg text-green-lt border-green'
                  : 'bg-bg3 text-text2 border-border2',
              ].join(' ')}>
                {isOwner ? '✏️ Milik kamu' : '👁 View only'}
              </span>
            </div>

            {/* Denah */}
            {seatsLoading ? (
              <div className="flex items-center justify-center flex-1 text-text2 text-[13px]">
                Memuat denah bangku...
              </div>
            ) : (
              <div className="p-5 flex flex-col gap-4 items-start overflow-x-auto">
                <SeatMap
                  seats={seats}
                  selectedSeat={selectedSeat}
                  onSeatClick={setSelectedSeat}
                  bus={selectedBus}
                  onTLClick={() => setShowTLModal(true)}
                  isOwner={isOwner}
                />

                {/* Legend */}
                <div className="flex gap-4 flex-wrap">
                  {[
                    { label: 'Kosong',        dot: 'bg-bg3 border-border2' },
                    { label: 'Terisi',        dot: 'bg-green-bg border-green' },
                    { label: 'Reserved',      dot: 'bg-amber-bg border-amber' },
                    { label: 'N/A',           dot: 'bg-bg2 opacity-40' },
                  ].map(({ label, dot }) => (
                    <div key={label} className="flex items-center gap-1.5 text-[11px] text-text2">
                      <div className={`w-3 h-3 rounded-sm border border-border2 ${dot}`} />
                      {label}
                    </div>
                  ))}
                </div>
              </div>
            )}
          </>
        ) : (
          <div className="flex flex-col items-center justify-center flex-1 text-text3 gap-2">
            <span className="text-4xl">🚌</span>
            <h3 className="text-base text-text2 font-medium">Pilih bus dari sidebar</h3>
            <p className="text-[12px]">atau buat bus baru di tab "Kelola Bus"</p>
          </div>
        )}
      </main>

      {/* TL Modal */}
      {showTLModal && isOwner && (
        <TLModal
          bus={selectedBus}
          onSave={handleSaveTL}
          onClose={() => setShowTLModal(false)}
        />
      )}
    </div>
  )
}