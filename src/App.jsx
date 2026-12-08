import { useMemo, useRef, useState } from 'react'
import { isSameDay, isSameMonth } from 'date-fns'
import TopBar from './components/layout/TopBar'
import Sidebar from './components/layout/Sidebar'
import CalendarView from './components/calendar/CalendarView'
import EventModal from './components/modal/EventModal'
import { useEvents } from './hooks/useEvents'
import {
  EVENT_TYPES,
  EVENT_TYPE_OPTIONS,
  FORMAT_OPTIONS,
  GAME_CATEGORY_OPTIONS,
} from './lib/constants'
import { ALL_CREATORS, filterEvents } from './lib/filters'

const ALL_TYPES = EVENT_TYPE_OPTIONS.map((option) => option.value)
const ALL_FORMATS = FORMAT_OPTIONS.map((option) => option.value)
const ALL_GAME_CATEGORIES = GAME_CATEGORY_OPTIONS.map((option) => option.value)

function toggleValue(list, value) {
  return list.includes(value)
    ? list.filter((item) => item !== value)
    : [...list, value]
}

export default function App() {
  const calendarRef = useRef(null)
  const {
    events,
    loading,
    error,
    createEvent,
    updateEvent,
    moveEvent,
    cyclePublishStatus,
    deleteEvent,
  } = useEvents()
  const [view, setView] = useState('dayGridWeek')
  const [currentDate, setCurrentDate] = useState(() => new Date())
  const [displayedMonth, setDisplayedMonth] = useState(() => new Date())
  const [selectedCreators, setSelectedCreators] = useState(ALL_CREATORS)
  const [selectedTypes, setSelectedTypes] = useState([EVENT_TYPES.PUBLICACAO])
  const [selectedFormats, setSelectedFormats] = useState(ALL_FORMATS)
  const [selectedGameCategories, setSelectedGameCategories] =
    useState(ALL_GAME_CATEGORIES)
  const [modal, setModal] = useState(null)

  const visibleEvents = useMemo(
    () =>
      filterEvents(events, {
        creators: selectedCreators,
        types: selectedTypes,
        formats: selectedFormats,
        gameCategories: selectedGameCategories,
      }),
    [events, selectedCreators, selectedTypes, selectedFormats, selectedGameCategories],
  )

  const filters = {
    selectedCreators,
    selectedTypes,
    selectedFormats,
    selectedGameCategories,
    onToggleCreator: (value) =>
      setSelectedCreators((current) => toggleValue(current, value)),
    // "Todos" marca ou desmarca os três criadores de uma vez.
    onToggleAllCreators: (checked) => setSelectedCreators(checked ? ALL_CREATORS : []),
    onToggleAllTypes: (checked) => {
      setSelectedTypes(checked ? ALL_TYPES : [])
      // Publicações é a agenda-mãe: ligá-la repõe os formatos; desligá-la fecha-os.
      if (checked || selectedTypes.includes(EVENT_TYPES.PUBLICACAO)) {
        setSelectedFormats(checked ? ALL_FORMATS : [])
      }
    },
    onToggleType: (value) => {
      setSelectedTypes((current) => toggleValue(current, value))
      if (value !== EVENT_TYPES.PUBLICACAO) return
      setSelectedFormats(selectedTypes.includes(EVENT_TYPES.PUBLICACAO) ? [] : ALL_FORMATS)
    },
    onToggleAllFormats: (checked) => setSelectedFormats(checked ? ALL_FORMATS : []),
    onToggleFormat: (value) =>
      setSelectedFormats((current) => toggleValue(current, value)),
    onToggleAllGameCategories: (checked) =>
      setSelectedGameCategories(checked ? ALL_GAME_CATEGORIES : []),
    onToggleGameCategory: (value) =>
      setSelectedGameCategories((current) => toggleValue(current, value)),
  }

  function getApi() {
    return calendarRef.current?.getApi()
  }

  function handleToday() {
    getApi()?.today()
  }

  function handlePrev() {
    getApi()?.prev()
  }

  function handleNext() {
    getApi()?.next()
  }

  function handleViewChange(nextView) {
    setView(nextView)
    getApi()?.changeView(nextView)
  }

  function handleSelectDate(date) {
    setCurrentDate(date)
    setDisplayedMonth(date)
    getApi()?.gotoDate(date)
  }

  function handleDatesSet(dateInfo) {
    const nextDate = dateInfo.view.currentStart
    setCurrentDate((current) => (isSameDay(current, nextDate) ? current : nextDate))
    setDisplayedMonth((current) => (isSameMonth(current, nextDate) ? current : nextDate))
  }

  function handleCreate() {
    setModal({ mode: 'create', event: null, presetDate: new Date(), blankTime: false })
  }

  /** Clique num espaço em branco do calendário: data pré-preenchida, hora vazia. */
  function handleDateClick(date) {
    setModal({ mode: 'create', event: null, presetDate: date, blankTime: true })
  }

  function handleEventClick(eventId) {
    const selected = events.find((item) => item.id === eventId)
    if (selected) setModal({ mode: 'edit', event: selected, presetDate: selected.start })
  }

  async function handleCyclePublishStatus(eventId, platform) {
    const selected = events.find((item) => item.id === eventId)
    if (!selected) return
    try {
      await cyclePublishStatus(selected, platform)
    } catch (statusError) {
      console.error(statusError)
    }
  }

  return (
    <div className="flex h-dvh flex-col bg-white text-slate-800">
      <TopBar
        currentDate={currentDate}
        view={view}
        onToday={handleToday}
        onPrev={handlePrev}
        onNext={handleNext}
        onViewChange={handleViewChange}
      />

      <div className="flex min-h-0 flex-1">
        <Sidebar
          currentDate={currentDate}
          displayedMonth={displayedMonth}
          onDisplayedMonthChange={setDisplayedMonth}
          onSelectDate={handleSelectDate}
          filters={filters}
          onCreate={handleCreate}
        />

        <main className="relative flex min-h-0 min-w-0 flex-1 flex-col">
          {error && (
            <p className="border-b border-red-200 bg-red-50 px-4 py-2 text-sm text-red-700">
              Não foi possível ligar ao Firestore: {error.message}
            </p>
          )}
          {loading && (
            <p className="absolute right-4 top-3 z-10 text-xs text-slate-400">
              A sincronizar…
            </p>
          )}
          <CalendarView
            calendarRef={calendarRef}
            events={visibleEvents}
            view={view}
            currentDate={currentDate}
            onDatesSet={handleDatesSet}
            onMoveEvent={moveEvent}
            onDuplicateEvent={createEvent}
            onEventClick={handleEventClick}
            onDateClick={handleDateClick}
            onCyclePublishStatus={handleCyclePublishStatus}
          />
        </main>
      </div>

      {modal && (
        <EventModal
          mode={modal.mode}
          event={modal.event}
          presetDate={modal.presetDate}
          blankTime={modal.blankTime}
          onClose={() => setModal(null)}
          onCreate={createEvent}
          onUpdate={updateEvent}
          onDelete={deleteEvent}
        />
      )}
    </div>
  )
}
