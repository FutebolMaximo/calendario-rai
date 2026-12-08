import { GAME_CATEGORIES } from './constants'

/** Remove acentos, hífens e espaços duplicados e passa a minúsculas. */
function normalize(value) {
  return String(value ?? '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[-_]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
    .toLowerCase()
}

const NACIONAL_KEYWORDS = [
  'brasileirao',
  'campeonato brasileiro',
  'serie a',
  'serie b',
  'libertadores',
  'sul americana',
  'sulamericana',
  'copa do brasil',
].map(normalize)

const INTERNACIONAL_KEYWORDS = [
  'la liga',
  'laliga',
  'premier league',
  'champions league',
  'champions',
  'campeonato italiano',
  'serie a italiana',
  'bundesliga',
  'nations league',
  'campeonato frances',
  'ligue 1',
  'amistoso',
  'amistoso feminino',
].map(normalize)

/**
 * Classifica a competição de um jogo em Nacional, Internacional ou Outros.
 * As palavras-chave internacionais são testadas primeiro para que
 * "Campeonato Italiano Série A" não caia em Nacional por causa de "Série A".
 */
export function getGameCategory(competition) {
  const name = normalize(competition)
  if (!name) return GAME_CATEGORIES.OUTROS

  if (INTERNACIONAL_KEYWORDS.some((keyword) => name.includes(keyword))) {
    return GAME_CATEGORIES.INTERNACIONAL
  }

  if (NACIONAL_KEYWORDS.some((keyword) => name.includes(keyword))) {
    return GAME_CATEGORIES.NACIONAL
  }

  return GAME_CATEGORIES.OUTROS
}
