'use client'

import { useEffect, useRef } from 'react'
import { useTimerStore } from '@/stores/timerStore'

export function useTimer() {
  const intervalRef = useRef<NodeJS.Timeout | null>(null)
  const store = useTimerStore()

  useEffect(() => {
    if (store.isRunning && !store.isPaused) {
      intervalRef.current = setInterval(() => {
        store.tick()
      }, 1000)
    } else {
      if (intervalRef.current) {
        clearInterval(intervalRef.current)
        intervalRef.current = null
      }
    }

    return () => {
      if (intervalRef.current) {
        clearInterval(intervalRef.current)
      }
    }
  }, [store.isRunning, store.isPaused, store])

  return {
    ...store,
    formattedTime: formatTime(store.timeRemaining),
    progress: store.currentBlock 
      ? ((store.currentBlock.duration * 60 - store.timeRemaining) / (store.currentBlock.duration * 60)) * 100
      : 0
  }
}

function formatTime(seconds: number): string {
  const hours = Math.floor(seconds / 3600)
  const minutes = Math.floor((seconds % 3600) / 60)
  const secs = seconds % 60

  if (hours > 0) {
    return `${hours.toString().padStart(2, '0')}:${minutes.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`
  }
  return `${minutes.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`
}