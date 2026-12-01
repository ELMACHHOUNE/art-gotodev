import { useCallback, useEffect, useRef, useState } from 'react'
import { endpoints } from '../lib/api'

const ACTIVE = new Set(['queued', 'processing'])

export function useGenerationPolling(generationId, { interval = 1600, onComplete, onFail } = {}) {
  const [generation, setGeneration] = useState(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)
  const completeRef = useRef(onComplete)
  const failRef = useRef(onFail)
  const seenPending = useRef(false)
  const requestToken = useRef(0)

  useEffect(() => {
    completeRef.current = onComplete
  }, [onComplete])

  useEffect(() => {
    failRef.current = onFail
  }, [onFail])

  useEffect(() => {
    if (!generationId) {
      setGeneration(null)
      setLoading(false)
      setError(null)
      seenPending.current = false
      return undefined
    }

    let cancelled = false
    let timer = null
    let failures = 0
    const token = requestToken.current + 1
    requestToken.current = token
    seenPending.current = false
    setLoading(true)
    setError(null)

    const poll = async () => {
      try {
        const { data } = await endpoints.getGeneration(generationId)
        if (cancelled || token !== requestToken.current) return
        failures = 0
        setGeneration(data)
        setLoading(false)

        if (ACTIVE.has(data.status)) {
          seenPending.current = true
          timer = setTimeout(poll, interval)
          return
        }
        if (data.status === 'completed') {
          if (seenPending.current) completeRef.current?.(data)
          seenPending.current = false
          return
        }
        if (data.status === 'failed') {
          if (seenPending.current) failRef.current?.(data)
          seenPending.current = false
        }
      } catch (err) {
        if (cancelled || token !== requestToken.current) return
        failures += 1
        if (failures <= 2) {
          timer = setTimeout(poll, 2200)
        } else {
          setError(err)
          setLoading(false)
        }
      }
    }

    poll()

    return () => {
      cancelled = true
      if (timer) clearTimeout(timer)
    }
  }, [generationId, interval])

  const refresh = useCallback(async () => {
    if (!generationId) return null
    try {
      const { data } = await endpoints.getGeneration(generationId)
      setGeneration(data)
      setError(null)
      return data
    } catch (err) {
      setError(err)
      throw err
    }
  }, [generationId])

  return { generation, setGeneration, loading, error, refresh }
}
