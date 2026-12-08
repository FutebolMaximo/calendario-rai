import { Plus } from 'lucide-react'
import MiniCalendar from '../calendar/MiniCalendar'
import CalendarFilters from '../filters/CalendarFilters'

export default function Sidebar({
  currentDate,
  displayedMonth,
  onDisplayedMonthChange,
  onSelectDate,
  filters,
  onCreate,
}) {
  return (
    <aside className="flex w-64 shrink-0 flex-col overflow-y-auto border-r border-slate-200 bg-white py-4">
      <div className="px-4 pb-4">
        <button
          type="button"
          onClick={onCreate}
          className="flex w-full items-center justify-center gap-3 rounded-full border border-slate-200 bg-white px-5 py-3 text-sm font-medium text-slate-700 shadow-md hover:bg-slate-50 hover:shadow-lg"
        >
          <Plus className="h-5 w-5 text-blue-600" />
          Criar
        </button>
      </div>

      <MiniCalendar
        currentDate={currentDate}
        displayedMonth={displayedMonth}
        onDisplayedMonthChange={onDisplayedMonthChange}
        onSelectDate={onSelectDate}
      />

      <CalendarFilters {...filters} />
    </aside>
  )
}
