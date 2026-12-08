import { ChevronLeft, ChevronRight } from 'lucide-react'
import { formatCalendarTitle } from '../../lib/date'

const VIEW_OPTIONS = [
  { value: 'dayGridDay', label: 'Dia' },
  { value: 'dayGridWeek', label: 'Semana' },
  { value: 'dayGridMonth', label: 'Mês' },
]

export default function TopBar({
  currentDate,
  view,
  onToday,
  onPrev,
  onNext,
  onViewChange,
}) {
  return (
    <header className="flex h-16 shrink-0 items-center gap-3 border-b border-slate-200 px-3 md:px-4">
      <div className="flex items-center gap-2 pr-2">
        <img
          src={`${import.meta.env.BASE_URL}rai.jpg`}
          alt="Rai Monteiro"
          className="h-10 w-10 rounded-full object-cover"
        />
        <span className="hidden text-lg font-semibold tracking-wide text-slate-700 sm:inline">
          RAI MONTEIRO
        </span>
      </div>

      <button
        type="button"
        onClick={onToday}
        className="rounded-full border border-slate-300 px-4 py-1.5 text-sm font-medium text-slate-700 hover:bg-slate-50"
      >
        Hoje
      </button>

      <div className="flex items-center">
        <button
          type="button"
          onClick={onPrev}
          aria-label="Período anterior"
          className="rounded-full p-2 text-slate-600 hover:bg-slate-100"
        >
          <ChevronLeft className="h-5 w-5" />
        </button>
        <button
          type="button"
          onClick={onNext}
          aria-label="Período seguinte"
          className="rounded-full p-2 text-slate-600 hover:bg-slate-100"
        >
          <ChevronRight className="h-5 w-5" />
        </button>
      </div>

      <h1 className="min-w-0 flex-1 truncate text-xl font-normal text-slate-800">
        {formatCalendarTitle(currentDate, view)}
      </h1>

      <label className="sr-only" htmlFor="calendar-view">
        Vista do calendário
      </label>
      <select
        id="calendar-view"
        value={view}
        onChange={(event) => onViewChange(event.target.value)}
        className="rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-sm font-medium text-slate-700 hover:bg-slate-50"
      >
        {VIEW_OPTIONS.map((option) => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
      </select>
    </header>
  )
}
