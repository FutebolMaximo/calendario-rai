import { VERSION_OPTIONS } from '../../lib/constants'
import DateTimeFields, { fieldClass } from './DateTimeFields'

export default function InstagramFields({ form, onChange }) {
  return (
    <div className="space-y-4">
      <label className="block">
        <span className="mb-1 block text-sm font-medium text-slate-700">
          Título do conteúdo
        </span>
        <input
          type="text"
          required
          value={form.title}
          onChange={(event) => onChange('title', event.target.value)}
          placeholder="Tema do conteúdo"
          className={fieldClass}
        />
      </label>

      <label className="block">
        <span className="mb-1 block text-sm font-medium text-slate-700">Versão</span>
        <select
          required
          value={form.version}
          onChange={(event) => onChange('version', event.target.value)}
          className={fieldClass}
        >
          {VERSION_OPTIONS.map((option) => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </select>
      </label>

      <DateTimeFields form={form} onChange={onChange} timeLabel="Horário" />
    </div>
  )
}
