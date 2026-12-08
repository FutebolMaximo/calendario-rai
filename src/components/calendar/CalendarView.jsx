import { useCallback, useMemo } from 'react'
import { Paperclip } from 'lucide-react'
import FullCalendar from '@fullcalendar/react'
import dayGridPlugin from '@fullcalendar/daygrid'
import timeGridPlugin from '@fullcalendar/timegrid'
import interactionPlugin from '@fullcalendar/interaction'
import ptBr from '@fullcalendar/core/locales/pt-br'
import { format } from 'date-fns'
import {
  DEFAULT_PUBLISH_STATUS,
  EVENT_COLORS,
  EVENT_TYPES,
  FORMAT_OPTIONS,
  FORMATS,
  OWNER_OPTIONS,
  OWNERS,
  PLATFORMS,
  PUBLISH_DOT_OPTIONS,
  PUBLISH_STATUS,
  PUBLISH_STATUS_COLORS,
} from '../../lib/constants'
import { getEventColor, getEventTextColor } from '../../lib/eventColors'

const PUBLISH_DOT_ATTR = 'data-publish-dot'

const FORMAT_LABELS = Object.fromEntries(
  FORMAT_OPTIONS.map((option) => [option.value, option.label]),
)

const OWNER_LABELS = Object.fromEntries(
  OWNER_OPTIONS.map((option) => [option.value, option.label]),
)

const INSTAGRAM_TEXT = '#ffffff'

const PUBLISH_STATUS_TITLES = {
  [PUBLISH_STATUS.NONE]: 'Não definido',
  [PUBLISH_STATUS.PUBLISHED]: 'Publicado',
  [PUBLISH_STATUS.NOT_PUBLISHED]: 'Não publicado',
}

/**
 * Impede que o FullCalendar inicie um drag a partir da bolinha. Tem de ser um
 * listener nativo no próprio elemento: o FullCalendar ouve em `.fc`, que está
 * abaixo da raiz onde o React delega eventos, logo `stopPropagation` do React
 * chegaria tarde demais.
 */
function stopNativePointerDown(node) {
  if (!node) return undefined
  const stop = (nativeEvent) => nativeEvent.stopPropagation()
  node.addEventListener('mousedown', stop)
  node.addEventListener('touchstart', stop, { passive: true })
  return () => {
    node.removeEventListener('mousedown', stop)
    node.removeEventListener('touchstart', stop)
  }
}

function hasNotes(description) {
  return typeof description === 'string' && description.trim().length > 0
}

function NotesIcon() {
  return (
    <Paperclip
      aria-label="Tem notas"
      className="inline h-3 w-3 shrink-0"
      strokeWidth={2.25}
    />
  )
}

function dotsForEvent(eventType, eventFormat) {
  if (eventType === EVENT_TYPES.INSTAGRAM) {
    return PUBLISH_DOT_OPTIONS.filter((dot) => dot.key === PLATFORMS.INSTAGRAM)
  }
  if (eventFormat === FORMATS.SHORTS) return PUBLISH_DOT_OPTIONS
  return PUBLISH_DOT_OPTIONS.filter((dot) => dot.key === PLATFORMS.YOUTUBE)
}

function PublishDots({ eventType, eventFormat, publishStatus, onCycle }) {
  return (
    <div className="absolute right-1 top-1 flex gap-0.5">
      {dotsForEvent(eventType, eventFormat).map((dot) => {
        const status = publishStatus?.[dot.key] ?? PUBLISH_STATUS.NONE
        return (
          <button
            key={dot.key}
            type="button"
            {...{ [PUBLISH_DOT_ATTR]: dot.key }}
            ref={stopNativePointerDown}
            onClick={(clickEvent) => {
              clickEvent.stopPropagation()
              onCycle(dot.key)
            }}
            title={`${dot.title}: ${PUBLISH_STATUS_TITLES[status]}`}
            aria-label={`${dot.title}: ${PUBLISH_STATUS_TITLES[status]}`}
            style={{ backgroundColor: PUBLISH_STATUS_COLORS[status] }}
            className="flex h-3.5 w-3.5 items-center justify-center rounded-full text-[8px] font-bold leading-none text-white shadow-sm ring-1 ring-white/70 transition hover:scale-110"
          >
            {dot.label}
          </button>
        )
      })}
    </div>
  )
}

function startKey(date) {
  return date instanceof Date ? date.getTime() : new Date(date).getTime()
}

function formatEventTime(date) {
  if (!(date instanceof Date) || Number.isNaN(date.getTime())) return ''
  return format(date, 'HH:mm')
}

function formatCompetitionName(name) {
  if (!name) return ''
  const map = {
    'Campeonato Brasileiro Série A': 'Brasileirão',
    'Campeonato Brasileiro Série B': 'Série B',
    'Campeonato Brasileiro': 'Brasileirão',
  }
  return map[name] || name
}

function groupGamesByCompetition(games) {
  const gamesByCompetition = {}

  for (const game of games) {
    const compName = formatCompetitionName(game.competition) || 'Outros'
    if (!gamesByCompetition[compName]) {
      gamesByCompetition[compName] = []
    }
    gamesByCompetition[compName].push(game)
  }

  return gamesByCompetition
}

/** Fim apenas visual, sempre no mesmo dia, para o card não invadir a coluna seguinte. */
function sameDayVisualEnd(start) {
  const endOfDay = new Date(start)
  endOfDay.setHours(23, 59, 59, 999)

  const shortEnd = new Date(start.getTime() + 60 * 1000)
  return shortEnd.getTime() < endOfDay.getTime() ? shortEnd : endOfDay
}

function creatorHeaderColor(owner) {
  if (owner === OWNERS.TODOS) return EVENT_COLORS.liveOrTodos
  return EVENT_COLORS[owner] ?? EVENT_COLORS.fallback
}

function toInstagramEvent(event) {
  const backgroundColor = EVENT_COLORS.instagram

  return {
    id: event.id,
    title: event.title,
    start: event.start,
    end: sameDayVisualEnd(event.start),
    backgroundColor,
    borderColor: backgroundColor,
    textColor: INSTAGRAM_TEXT,
    extendedProps: {
      kind: 'single',
      ...event,
    },
  }
}

function toPublicacaoEvent(event) {
  const backgroundColor = getEventColor(event)

  return {
    id: event.id,
    title: event.title,
    start: event.start,
    end: sameDayVisualEnd(event.start),
    backgroundColor,
    borderColor: backgroundColor,
    textColor: getEventTextColor(backgroundColor),
    extendedProps: {
      kind: 'single',
      ...event,
    },
  }
}

function toGameGroupEvent(start, games) {
  const highlightCard = games.length === 1 && games[0].priority === true
  const backgroundColor = highlightCard ? EVENT_COLORS.jogoPrioridade : EVENT_COLORS.jogo
  const textColor = highlightCard ? '#000000' : getEventTextColor(backgroundColor)

  return {
    id: `group-${startKey(start)}`,
    title: `${games.length} Jogos`,
    start,
    backgroundColor,
    borderColor: backgroundColor,
    textColor,
    extendedProps: {
      kind: 'game-group',
      type: EVENT_TYPES.JOGO,
      games,
    },
  }
}

function toCalendarEvents(events) {
  const withStart = [...events]
    .filter((event) => event.start)
    .sort((a, b) => startKey(a.start) - startKey(b.start))

  const publicacoes = []
  const gamesByStart = new Map()

  for (const event of withStart) {
    if (event.type === EVENT_TYPES.JOGO) {
      const key = startKey(event.start)
      const group = gamesByStart.get(key) ?? []
      group.push(event)
      gamesByStart.set(key, group)
      continue
    }

    if (event.type === EVENT_TYPES.INSTAGRAM) {
      publicacoes.push(toInstagramEvent(event))
      continue
    }

    publicacoes.push(toPublicacaoEvent(event))
  }

  const groupedGames = [...gamesByStart.entries()]
    .sort(([a], [b]) => a - b)
    .map(([, games]) => {
      const ordered = [...games].sort((a, b) =>
        String(a.competition ?? '').localeCompare(String(b.competition ?? ''), 'pt'),
      )
      return toGameGroupEvent(ordered[0].start, ordered)
    })

  return [...publicacoes, ...groupedGames].sort(
    (a, b) => startKey(a.start) - startKey(b.start),
  )
}

const GAME_ROW_ATTR = 'data-game-id'

function GameGroupContent({ timeLabel, games }) {
  const gamesByCompetition = groupGamesByCompetition(games)
  const highlightCard = games.length === 1 && games[0].priority === true
  const showNotes = games.some((game) => hasNotes(game.description))

  return (
    <div className="flex h-auto flex-col gap-1.5 p-1.5 leading-tight whitespace-normal">
      <div className="flex items-center gap-1 border-b border-white/20 pb-0.5 text-xs font-bold">
        <span>{timeLabel}</span>
        {showNotes && <NotesIcon />}
      </div>
      {Object.entries(gamesByCompetition).map(([compName, gamesList]) => (
        <div key={compName} className="flex flex-col gap-0.5">
          <span
            className={[
              'text-[10px] font-bold uppercase',
              highlightCard ? 'text-black' : 'text-white',
            ].join(' ')}
          >
            {compName}
          </span>
          {gamesList.map((game) => {
            const highlightLine = !highlightCard && game.priority === true

            return (
              <span
                key={game.id}
                {...{ [GAME_ROW_ATTR]: game.id }}
                className={[
                  'text-[11px] font-normal whitespace-normal',
                  highlightLine ? 'rounded px-1 py-0.5' : 'pl-1',
                ].join(' ')}
                style={
                  highlightLine
                    ? {
                        backgroundColor: EVENT_COLORS.jogoPrioridade,
                        color: '#000000',
                      }
                    : undefined
                }
              >
                {game.title}
              </span>
            )
          })}
        </div>
      ))}
    </div>
  )
}

function InstagramContent({ event, timeLabel, onCyclePublishStatus }) {
  const { description, owner, publishStatus, version } = event.extendedProps
  const headerColor = creatorHeaderColor(owner)
  const headerText = getEventTextColor(headerColor)
  const ownerLabel = OWNER_LABELS[owner] ?? owner
  const showNotes = hasNotes(description)

  return (
    <div className="relative flex h-auto flex-col leading-tight whitespace-normal text-white">
      <PublishDots
        eventType={EVENT_TYPES.INSTAGRAM}
        publishStatus={publishStatus}
        onCycle={(platform) => onCyclePublishStatus(event.id, platform)}
      />
      <div
        className="flex items-center gap-1 py-1 pr-8 pl-1.5 text-[11px] font-bold"
        style={{ backgroundColor: headerColor, color: headerText }}
      >
        <span className="whitespace-nowrap">
          {timeLabel}
          {version ? ` - ${version}` : ''}
          {ownerLabel ? ` - ${ownerLabel}` : ''}
        </span>
        {showNotes && <NotesIcon />}
      </div>
      <span className="px-1.5 py-1 text-[11px] font-normal whitespace-normal">{event.title}</span>
    </div>
  )
}

function PublicacaoContent({ event, timeLabel, onCyclePublishStatus }) {
  const { category, description, format: eventFormat, publishStatus } = event.extendedProps
  const formatLabel = FORMAT_LABELS[eventFormat] ?? eventFormat
  const showNotes = hasNotes(description)

  return (
    <div className="relative flex h-auto flex-col gap-0.5 p-1.5 leading-tight whitespace-normal">
      <PublishDots
        eventType={event.extendedProps.type}
        eventFormat={eventFormat}
        publishStatus={publishStatus}
        onCycle={(platform) => onCyclePublishStatus(event.id, platform)}
      />
      <div
        className={[
          'flex items-center gap-1 border-b border-white/20 pb-0.5 text-xs font-bold',
          eventFormat === FORMATS.SHORTS ? 'pr-16' : 'pr-12',
        ].join(' ')}
      >
        <span>{timeLabel}</span>
        {formatLabel && (
          <span className="inline-flex items-center gap-1 whitespace-nowrap">
            · {formatLabel}
            {showNotes && <NotesIcon />}
          </span>
        )}
        {!formatLabel && showNotes && <NotesIcon />}
      </div>
      {category && <span className="text-[10px] font-bold">{category}</span>}
      <span className="pl-1 text-[11px] font-normal whitespace-normal">{event.title}</span>
    </div>
  )
}

export default function CalendarView({
  calendarRef,
  events,
  view,
  currentDate,
  onDatesSet,
  onMoveEvent,
  onDuplicateEvent,
  onEventClick,
  onDateClick,
  onCyclePublishStatus,
}) {
  const calendarEvents = useMemo(() => toCalendarEvents(events), [events])

  const renderEventContent = useCallback(
    (arg) => {
      const { event } = arg
      const { kind, games } = event.extendedProps
      const timeLabel = formatEventTime(event.start)

      if (kind === 'game-group' && Array.isArray(games)) {
        return <GameGroupContent timeLabel={timeLabel} games={games} />
      }

      if (event.extendedProps.type === EVENT_TYPES.INSTAGRAM) {
        return (
          <InstagramContent
            event={event}
            timeLabel={timeLabel}
            onCyclePublishStatus={onCyclePublishStatus}
          />
        )
      }

      return (
        <PublicacaoContent
          event={event}
          timeLabel={timeLabel}
          onCyclePublishStatus={onCyclePublishStatus}
        />
      )
    },
    [onCyclePublishStatus],
  )

  async function handleMove(info) {
    const payload = {
      start: info.event.start,
      end: null,
    }
    const { kind, games } = info.event.extendedProps

    try {
      if (kind === 'game-group' && Array.isArray(games)) {
        await Promise.all(games.map((game) => onMoveEvent(game.id, payload)))
      } else {
        await onMoveEvent(info.event.id, payload)
      }
    } catch (error) {
      console.error(error)
      info.revert()
    }
  }

  function duplicatePayload(source, deltaMs) {
    const start = new Date(source.start.getTime() + deltaMs)
    const end = source.end ? new Date(source.end.getTime() + deltaMs) : null

    return {
      type: source.type,
      title: source.title,
      owner: source.owner ?? null,
      category: source.category ?? null,
      format: source.format ?? null,
      version: source.version ?? null,
      priority: source.priority === true,
      start,
      end,
      competition: source.competition ?? null,
      description: source.description ?? '',
      platforms: source.platforms,
      publishStatus: { ...DEFAULT_PUBLISH_STATUS },
    }
  }

  async function handleDrop(info) {
    if (!info.jsEvent?.ctrlKey) {
      await handleMove(info)
      return
    }

    const deltaMs = info.event.start.getTime() - info.oldEvent.start.getTime()
    const { kind, games } = info.oldEvent.extendedProps
    const sources =
      kind === 'game-group' && Array.isArray(games) ? games : [info.oldEvent.extendedProps]

    info.revert()

    try {
      await Promise.all(sources.map((source) => onDuplicateEvent(duplicatePayload(source, deltaMs))))
    } catch (error) {
      console.error(error)
    }
  }

  return (
    <div className="calendar-shell min-h-0 flex-1 bg-white px-2 pb-2">
      <FullCalendar
        ref={calendarRef}
        plugins={[dayGridPlugin, timeGridPlugin, interactionPlugin]}
        locales={[ptBr]}
        locale="pt-br"
        firstDay={1}
        headerToolbar={false}
        initialView={view}
        initialDate={currentDate}
        events={calendarEvents}
        editable
        eventStartEditable
        eventDurationEditable={false}
        nowIndicator
        dayMaxEvents={false}
        height="100%"
        expandRows
        displayEventTime
        eventDisplay="block"
        eventContent={renderEventContent}
        datesSet={onDatesSet}
        eventDrop={handleDrop}
        eventResize={handleMove}
        dateClick={(info) => onDateClick(info.date)}
        eventClick={(info) => {
          info.jsEvent.preventDefault()
          // Cliques nas bolinhas de estado não abrem o modal de edição.
          if (info.jsEvent.target.closest?.(`[${PUBLISH_DOT_ATTR}]`)) return
          const { kind, games } = info.event.extendedProps
          if (kind === 'game-group' && games?.length) {
            const gameId = info.jsEvent.target
              .closest?.(`[${GAME_ROW_ATTR}]`)
              ?.getAttribute(GAME_ROW_ATTR)
            onEventClick(gameId || games[0].id)
            return
          }
          onEventClick(info.event.id)
        }}
      />
    </div>
  )
}
