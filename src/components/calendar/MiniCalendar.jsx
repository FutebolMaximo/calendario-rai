import {
  addMonths,
  eachDayOfInterval,
  endOfMonth,
  endOfWeek,
  isSameDay,
  isSameMonth,
  startOfMonth,
  startOfWeek,
  subMonths,
} from 'date-fns'
import { ChevronLeft, ChevronRight } from 'lucide-react'
import { formatMiniMonthTitle, WEEKDAY_LABELS } from '../../lib/date'

export default function MiniCalendar({
  currentDate,
  displayedMonth,
  onDisplayedMonthChange,
  onSelectDate,
}) {
  const monthStart = startOfMonth(displayedMonth)
  const days = eachDayOfInterval({
    start: startOfWeek(monthStart, { weekStartsOn: 1 }),
    end: endOfWeek(endOfMonth(monthStart), { weekStartsOn: 1 }),
  })
  const today = new Date()

  return (
    <div className="px-2">
      <div className="mb-1 flex items-center justify-between px-1">
        <p className="text-sm font-medium text-slate-700">
          {formatMiniMonthTitle(displayedMonth)}
        </p>
        <div className="flex">
          <button
            type="button"
            aria-label="Mês anterior"
            onClick={() => onDisplayedMonthChange(subMonths(displayedMonth, 1))}
            className="rounded-full p-1 text-slate-500 hover:bg-slate-100"
          >
            <ChevronLeft className="h-4 w-4" />
          </button>
          <button
            type="button"
            aria-label="Mês seguinte"
            onClick={() => onDisplayedMonthChange(addMonths(displayedMonth, 1))}
            className="rounded-full p-1 text-slate-500 hover:bg-slate-100"
          >
            <ChevronRight className="h-4 w-4" />
          </button>
        </div>
      </div>

      <div className="grid grid-cols-7 text-center text-[11px] text-slate-500">
        {WEEKDAY_LABELS.map((label, index) => (
          <span key={`${label}-${index}`} className="py-1">
            {label}
          </span>
        ))}
      </div>

      <div className="grid grid-cols-7 text-center">
        {days.map((day) => {
          const inMonth = isSameMonth(day, displayedMonth)
          const selected = isSameDay(day, currentDate)
          const isToday = isSameDay(day, today)

          return (
            <button
              key={day.toISOString()}
              type="button"
              onClick={() => onSelectDate(day)}
              className={[
                'mx-auto my-0.5 flex h-7 w-7 items-center justify-center rounded-full text-xs',
                inMonth ? 'text-slate-700' : 'text-slate-300',
                selected ? 'bg-blue-600 text-white' : '',
                !selected && isToday ? 'bg-blue-100 font-medium text-blue-700' : '',
                !selected ? 'hover:bg-slate-100' : '',
              ].join(' ')}
            >
              {day.getDate()}
            </button>
          )
        })}
      </div>
    </div>
  )
}
