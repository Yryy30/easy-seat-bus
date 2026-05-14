const LEFT_LAYOUT = [
  [1, 2], [6, 7], [11, 12], [16, 17], [21, 22],
  [26, 27], [31, 32], [36, 37], [41, 42], [46, 47],
]

const RIGHT_LAYOUT = [
  [3, 4, 5], [8, 9, 10], [13, 14, 15], [18, 19, 20], [23, 24, 25],
  [28, 29, 30], [33, 34, 35], [38, 39, 40], [43, 44, 45], [48, 49, 50], [51, 52, 53],
]

const BACK_LEFT  = [54, 55]
const BACK_MID   = 56
const BACK_RIGHT = [57, 58, 59]

const STATUS_CLASS = {
  empty:       'bg-bg3 border-border2 text-text2 hover:border-green hover:text-green hover:scale-105',
  filled:      'bg-green-bg border-green text-green-lt',
  reserved:    'bg-amber-bg border-amber text-amber',
  unavailable: 'bg-bg2 border-border text-text3 opacity-40 cursor-not-allowed pointer-events-none',
}

// Ukuran:
// seat  = 36px (w-9)
// gap   = 3px
// kiri  = 2×36 + 1×3 = 75px
// gang  = 36px (diperlebar = sama dengan lebar 1 seat agar bangku 56 pas)
// kanan = 3×36 + 2×3 = 114px
// total = 75 + 36 + 114 = 225px

export default function SeatMap({ seats, selectedSeat, onSeatClick, bus, onTLClick, isOwner }) {
  function Seat({ num }) {
    if (!num) return <div className="w-9 h-[34px] shrink-0" />

    const s      = seats[num]
    const status = s?.status ?? 'empty'
    const isSelected = selectedSeat === num

    return (
      <button
        className={[
          'w-9 h-[34px] shrink-0',
          'rounded-t-lg rounded-b flex items-center justify-center',
          'border font-mono text-[11px] font-medium transition-all',
          STATUS_CLASS[status],
          isSelected ? 'outline outline-2 outline-green outline-offset-2 scale-110' : '',
        ].join(' ')}
        onClick={() => status !== 'unavailable' && onSeatClick(num)}
        title={s?.passenger_name || `Bangku ${num}`}
        disabled={status === 'unavailable'}
      >
        {num}
      </button>
    )
  }

  return (
    <div className="bg-bg2 border border-border rounded-xl rounded-t-[20px] p-4 inline-block">

      {/* ── Header ── */}
      <div className="flex items-center mb-3">
        <div className="w-[75px] shrink-0 flex items-center gap-1 text-[11px] text-text3">
          <span>⇒</span><span>Pintu Depan</span>
        </div>

        <div className="w-10 shrink-0" />

        <div className="w-[114px] shrink-0 flex items-center justify-between">
          <button
            className={[
              'w-9 h-[34px] shrink-0 rounded-t-lg rounded-b',
              'flex items-center justify-center',
              'border text-[11px] font-semibold transition-all',
              bus?.tl_name
                ? 'bg-blue-bg text-blue border-blue'
                : 'bg-bg3 text-text2 border-border2',
              isOwner
                ? 'cursor-pointer hover:bg-bg2 hover:border-blue hover:text-blue'
                : 'cursor-default',
            ].join(' ')}
            onClick={isOwner ? onTLClick : undefined}
            title={
              bus?.tl_name
                ? `${bus.tl_name} · ${bus.tl_contact || ''}`
                : isOwner ? 'Klik untuk isi data TL' : 'Tour Leader'
            }
          >
            {bus?.tl_name ? bus.tl_name.split(' ')[0] : 'TL'}
          </button>

          <div className="w-9 h-[34px] shrink-0 rounded-full flex items-center justify-center border border-border2 bg-bg3 text-text2 text-[11px] font-semibold">
            Supir
          </div>
        </div>
      </div>

      {/* ── Denah utama ── */}
      <div className="flex items-start">
        {/* Kolom kiri — 10 baris + 1 baris pintu belakang */}
        <div className="w-[75px] shrink-0 flex flex-col gap-[3px]">
          {LEFT_LAYOUT.map((row, i) => (
            <div key={i} className="flex gap-[3px]">
              {row.map((num, j) => <Seat key={j} num={num} />)}
            </div>
          ))}
          {/* Baris ke-11: pintu belakang, sejajar dengan 51,52,53 */}
          <div className="h-[34px] flex items-center gap-1 text-[11px] text-text3">
            <span>⇒</span><span>Pintu Belakang</span>
          </div>
        </div>

        {/* Gang — ada garis tengah */}
        <div className="w-10 shrink-0 self-stretch flex items-center justify-center">
          <div className="w-px h-full bg-border" />
        </div>

        {/* Kolom kanan — 11 baris */}
        <div className="w-[114px] shrink-0 flex flex-col gap-[3px]">
          {RIGHT_LAYOUT.map((row, i) => (
            <div key={i} className="flex gap-[3px]">
              {row.map((num, j) => <Seat key={j} num={num} />)}
            </div>
          ))}
        </div>
      </div>



      {/* ── Divider ── */}
      <div className="flex items-center gap-1.5 my-2">
        <div className="flex-1 border-t border-dashed border-border2" />
        <span className="text-[9px] text-text3 whitespace-nowrap">bangku belakang</span>
        <div className="flex-1 border-t border-dashed border-border2" />
      </div>

      {/* ── Bangku belakang ── */}
      <div className="flex items-center gap-[3px]">
        {BACK_LEFT.map(num => <Seat key={num} num={num} />)}

        <Seat num={BACK_MID} />

        {BACK_RIGHT.map(num => <Seat key={num} num={num} />)}
      </div>

    </div>
  )
}