export const fieldClass =
  'w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-800 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100'

/** Par de campos Data + Horário partilhado pelos formulários de Jogo e Publicação. */
export default function DateTimeFields({ form, onChange, timeLabel }) {
  return (
    <div className="grid gap-4 sm:grid-cols-2">
      <label className="block">
        <span className="mb-1 block text-sm font-medium text-slate-700">Data</span>
        <input
          type="date"
          required
          value={form.dateLocal}
          onChange={(event) => onChange('dateLocal', event.target.value)}
          className={fieldClass}
        />
      </label>

      <label className="block">
        <span className="mb-1 block text-sm font-medium text-slate-700">{timeLabel}</span>
        <input
          type="time"
          required
          value={form.timeLocal}
          onChange={(event) => onChange('timeLocal', event.target.value)}
          className={fieldClass}
        />
      </label>
    </div>
  )
}
