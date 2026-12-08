import { CREATOR_OPTIONS, EVENT_TYPES, FORMATS, GAME_CATEGORIES, OWNERS } from './constants'
import { getGameCategory } from './gameCategory'

export const ALL_CREATORS = CREATOR_OPTIONS.map((option) => option.value)

/** "Todos" está marcado quando os três criadores individuais estão marcados. */
export function areAllCreatorsSelected(selectedCreators) {
  return ALL_CREATORS.every((creator) => selectedCreators.includes(creator))
}

/**
 * @param {object} filters
 * @param {string[]} filters.creators  criadores individuais marcados
 * @param {string[]} filters.types     tipos de evento marcados
 * @param {string[]} filters.formats   formatos de publicação marcados
 * @param {string[]} filters.gameCategories categorias de jogo marcadas
 */
function publicationIsVisible(event, { creators, types, formats, allCreators }) {
  const publicationsOn = types.includes(EVENT_TYPES.PUBLICACAO)
  const formatSelected = !event.format || formats.includes(event.format)
  const shownByOwnAgenda =
    (event.format === FORMATS.SHORTS && formats.includes(FORMATS.SHORTS)) ||
    (event.format === FORMATS.LONG_FORM && formats.includes(FORMATS.LONG_FORM))

  if (!((publicationsOn && formatSelected) || shownByOwnAgenda)) return false

  // A Live pertence à agenda de publicações inteira, não a um criador.
  if (event.format === FORMATS.LIVE) return true

  // Publicações coletivas ("Todos") só aparecem com os três criadores marcados.
  if (event.owner === OWNERS.TODOS) return allCreators

  return creators.includes(event.owner)
}

export function filterEvents(events, { creators, types, formats, gameCategories }) {
  const allCreators = areAllCreatorsSelected(creators)

  return events.filter((event) => {
    if (event.type === EVENT_TYPES.PUBLICACAO) {
      return publicationIsVisible(event, { creators, types, formats, allCreators })
    }

    if (!types.includes(event.type)) return false

    if (event.type === EVENT_TYPES.JOGO) {
      const category = getGameCategory(event.competition)
      // Jogos fora de Nacional e Internacional não são controlados por este filtro.
      if (category === GAME_CATEGORIES.OUTROS) return true
      return gameCategories.includes(category)
    }

    if (event.type === EVENT_TYPES.INSTAGRAM) {
      if (event.owner === OWNERS.TODOS) return allCreators
      return creators.includes(event.owner)
    }

    return false
  })
}
