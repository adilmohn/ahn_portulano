/* ATLAS — data hook. Reads the curated records from the backend and falls back
   to the seed dataset, so the public screens always render. */
import { useCallback, useEffect, useState } from 'react'
import { loadAtlasData, seedData, type AtlasData } from './points'

export interface AtlasDataState extends AtlasData {
  loading: boolean
  error: boolean
  reload: () => void
}

export const useAtlasData = (): AtlasDataState => {
  const [data, setData] = useState<AtlasData>(seedData)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(false)
  const [nonce, setNonce] = useState(0)

  const reload = useCallback(() => setNonce((value) => value + 1), [])

  useEffect(() => {
    let active = true
    setLoading(true)
    setError(false)

    loadAtlasData()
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
