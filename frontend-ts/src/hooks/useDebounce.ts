import { useCallback, useEffect, useState } from 'react'

export const useDebounce = <T>(value: T, delay: number = 500): T => {
  const [debouncedValue, setDebouncedValue] = useState<T>(value)

  useEffect(() => {
    const handler = setTimeout(() => {
      setDebouncedValue(value)
    }, delay)

    return () => {
      clearTimeout(handler)
    }
  }, [value, delay])

  return debouncedValue
}

export const useDebounceCallback = <T extends (...args: any[]) => any>(
  callback: T,
  delay: number = 500
): T => {
  const [timer, setTimer] = useState<NodeJS.Timeout | null>(null)

  const debouncedCallback = useCallback(
    (...args: Parameters<T>) => {
      if (timer) {
        clearTimeout(timer)
      }
      const newTimer = setTimeout(() => {
        callback(...args)
      }, delay)
      setTimer(newTimer)
    },
    [callback, delay, timer]
  ) as T

  useEffect(() => {
    return () => {
      if (timer) {
        clearTimeout(timer)
      }
    }
  }, [timer])

  return debouncedCallback
}
