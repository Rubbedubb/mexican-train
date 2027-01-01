import { useState, useEffect, useCallback, useRef, type SetStateAction } from 'react'

const unavailable = () => window.dispatchEvent(new Event('storage-unavailable'))

export function useStored<T>(key: string, initial: T) {
  const id = 'mt:' + key
  const read = () => {
    try {
      const value = localStorage.getItem(id)
      return value == null ? initial : JSON.parse(value) as T
    } catch {
      queueMicrotask(unavailable)
      return initial
    }
  }
  const [value, setValue] = useState<T>(read)
  const ref = useRef(value)
  const save = useCallback((update: SetStateAction<T>) => {
    const next = update instanceof Function ? update(ref.current) : update
    ref.current = next
    setValue(next)
    try {
      if (next === null) localStorage.removeItem(id)
      else localStorage.setItem(id, JSON.stringify(next))
    } catch { unavailable() }
  }, [id])
  useEffect(() => {
    const sync = (event: StorageEvent) => {
      if (event.key === id || event.key === null) {
        ref.current = read()
        setValue(ref.current)
      }
    }
    window.addEventListener('storage', sync)
    return () => window.removeEventListener('storage', sync)
  }, [id])
  return [value, save] as const
}
