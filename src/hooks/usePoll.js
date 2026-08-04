import { useEffect, useRef, useState } from 'react'

/**
 * Generic polling hook.
 * Re-runs the effect (and resets loading) whenever `key` changes.
 * First call per key shows loading; subsequent interval calls are silent.
 * fetchFn(signal) should throw on HTTP error so error state is set.
 */
export function usePoll(fetchFn, intervalMs, key) {
  const [data, setData] = useState(null)
  const [loading, setLoading] = useState(!!key)
  const [error, setError] = useState(null)
  const fnRef = useRef(fetchFn)
  fnRef.current = fetchFn

  useEffect(() => {
    if (!key) {
      setData(null)
      setLoading(false)
      setError(null)
      return
    }

    const controller = new AbortController()
    let isFirst = true

    const run = async () => {
      const silent = !isFirst
      isFirst = false
      if (!silent) setLoading(true)
      try {
        const result = await fnRef.current(controller.signal)
        if (controller.signal.aborted) return
        setData(result)
        setError(null)
      } catch (e) {
        if (controller.signal.aborted || e.name === 'AbortError') return
        setError(e.message)
      } finally {
        if (!silent) setLoading(false)
      }
    }

    run()
    const id = setInterval(run, intervalMs)
    return () => {
      controller.abort()
      clearInterval(id)
    }
  }, [key, intervalMs]) // eslint-disable-line react-hooks/exhaustive-deps

  return { data, loading, error }
}
