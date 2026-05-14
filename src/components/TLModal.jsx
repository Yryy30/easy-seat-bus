import { useState } from 'react'

export default function TLModal({ bus, onSave, onClose }) {
  const [form, setForm] = useState({ tlName: bus?.tl_name ?? '', tlContact: bus?.tl_contact ?? '' })
  const [saving, setSaving] = useState(false)

  async function handleSave() {
    setSaving(true)
    await onSave(form)
    setSaving(false)
    onClose()
  }

  return (
    <div
      className="fixed inset-0 bg-black/60 flex items-center justify-center z-50 px-4"
      onClick={onClose}
    >
      <div
        className="w-full max-w-xs bg-bg2 border border-border2 rounded-lg p-5 shadow-card"
        onClick={e => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-[15px] font-semibold text-text1">Data Tour Leader</h3>
          <button
            onClick={onClose}
            className="text-text2 hover:text-text1 hover:bg-bg3 rounded px-1.5 py-0.5 text-base transition-colors cursor-pointer"
          >
            ✕
          </button>
        </div>

        {/* Fields */}
        <div className="flex flex-col gap-3">
          <div className="flex flex-col gap-1">
            <label className="text-[11px] font-medium text-text2 uppercase tracking-wide">
              Nama TL
            </label>
            <input
              type="text"
              placeholder="Nama tour leader..."
              value={form.tlName}
              onChange={e => setForm(p => ({ ...p, tlName: e.target.value }))}
              autoFocus
              className="bg-bg3 border border-border2 rounded text-text1 text-[13px] px-3 py-2 w-full outline-none transition-colors placeholder:text-text3 focus:border-green"
            />
          </div>

          <div className="flex flex-col gap-1">
            <label className="text-[11px] font-medium text-text2 uppercase tracking-wide">
              No. HP
            </label>
            <input
              type="text"
              placeholder="0812-xxxx"
              value={form.tlContact}
              onChange={e => setForm(p => ({ ...p, tlContact: e.target.value }))}
              className="bg-bg3 border border-border2 rounded text-text1 text-[13px] px-3 py-2 w-full outline-none transition-colors placeholder:text-text3 focus:border-green"
            />
          </div>
        </div>

        {/* Actions */}
        <div className="flex gap-2 mt-4">
          <button
            onClick={handleSave}
            disabled={saving}
            className="flex-1 bg-green text-green-lt border border-green rounded px-4 py-2 text-[13px] font-medium cursor-pointer transition-colors hover:bg-[#16825e] disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {saving ? 'Menyimpan...' : '💾 Simpan'}
          </button>
          <button
            onClick={onClose}
            className="flex-1 bg-bg3 border border-border2 text-text1 rounded px-4 py-2 text-[13px] font-medium cursor-pointer transition-colors hover:bg-bg2"
          >
            Batal
          </button>
        </div>
      </div>
    </div>
  )
}