import { EVENT_COLORS, EVENT_TYPES, FORMATS, OWNERS } from './constants'

export function getEventColor(event) {
  if (!event) return EVENT_COLORS.fallback

  if (event.type === EVENT_TYPES.JOGO) {
    return EVENT_COLORS.jogo
  }

  if (event.format === FORMATS.LIVE || event.owner === OWNERS.TODOS) {
    return EVENT_COLORS.liveOrTodos
  }

  return EVENT_COLORS[event.owner] ?? EVENT_COLORS.fallback
}

const DARK_TEXT_BACKGROUNDS = new Set([
  EVENT_COLORS.liveOrTodos,
  EVENT_COLORS.jogoPrioridade,
])

export function getEventTextColor(backgroundColor) {
  return DARK_TEXT_BACKGROUNDS.has(backgroundColor) ? '#1e293b' : '#ffffff'
}
