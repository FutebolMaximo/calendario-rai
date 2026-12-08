import { useEffect, useState } from 'react'
import { Trash2, X } from 'lucide-react'
import PublicacaoFields from './PublicacaoFields'
import JogoFields from './JogoFields'
import InstagramFields from './InstagramFields'
import {
  CATEGORIES,
  EVENT_TYPES,
  EVENT_TYPE_OPTIONS,
  FORMATS,
  OWNERS,
  VERSIONS,
  isGamePriority,
} from '../../lib/constants'
import {
  defaultEventStart,
  fromDateAndTimeLocal,
  toDateLocal,
  toTimeLocal,
} from '../../lib/date'

/**
 * @param {object|null} event   evento em edição (ou null ao criar)
 * @param {Date} presetDate     data inicial ao criar
 * @param {boolean} blankTime   deixa o horário vazio (clique em dia do calendário)
 */
function buildForm(event, presetDate, blankTime) {
  const start = event?.start ?? defaultEventStart(presetDate)

  return {
    type: event?.type ?? EVENT_TYPES.PUBLICACAO,
    title: event?.title ?? '',
    owner: event?.owner ?? OWNERS.JOAO,
    category: event?.category ?? CATEGORIES[0],
    format: event?.format ?? FORMATS.LONG_FORM,
    version: event?.version ?? VERSIONS.V1,
    priority: isGamePriority(event),
    dateLocal: toDateLocal(start),
    timeLocal: blankTime && !event ? '' : toTimeLocal(start),
    competition: event?.competition ?? '',
    description: event?.description ?? '',
  }
}

function toPayload(form, event) {
  const start = fromDateAndTimeLocal(form.dateLocal, form.timeLocal)
  let end = event?.end ?? null

  if (event?.start && end && start) {
    end = new Date(start.getTime() + (end.getTime() - event.start.getTime()))
  }

  // Campos geridos fora do modal (bolinhas do card) são preservados.
  const publishStatus = event?.publishStatus

  if (form.type === EVENT_TYPES.JOGO) {
    return {
      type: EVENT_TYPES.JOGO,
      title: form.title,
      owner: null,
      category: null,
      format: null,
      version: null,
      priority: form.priority,
      start,
      end,
      competition: form.competition,
      description: form.description,
      platforms: event?.platforms,
      publishStatus,
    }
  }

  if (form.type === EVENT_TYPES.INSTAGRAM) {
    return {
      type: EVENT_TYPES.INSTAGRAM,
      title: form.title,
      owner: form.owner,
      category: null,
      format: null,
      version: form.version,
      priority: false,
      start,
      end,
      competition: null,
      description: form.description,
      platforms: event?.platforms,
      publishStatus,
    }
  }

  return {
    type: EVENT_TYPES.PUBLICACAO,
    title: form.title,
    owner: form.owner,
    category: form.category,
    format: form.format,
    version: null,
    priority: false,
    start,
    end,
    competition: null,
    description: form.description,
    platforms: event?.platforms,
    publishStatus,
  }
}

export default function EventModal({
  mode,
  event,
  presetDate,
  blankTime = false,
  onClose,
  onCreate,
  onUpdate,
  onDelete,
}) {
  const isEdit = mode === 'edit'
  const [form, setForm] = useState(() => buildForm(event, presetDate, blankTime))
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState(null)

  useEffect(() => {
    setForm(buildForm(event, presetDate, blankTime))
  }, [event, presetDate, blankTime, mode])

  useEffect(() => {
    function handleKey(keyboardEvent) {
      if (keyboardEvent.key === 'Escape') onClose()
    }

    window.addEventListener('keydown', handleKey)
    return () => window.removeEventListener('keydown', handleKey)
  }, [onClose])

  function onChange(field, value) {
    setForm((current) => ({ ...current, [field]: value }))
  }

  async function handleSubmit(submitEvent) {
    submitEvent.preventDefault()
    const payload = toPayload(form, event)

    if (!payload.start) {
      setError('Indique uma data e hora válidas.')
      return
    }

    setSaving(true)
    setError(null)

    try {
      if (isEdit) {
        await onUpdate(event.id, payload)
      } else {
        await onCreate(payload)
      }
      onClose()
    } catch (saveError) {
      setError(saveError.message ?? 'Não foi possível guardar o evento.')
    } finally {
      setSaving(false)
    }
  }

  async function handleDelete() {
    if (!window.confirm('Tem a certeza de que quer excluir este evento?')) return

    setSaving(true)
    setError(null)

    try {
      await onDelete(event.id)
      onClose()
    } catch (deleteError) {
      setError(deleteError.message ?? 'Não foi possível excluir o evento.')
      setSaving(false)
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-start justify-center overflow-y-auto bg-slate-900/50 p-4 sm:items-center">
      <button
        type="button"
        aria-label="Fechar"
        className="absolute inset-0"
        onClick={onClose}
      />

      <form
        onSubmit={handleSubmit}
        className="relative z-10 w-full max-w-lg rounded-2xl bg-white p-5 shadow-2xl sm:p-6"
      >
        <div className="mb-4 flex items-start justify-between gap-3">
          <div>
            <h2 className="text-lg font-semibold text-slate-900">
              {isEdit ? 'Editar evento' : 'Novo evento'}
            </h2>
            <p className="text-sm text-slate-500">
              {isEdit
                ? 'Altere os campos e guarde. O tipo não pode ser mudado.'
                : 'Escolha o tipo e preencha os campos da planilha.'}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-full p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="mb-5 grid grid-cols-3 rounded-lg bg-slate-100 p-1">
          {EVENT_TYPE_OPTIONS.map((option) => {
            const selected = form.type === option.value
            return (
              <button
                key={option.value}
                type="button"
                disabled={isEdit}
                onClick={() => onChange('type', option.value)}
                className={[
                  'rounded-md px-3 py-2 text-sm font-medium transition',
                  selected ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-500',
                  isEdit ? 'cursor-not-allowed opacity-70' : 'hover:text-slate-800',
                ].join(' ')}
              >
                {option.label}
              </button>
            )
          })}
        </div>

        {form.type === EVENT_TYPES.PUBLICACAO && (
          <PublicacaoFields form={form} onChange={onChange} />
        )}
        {form.type === EVENT_TYPES.JOGO && <JogoFields form={form} onChange={onChange} />}
        {form.type === EVENT_TYPES.INSTAGRAM && (
          <InstagramFields form={form} onChange={onChange} />
        )}

        <label className="mt-4 block">
          <span className="mb-1 block text-sm font-medium text-slate-700">
            Descrição / Notas
          </span>
          <textarea
            value={form.description}
            onChange={(changeEvent) => onChange('description', changeEvent.target.value)}
            rows={4}
            placeholder="Anotações livres e links importantes"
            className="w-full resize-y rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-800 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
          />
        </label>

        {error && <p className="mt-4 text-sm text-red-600">{error}</p>}

        <div className="mt-6 flex items-center justify-between gap-3">
          {isEdit ? (
            <button
              type="button"
              onClick={handleDelete}
              disabled={saving}
              className="inline-flex items-center gap-2 rounded-lg px-3 py-2 text-sm font-medium text-red-600 hover:bg-red-50 disabled:opacity-50"
            >
              <Trash2 className="h-4 w-4" />
              Excluir
            </button>
          ) : (
            <span />
          )}

          <div className="flex gap-2">
            <button
              type="button"
              onClick={onClose}
              className="rounded-lg px-4 py-2 text-sm font-medium text-slate-600 hover:bg-slate-100"
            >
              Cancelar
            </button>
            <button
              type="submit"
              disabled={saving}
              className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700 disabled:opacity-50"
            >
              {saving ? 'A guardar…' : 'Salvar'}
            </button>
          </div>
        </div>
      </form>
    </div>
  )
}
