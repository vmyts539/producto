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
  const audioContextRef = useRef<AudioContext | null>(null)
  const sourceNodeRef = useRef<AudioBufferSourceNode | null>(null)
  const [showNotification, setShowNotification] = useState(false)
  const timeoutRef = useRef<NodeJS.Timeout | null>(null)

  const handleDismiss = useCallback(() => {
    // Stop the sound
    if (sourceNodeRef.current) {
      try {
        sourceNodeRef.current.stop()
      } catch {
        // Already stopped
      }
      sourceNodeRef.current = null
    }
    
    // Close audio context
    if (audioContextRef.current) {
      audioContextRef.current.close()
      audioContextRef.current = null
    }
    
    setShowNotification(false)
    onDismiss()
  }, [onDismiss])

  const playNotificationSound = useCallback(() => {
    try {
      // Create audio context
      audioContextRef.current = new ((window as typeof window & { webkitAudioContext?: typeof AudioContext }).AudioContext || (window as typeof window & { webkitAudioContext?: typeof AudioContext }).webkitAudioContext!)()
      const audioContext = audioContextRef.current
      
      // Create the notification sound buffer
      const duration = 5 // 5 seconds total
      const sampleRate = audioContext.sampleRate
      const bufferSize = sampleRate * duration
      const buffer = audioContext.createBuffer(1, bufferSize, sampleRate)
      const channel = buffer.getChannelData(0)
      
      // Create a pattern of beeps (3 beeps per second)
      const beepFrequency = 880 // A5 note
      const beepDuration = 0.1 // 100ms per beep
      const beepInterval = 0.333 // 3 beeps per second
      
      for (let i = 0; i < bufferSize; i++) {
        const time = i / sampleRate
        const timeInBeep = time % beepInterval
        
        if (timeInBeep < beepDuration) {
          // Generate sine wave for beep
          channel[i] = Math.sin(2 * Math.PI * beepFrequency * time) * 0.3
          // Add envelope for smoother sound
          const envelope = Math.min(1, timeInBeep * 20) * Math.min(1, (beepDuration - timeInBeep) * 20)
          channel[i] *= envelope
        } else {
          channel[i] = 0
        }
      }
      
      // Create and play the source
      sourceNodeRef.current = audioContext.createBufferSource()
      sourceNodeRef.current.buffer = buffer
      sourceNodeRef.current.connect(audioContext.destination)
      sourceNodeRef.current.start(0)
      
      // Stop after 5 seconds
      sourceNodeRef.current.onended = () => {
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

      // Auto dismiss after 5 seconds as backup
      timeoutRef.current = setTimeout(() => {
        handleDismiss()
      }, 5000)
    }

    return () => {
      if (timeoutRef.current) {
        clearTimeout(timeoutRef.current)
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