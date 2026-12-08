import { useCallback, useEffect, useState } from 'react'
import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  onSnapshot,
  orderBy,
  query,
  serverTimestamp,
  updateDoc,
} from 'firebase/firestore'
import { db, EVENTS_COLLECTION } from '../lib/firebase'
import {
  DEFAULT_PLATFORMS,
  DEFAULT_PUBLISH_STATUS,
  EVENT_TYPES,
  PUBLISH_STATUS_CYCLE,
  isGamePriority,
} from '../lib/constants'

function toDate(value) {
  if (!value) return null
  if (value instanceof Date) return value
  if (typeof value.toDate === 'function') return value.toDate()
  return new Date(value)
}

function mapEvent(id, data) {
  return {
    id,
    type: data.type ?? EVENT_TYPES.PUBLICACAO,
    title: data.title ?? '',
    owner: data.owner ?? null,
    category: data.category ?? null,
    format: data.format ?? null,
    version: data.version ?? null,
    priority: isGamePriority(data),
    start: toDate(data.start),
    end: toDate(data.end),
    competition: data.competition ?? null,
    description: data.description ?? '',
    platforms: { ...DEFAULT_PLATFORMS, ...(data.platforms ?? {}) },
    publishStatus: { ...DEFAULT_PUBLISH_STATUS, ...(data.publishStatus ?? {}) },
    createdAt: toDate(data.createdAt),
    updatedAt: toDate(data.updatedAt),
  }
}

function payloadFromInput(input) {
  return {
    type: input.type,
    title: input.title?.trim() ?? '',
    owner: input.owner ?? null,
    category: input.category ?? null,
    format: input.format ?? null,
    version: input.version ?? null,
    highlightType: null,
    priority: input.priority === true,
    start: input.start,
    end: input.end ?? null,
    competition: input.competition ?? null,
    description: input.description?.trim() ?? '',
    platforms: { ...DEFAULT_PLATFORMS, ...(input.platforms ?? {}) },
    publishStatus: { ...DEFAULT_PUBLISH_STATUS, ...(input.publishStatus ?? {}) },
  }
}

export function useEvents() {
  const [events, setEvents] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  useEffect(() => {
    const eventsQuery = query(
      collection(db, EVENTS_COLLECTION),
      orderBy('start', 'asc'),
    )

    const unsubscribe = onSnapshot(
      eventsQuery,
      (snapshot) => {
        setEvents(snapshot.docs.map((item) => mapEvent(item.id, item.data())))
        setLoading(false)
        setError(null)
      },
      (snapshotError) => {
        setError(snapshotError)
        setLoading(false)
      },
    )

    return unsubscribe
  }, [])

  const createEvent = useCallback(async (input) => {
    const ref = await addDoc(collection(db, EVENTS_COLLECTION), {
      ...payloadFromInput(input),
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    })
    return ref.id
  }, [])

  const updateEvent = useCallback(async (id, input) => {
    await updateDoc(doc(db, EVENTS_COLLECTION, id), {
      ...payloadFromInput(input),
      updatedAt: serverTimestamp(),
    })
  }, [])

  const moveEvent = useCallback(async (id, { start, end }) => {
    await updateDoc(doc(db, EVENTS_COLLECTION, id), {
      start,
      end: end ?? null,
      updatedAt: serverTimestamp(),
    })
  }, [])

  /** Avança o estado de publicação de uma rede (cinza → verde → vermelho → cinza). */
  const cyclePublishStatus = useCallback(async (event, platform) => {
    const current = event.publishStatus?.[platform] ?? PUBLISH_STATUS_CYCLE[0]
    const index = PUBLISH_STATUS_CYCLE.indexOf(current)
    const next = PUBLISH_STATUS_CYCLE[(index + 1) % PUBLISH_STATUS_CYCLE.length]

    await updateDoc(doc(db, EVENTS_COLLECTION, event.id), {
      [`publishStatus.${platform}`]: next,
      updatedAt: serverTimestamp(),
    })
  }, [])

  const deleteEvent = useCallback(async (id) => {
    await deleteDoc(doc(db, EVENTS_COLLECTION, id))
  }, [])

  return {
    events,
    loading,
    error,
    createEvent,
    updateEvent,
    moveEvent,
    cyclePublishStatus,
    deleteEvent,
  }
}
