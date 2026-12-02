/* PORTULANO — data hook. Reads the curated records from the backend and falls back
   to the seed dataset, so the public screens always render. */
import { useCallback, useEffect, useState } from 'react'
import { loadPortulanoData, seedData, type PortulanoData } from './points'

export interface PortulanoDataState extends PortulanoData {
  loading: boolean
  error: boolean
  reload: () => void
}

export const usePortulanoData = (): PortulanoDataState => {
  const [data, setData] = useState<PortulanoData>(seedData)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(false)
  const [nonce, setNonce] = useState(0)

  const reload = useCallback(() => setNonce((value) => value + 1), [])

  useEffect(() => {
    let active = true
    setLoading(true)
    setError(false)

    loadPortulanoData()
      .then((loaded) => {
        if (!active) return
        setData(loaded)
        setError(loaded.origin === 'seed')
      })
      .catch(() => {
        if (!active) return
        setData(seedData)
        setError(true)
      })
      .finally(() => {
        if (active) setLoading(false)
      })

    return () => {
      active = false
    }
  }, [nonce])

  return { ...data, loading, error, reload }
}
