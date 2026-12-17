import { useState, useRef, useEffect, useCallback } from 'react'
import { getUsage, updatePlan } from '../api/endpoints'

export function useUsage() {
  const [usage, setUsage] = useState()
  const [error, setError] = useState('')
  const pending = useRef(null)
  const refresh = useCallback(async () => {
    pending.current?.abort()
    const controller = new AbortController()
    pending.current = controller
    try {
      const data = await getUsage(controller.signal)
      if (!controller.signal.aborted) {
        setUsage(data)
        setError('')
      }
    } catch (err) {
      if (!controller.signal.aborted) setError(err.message)
    }
  }, [])
  useEffect(() => {
    refresh()
    return () => pending.current?.abort()
  }, [refresh])
  async function changePlan(nextPlan) {
    const { plan, limit } = await updatePlan(nextPlan)
    setUsage((current) => ({ ...current, plan, limit }))
    await refresh()
  }
  return { usage, error, refresh, changePlan }
}
