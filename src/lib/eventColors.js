import { EVENT_COLORS, EVENT_TYPES, FORMATS } from './constants'

export function getEventColor(event) {
  if (!event) return EVENT_COLORS.fallback

  if (event.type === EVENT_TYPES.JOGO) {
    return EVENT_COLORS.jogo
  }

  if (event.format === FORMATS.LIVE) {
    return EVENT_COLORS.live
  }

  return EVENT_COLORS.publicacao
}

const DARK_TEXT_BACKGROUNDS = new Set([
  EVENT_COLORS.live,
  EVENT_COLORS.jogoPrioridade,
])

export function getEventTextColor(backgroundColor) {
  return DARK_TEXT_BACKGROUNDS.has(backgroundColor) ? '#1e293b' : '#ffffff'
}
