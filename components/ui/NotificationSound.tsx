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
  const audioRef = useRef<HTMLAudioElement>(null)
  const [showNotification, setShowNotification] = useState(false)
  const timeoutRef = useRef<NodeJS.Timeout | null>(null)

  const handleDismiss = useCallback(() => {
    if (audioRef.current) {
      audioRef.current.pause()
      audioRef.current.currentTime = 0
    }
    setShowNotification(false)
    onDismiss()
  }, [onDismiss])

  useEffect(() => {
    if (isPlaying) {
      setShowNotification(true)
      
      // Play sound
      if (audioRef.current) {
        audioRef.current.currentTime = 0
        audioRef.current.volume = 0.5
        audioRef.current.play().catch(err => {
          console.log('Audio play failed:', err)
        })
      }

      // Auto dismiss after 5 seconds
      timeoutRef.current = setTimeout(() => {
        handleDismiss()
      }, 5000)
    }

    return () => {
      if (timeoutRef.current) {
        clearTimeout(timeoutRef.current)
      }
    }
  }, [isPlaying, handleDismiss])

  // Base64 encoded simple notification sound (a pleasant chime)
  const audioData = "data:audio/wav;base64,UklGRjQFAABXQVZFZm10IBAAAAABAAEARKwAAIhYAQACABAAZGF0YRAFAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA/v8GAP//CgD+/wYA//8KAP7/BgD//woA/v8GAP//CgD+/wYA//8KAP7/BgD//woA/v8GAP//CgD+/wYA//8KAP7/BgD//woA/v8GAP//CgD+/wYA//8KAP7/BgD//woA/v8GAP//CgD+/wYA//8KAP7/BgD//woA/v8GAP//CgD+/wYA//8KAP7/BgD//woA/v8GAP//CgD+/wYA//8KAP7/BgD//woA"

  if (!showNotification) return null

  return (
    <>
      <audio 
        ref={audioRef} 
        src={audioData}
        loop
      />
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
    </>
  )
}