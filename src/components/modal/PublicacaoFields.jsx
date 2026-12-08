import {
  CATEGORIES,
  FORMAT_OPTIONS,
  OWNER_OPTIONS,
} from '../../lib/constants'
import DateTimeFields, { fieldClass } from './DateTimeFields'

export default function PublicacaoFields({ form, onChange }) {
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
          placeholder="Tema do vídeo"
          className={fieldClass}
        />
      </label>

      <div className="grid gap-4 sm:grid-cols-2">
        <label className="block">
          <span className="mb-1 block text-sm font-medium text-slate-700">Criador</span>
          <select
            required
            value={form.owner}
            onChange={(event) => onChange('owner', event.target.value)}
            className={fieldClass}
          >
            {OWNER_OPTIONS.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
        </label>

        <label className="block">
          <span className="mb-1 block text-sm font-medium text-slate-700">Formato</span>
          <select
            required
            value={form.format}
            onChange={(event) => onChange('format', event.target.value)}
            className={fieldClass}
          >
            {FORMAT_OPTIONS.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
        </label>
      </div>

      <label className="block">
        <span className="mb-1 block text-sm font-medium text-slate-700">Categoria</span>
        <select
          required
          value={form.category}
          onChange={(event) => onChange('category', event.target.value)}
          className={fieldClass}
        >
          {CATEGORIES.map((category) => (
            <option key={category} value={category}>
              {category}
            </option>
          ))}
        </select>
      </label>

      <DateTimeFields form={form} onChange={onChange} timeLabel="Horário do Post" />
    </div>
  )
}
