import { EVENT_TYPES, FORMATS, GAME_CATEGORIES } from './constants'
import { getGameCategory } from './gameCategory'

/**
 * @param {object} filters
 * @param {string[]} filters.types          tipos de evento marcados
 * @param {string[]} filters.formats        formatos de publicação marcados
 * @param {string[]} filters.gameCategories categorias de jogo marcadas
 */
function publicationIsVisible(event, { types, formats }) {
  const publicationsOn = types.includes(EVENT_TYPES.PUBLICACAO)
  const formatSelected = !event.format || formats.includes(event.format)
  const shownByOwnAgenda =
    (event.format === FORMATS.SHORTS && formats.includes(FORMATS.SHORTS)) ||
    (event.format === FORMATS.LONG_FORM && formats.includes(FORMATS.LONG_FORM))

  return (publicationsOn && formatSelected) || shownByOwnAgenda
}

export function filterEvents(events, { types, formats, gameCategories }) {
  return events.filter((event) => {
    if (event.type === EVENT_TYPES.PUBLICACAO) {
      return publicationIsVisible(event, { types, formats })
    }

    if (!types.includes(event.type)) return false

    if (event.type === EVENT_TYPES.JOGO) {
      const category = getGameCategory(event.competition)
      // Jogos fora de Nacional e Internacional não são controlados por este filtro.
      if (category === GAME_CATEGORIES.OUTROS) return true
      return gameCategories.includes(category)
    }

    return event.type === EVENT_TYPES.INSTAGRAM
  })
}
