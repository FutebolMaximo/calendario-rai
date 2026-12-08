export const EVENT_TYPES = {
  PUBLICACAO: 'publicacao',
  JOGO: 'jogo',
  INSTAGRAM: 'instagram',
}

export const EVENT_TYPE_OPTIONS = [
  { value: EVENT_TYPES.PUBLICACAO, label: 'Publicação' },
  { value: EVENT_TYPES.JOGO, label: 'Jogo' },
  { value: EVENT_TYPES.INSTAGRAM, label: 'Reels teste' },
]

/** Calendário pessoal do Rai: todo o conteúdo pertence ao mesmo criador. */
export const OWNERS = {
  RAI: 'Rai',
}

export const FORMATS = {
  LONG_FORM: 'Long form',
  SHORTS: 'Shorts',
  LIVE: 'Live',
  CORTE: 'Corte',
}

export const FORMAT_OPTIONS = [
  { value: FORMATS.LONG_FORM, label: 'Long Form' },
  { value: FORMATS.SHORTS, label: 'Shorts' },
  { value: FORMATS.LIVE, label: 'Live' },
  { value: FORMATS.CORTE, label: 'Corte' },
]

export const VERSIONS = {
  V1: 'Versão 1',
  V2: 'Versão 2',
  V3: 'Versão 3',
  V4: 'Versão 4',
  V5: 'Versão 5',
}

export const VERSION_OPTIONS = [
  { value: VERSIONS.V1, label: 'Versão 1' },
  { value: VERSIONS.V2, label: 'Versão 2' },
  { value: VERSIONS.V3, label: 'Versão 3' },
  { value: VERSIONS.V4, label: 'Versão 4' },
  { value: VERSIONS.V5, label: 'Versão 5' },
]

export const GAME_CATEGORIES = {
  NACIONAL: 'nacional',
  INTERNACIONAL: 'internacional',
  OUTROS: 'outros',
}

export const GAME_CATEGORY_OPTIONS = [
  { value: GAME_CATEGORIES.NACIONAL, label: 'Nacional' },
  { value: GAME_CATEGORIES.INTERNACIONAL, label: 'Internacional' },
]

export const PLATFORMS = {
  YOUTUBE: 'youtube',
  TIKTOK: 'tiktok',
  INSTAGRAM: 'instagram',
  R: 'r',
}

export const DEFAULT_PLATFORMS = {
  youtube: false,
  tiktok: false,
  instagram: false,
}

/** Estado de publicação por rede social, mostrado nas bolinhas do card. */
export const PUBLISH_STATUS = {
  NONE: 'none',
  PUBLISHED: 'published',
  NOT_PUBLISHED: 'not_published',
}

export const PUBLISH_STATUS_CYCLE = [
  PUBLISH_STATUS.NONE,
  PUBLISH_STATUS.PUBLISHED,
  PUBLISH_STATUS.NOT_PUBLISHED,
]

export const DEFAULT_PUBLISH_STATUS = {
  youtube: PUBLISH_STATUS.NONE,
  instagram: PUBLISH_STATUS.NONE,
  tiktok: PUBLISH_STATUS.NONE,
  r: PUBLISH_STATUS.NONE,
}

/** Ordem e rótulo das bolinhas no card: Y, I, T, R. */
export const PUBLISH_DOT_OPTIONS = [
  { key: PLATFORMS.YOUTUBE, label: 'Y', title: 'YouTube' },
  { key: PLATFORMS.INSTAGRAM, label: 'I', title: 'Instagram' },
  { key: PLATFORMS.TIKTOK, label: 'T', title: 'TikTok' },
  { key: PLATFORMS.R, label: 'R', title: 'R' },
]

export const HIGHLIGHT_TYPES = {
  NONE: 'none',
  CARD: 'card',
  LINE: 'line',
}

/** Inclui jogos gravados com o destaque antigo de cartão ou de linha. */
export function isGamePriority(input) {
  return (
    input?.priority === true ||
    input?.highlightType === HIGHLIGHT_TYPES.CARD ||
    input?.highlightType === HIGHLIGHT_TYPES.LINE
  )
}

export const EVENT_COLORS = {
  jogo: '#16a34a',
  jogoPrioridade: '#eab308',
  instagram: '#EF4444',
  publicacao: '#ea580c',
  live: '#eab308',
  reelsHeader: '#ea580c',
  fallback: '#64748b',
}

export const PUBLISH_STATUS_COLORS = {
  [PUBLISH_STATUS.NONE]: '#9ca3af',
  [PUBLISH_STATUS.PUBLISHED]: '#22c55e',
  [PUBLISH_STATUS.NOT_PUBLISHED]: '#ef4444',
}
