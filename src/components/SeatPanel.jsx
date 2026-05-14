import { useState, useEffect } from 'react'

const STATUS_LABEL = {
  empty:       'Kosong',
  filled:      'Terisi',
  reserved:    'Reserved',
  unavailable: 'Tidak Tersedia',
}

const STATUS_BADGE = {
  empty:       'bg-bg2 text-text2',
  filled:      'bg-green-bg text-green-lt',
  reserved:    'bg-amber-bg text-amber',
  unavailable: 'bg-bg2 text-text3',
}

export default function SeatPanel({ seatNumber, seat, isOwner, onSave, onClear, onClose }) {
  const [form, setForm] = useState({ status: 'empty', passengerName: '', ticketNumber: '', notes: '' })
  const [saving, setSaving] = useState(false)

  useEffect(() => {
    if (seat) {
      setForm({
        status:        seat.status ?? 'empty',
        passengerName: seat.passenger_name ?? '',
        ticketNumber:  seat.ticket_number ?? '',
        notes:         seat.notes ?? '',
      })
    }
  }, [seat, seatNumber])

  async function handleSave() {
    setSaving(true)
    await onSave(seatNumber, form)
    setSaving(false)
  }

  async function handleClear() {
    setSaving(true)
    await onClear(seatNumber)
    setSaving(false)
  }

  const currentStatus = seat?.status ?? 'empty'
  const showPassengerFields = form.status === 'filled' || form.status === 'reserved'

  /* ── Empty state ── */
  if (!seatNumber) return (
    <div className="flex flex-col items-center justify-center py-10 px-4 text-text3">
      <span className="text-3xl mb-2">💺</span>
      <p className="text-xs">Pilih bangku di denah untuk lihat detail</p>
    </div>
  )

  return (
    <div className="p-3 flex flex-col gap-0">

      {/* Header */}
      <div className="flex items-start justify-between bg-bg3 border border-border rounded p-3 mb-3">
        <div>
          <div className="text-lg font-bold text-text1">Bangku {seatNumber}</div>
          <span className={`inline-block mt-1 px-2 py-0.5 rounded-full text-[10px] font-medium ${STATUS_BADGE[currentStatus]}`}>
            {STATUS_LABEL[currentStatus]}
          </span>
        </div>
        <button
          onClick={onClose}
          className="text-text2 hover:text-text1 hover:bg-bg2 rounded px-1.5 py-0.5 text-base transition-colors cursor-pointer"
        >
          ✕
        </button>
      </div>

      {isOwner ? (
        /* ── Edit mode ── */
        <div className="flex flex-col gap-3">
          <div className="flex flex-col gap-1">
            <label className="text-[11px] font-medium text-text2 uppercase tracking-wide">Status</label>
            <select
              value={form.status}
              onChange={e => setForm(p => ({ ...p, status: e.target.value }))}
              className="bg-bg3 border border-border2 rounded text-text1 text-[13px] px-3 py-2 w-full outline-none transition-colors focus:border-green"
            >
              <option value="empty">Kosong</option>
              <option value="filled">Terisi</option>
              <option value="reserved">Reserved</option>
              <option value="unavailable">Tidak Tersedia</option>
            </select>
          </div>

          {showPassengerFields && (
            <>
              <div className="flex flex-col gap-1">
                <label className="text-[11px] font-medium text-text2 uppercase tracking-wide">Nama Penumpang</label>
                <input
                  type="text"
                  placeholder="Nama lengkap..."
                  value={form.passengerName}
                  onChange={e => setForm(p => ({ ...p, passengerName: e.target.value }))}
                  className="bg-bg3 border border-border2 rounded text-text1 text-[13px] px-3 py-2 w-full outline-none transition-colors placeholder:text-text3 focus:border-green"
                />
              </div>

              <div className="flex flex-col gap-1">
                <label className="text-[11px] font-medium text-text2 uppercase tracking-wide">No. Tiket</label>
                <input
                  type="text"
                  placeholder="TIK-XXXX"
                  value={form.ticketNumber}
                  onChange={e => setForm(p => ({ ...p, ticketNumber: e.target.value }))}
                  className="bg-bg3 border border-border2 rounded text-text1 text-[13px] px-3 py-2 w-full outline-none transition-colors placeholder:text-text3 focus:border-green"
                />
              </div>

              <div className="flex flex-col gap-1">
                <label className="text-[11px] font-medium text-text2 uppercase tracking-wide">Catatan</label>
                <input
                  type="text"
                  placeholder="Opsional..."
                  value={form.notes}
                  onChange={e => setForm(p => ({ ...p, notes: e.target.value }))}
                  className="bg-bg3 border border-border2 rounded text-text1 text-[13px] px-3 py-2 w-full outline-none transition-colors placeholder:text-text3 focus:border-green"
                />
              </div>
            </>
          )}

          <button
            onClick={handleSave}
            disabled={saving}
            className="w-full bg-green text-green-lt border border-green rounded px-4 py-2 text-[13px] font-medium cursor-pointer transition-colors hover:bg-[#16825e] disabled:opacity-50 disabled:cursor-not-allowed mt-1"
          >
            {saving ? 'Menyimpan...' : '💾 Simpan'}
          </button>
          <button
            onClick={handleClear}
            disabled={saving}
            className="w-full bg-red-bg text-red border border-red rounded px-4 py-2 text-[13px] font-medium cursor-pointer transition-colors hover:bg-[#3d1414] disabled:opacity-50 disabled:cursor-not-allowed"
          >
            🗑 Kosongkan
          </button>
        </div>
      ) : (
        /* ── View mode ── */
        <div>
          {currentStatus === 'filled' ? (
            <div className="flex flex-col">
              <div className="flex justify-between items-center py-2 border-b border-border text-[12px]">
                <span className="text-text2">Penumpang</span>
                <strong className="text-text1">{seat.passenger_name || '-'}</strong>
              </div>
              <div className="flex justify-between items-center py-2 border-b border-border text-[12px]">
                <span className="text-text2">No. Tiket</span>
                <code className="font-mono text-[11px] text-text2">{seat.ticket_number || '-'}</code>
              </div>
              {seat.notes && (
                <div className="flex justify-between items-center py-2 text-[12px]">
                  <span className="text-text2">Catatan</span>
                  <span className="text-text1">{seat.notes}</span>
                </div>
              )}
            </div>
          ) : (
            <p className={`text-[13px] py-2 ${currentStatus === 'empty' ? 'text-green font-medium' : 'text-text2'}`}>
              {STATUS_LABEL[currentStatus]}
            </p>
          )}
        </div>
      )}
    </div>
  )
}