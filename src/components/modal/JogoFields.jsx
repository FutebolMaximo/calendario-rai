import DateTimeFields, { fieldClass } from './DateTimeFields'

export default function JogoFields({ form, onChange }) {
  return (
    <div className="space-y-4">
      <label className="block">
        <span className="mb-1 block text-sm font-medium text-slate-700">
          Título do jogo
        </span>
        <input
          type="text"
          required
          value={form.title}
          onChange={(event) => onChange('title', event.target.value)}
          placeholder="Brasil x Austrália"
          className={fieldClass}
        />
      </label>

      <label className="block">
        <span className="mb-1 block text-sm font-medium text-slate-700">Competição</span>
        <input
          type="text"
          required
          value={form.competition}
          onChange={(event) => onChange('competition', event.target.value)}
          placeholder="Eliminatórias, amistoso…"
          className={fieldClass}
        />
      </label>

      <DateTimeFields form={form} onChange={onChange} timeLabel="Horário do Jogo" />

      <label className="flex cursor-pointer items-center gap-3 rounded-lg border border-slate-200 px-3 py-2">
        <input
          type="checkbox"
          checked={form.priority}
          onChange={(event) => onChange('priority', event.target.checked)}
          className="h-4 w-4 rounded border-slate-300 accent-yellow-500"
        />
        <span className="text-sm font-medium text-slate-700">Prioridade</span>
        <span className="ml-auto text-xs text-slate-500">Destaque amarelo no calendário</span>
      </label>
    </div>
  )
}
