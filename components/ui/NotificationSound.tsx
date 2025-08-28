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
      
      // Create an alternating two-tone alarm sound (like emergency sirens)
      const frequency1 = 800 // Lower tone
      const frequency2 = 1200 // Higher tone
      const alternateInterval = 0.3 // Switch tones every 300ms
      const volume = 0.5 // Louder than before (was 0.3)
      
      for (let i = 0; i < bufferSize; i++) {
        const time = i / sampleRate
        const currentInterval = Math.floor(time / alternateInterval)
        const isHighTone = currentInterval % 2 === 1
        const frequency = isHighTone ? frequency2 : frequency1
        
        // Generate continuous sine wave with alternating frequency
        let sample = Math.sin(2 * Math.PI * frequency * time) * volume
        
        // Add a second harmonic for richer sound
        sample += Math.sin(2 * Math.PI * frequency * 2 * time) * (volume * 0.3)
        
        // Add slight tremolo effect for urgency
        const tremolo = 1 + Math.sin(2 * Math.PI * 8 * time) * 0.1
        sample *= tremolo
        
        // Smooth transitions between frequencies
        const transitionTime = 0.01 // 10ms transition
        const timeInInterval = time % alternateInterval
        if (timeInInterval < transitionTime) {
          const fadeIn = timeInInterval / transitionTime
          sample *= fadeIn
        } else if (timeInInterval > alternateInterval - transitionTime) {
          const fadeOut = (alternateInterval - timeInInterval) / transitionTime
          sample *= fadeOut
        }
        
        channel[i] = sample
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