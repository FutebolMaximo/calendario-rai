import { format, isSameDay } from 'date-fns'
import { ptBR } from 'date-fns/locale'

export const WEEKDAY_LABELS = ['S', 'T', 'Q', 'Q', 'S', 'S', 'D']

export function capitalize(value) {
  if (!value) return ''
  return value.charAt(0).toUpperCase() + value.slice(1)
}

export function formatCalendarTitle(date, view) {
  if (view === 'dayGridDay' || view === 'timeGridDay') {
    return capitalize(format(date, "d 'de' MMMM 'de' yyyy", { locale: ptBR }))
  }

  return capitalize(format(date, 'MMMM yyyy', { locale: ptBR }))
}

export function formatMiniMonthTitle(date) {
  return capitalize(format(date, 'MMMM yyyy', { locale: ptBR }))
}

function pad(value) {
  return String(value).padStart(2, '0')
}

export function fromDateTimeLocal(value) {
  if (!value) return null
  const parsed = new Date(value)
  return Number.isNaN(parsed.getTime()) ? null : parsed
}

function isValidDate(date) {
  return date instanceof Date && !Number.isNaN(date.getTime())
}

/** Valor para `<input type="date">` (YYYY-MM-DD). */
export function toDateLocal(date) {
  if (!isValidDate(date)) return ''
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`
}

/** Valor para `<input type="time">` (HH:mm). */
export function toTimeLocal(date) {
  if (!isValidDate(date)) return ''
  return `${pad(date.getHours())}:${pad(date.getMinutes())}`
}

/** Combina os valores de `<input type="date">` e `<input type="time">`. */
export function fromDateAndTimeLocal(dateValue, timeValue) {
  if (!dateValue || !timeValue) return null
  return fromDateTimeLocal(`${dateValue}T${timeValue}`)
}

export function defaultEventStart(referenceDate = new Date()) {
  const start = new Date(referenceDate)
  const now = new Date()

  if (isSameDay(start, now)) {
    start.setHours(now.getHours(), 0, 0, 0)
    if (now.getMinutes() > 0) start.setHours(start.getHours() + 1)
    return start
  }

  start.setHours(18, 0, 0, 0)
  return start
}

