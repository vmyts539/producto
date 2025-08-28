'use client'

import React, { useEffect, useRef, useState, useCallback } from 'react'
import { X, Bell } from 'lucide-react'
import styles from './NotificationSound.module.css'

interface NotificationSoundProps {
  isPlaying: boolean
  onDismiss: () => void
  blockName: string
  nextBlockName?: string
  blockType?: 'work' | 'break' | 'lunch' | 'retrospective'
  nextBlockType?: 'work' | 'break' | 'lunch' | 'retrospective'
}

export function NotificationSound({
  isPlaying,
  onDismiss,
  blockName,
  nextBlockName,
  blockType,
  nextBlockType
}: NotificationSoundProps) {
  const audioRef = useRef<HTMLAudioElement | null>(null)
  const [showNotification, setShowNotification] = useState(false)
  const timeoutRef = useRef<NodeJS.Timeout | null>(null)

  const handleDismiss = useCallback(() => {
    // Stop the sound
    if (audioRef.current) {
      audioRef.current.pause()
      audioRef.current.currentTime = 0
    }

    setShowNotification(false)
    onDismiss()
  }, [onDismiss])

  const playNotificationSound = useCallback(() => {
    try {
      // Create audio element if it doesn't exist
      if (!audioRef.current) {
        audioRef.current = new Audio('/mission-success.mp3')
        audioRef.current.volume = 0.7 // Adjust volume as needed
      }

      // Reset and play
      audioRef.current.currentTime = 0
      audioRef.current.play().catch(err => {
        console.error('Failed to play notification sound:', err)
      })

      // Stop after the audio ends or after 10 seconds max
      audioRef.current.onended = () => {
        handleDismiss()
      }
    } catch (err) {
      console.error('Failed to play notification sound:', err)
    }
  }, [handleDismiss])

  useEffect(() => {
    if (isPlaying) {
      setShowNotification(true)
      playNotificationSound()

      // Auto dismiss after 10 seconds as backup (in case audio is longer)
      timeoutRef.current = setTimeout(() => {
        handleDismiss()
      }, 10000)
    }

    return () => {
      if (timeoutRef.current) {
        clearTimeout(timeoutRef.current)
      }
      // Cleanup audio on unmount
      if (audioRef.current) {
        audioRef.current.pause()
        audioRef.current = null
      }
    }
  }, [isPlaying, handleDismiss, playNotificationSound])


  if (!showNotification) return null

  return (
    <div className={styles.notificationContainer}>
      <div className={styles.notification}>
        <div className={styles.notificationIcon}>
          <Bell size={20} />
        </div>
        <div className={styles.notificationContent}>
          <div className={styles.notificationTitle}>
            {blockType === 'work' ? 'Great Work!' :
              blockType === 'break' ? 'Break Over!' :
                blockType === 'lunch' ? 'Lunch Break Over!' : 'Block Complete!'}
          </div>
          <div className={styles.notificationMessage}>
            {blockType === 'work' && nextBlockType === 'break' ?
              'Good job! Time for a short break.' :
              blockType === 'work' && nextBlockType === 'lunch' ?
                'Excellent work! Time for lunch.' :
                blockType === 'break' && nextBlockType === 'work' ?
                  'The break is over. Time to get back to work!' :
                  blockType === 'lunch' && nextBlockType === 'work' ?
                    'Lunch is over. Let\'s get back to work!' :
                    `${blockName} has ended. Time for ${nextBlockName || 'the next block'}.`}
          </div>
        </div>
        <button
          className={styles.dismissButton}
          onClick={handleDismiss}
        >
          <X size={18} />
        </button>
      </div>
    </div>
  )
}
