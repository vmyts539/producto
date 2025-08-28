'use client'

import React, { useEffect } from 'react'
import { useTimer } from '@/hooks/useTimer'
import { Clock } from 'lucide-react'
import styles from './CompactTimer.module.css'

export function CompactTimer() {
  const {
    currentBlock,
    formattedTime,
    progress,
    syncWithRealTime,
    isRunning,
    isPaused,
    tick,
  } = useTimer()

  // Initial sync with real time on mount and periodic sync every 5 seconds
  useEffect(() => {
    syncWithRealTime()
    
    // Sync every 5 seconds to ensure accurate time display
    const syncInterval = setInterval(() => {
      syncWithRealTime()
    }, 5000)
    
    return () => clearInterval(syncInterval)
  }, [syncWithRealTime])
  
  // Tick every second when running - this handles countdown and notifications
  useEffect(() => {
    let tickInterval: NodeJS.Timeout | null = null
    if (isRunning && !isPaused) {
      tickInterval = setInterval(() => {
        tick()
      }, 1000)
    }
    return () => {
      if (tickInterval) clearInterval(tickInterval)
    }
  }, [isRunning, isPaused, tick])

  const getBlockColor = () => {
    if (!currentBlock) return 'var(--text-muted)'
    switch (currentBlock.type) {
      case 'work': return 'var(--primary)'
      case 'break': return 'var(--success)'
      case 'lunch': return 'var(--warning)'
      case 'retrospective': return 'var(--secondary)'
      default: return 'var(--primary)'
    }
  }

  const circumference = 2 * Math.PI * 70 // radius = 70

  const getCurrentTime = () => {
    const now = new Date()
    return `${now.getHours().toString().padStart(2, '0')}:${now.getMinutes().toString().padStart(2, '0')}`
  }

  return (
    <div className={styles.timerContainer}>
      <div className={styles.timerCard}>
        <div className={styles.topSection}>
          <div className={styles.currentTimeLabel}>
            <Clock size={14} />
            <span>{getCurrentTime()}</span>
          </div>
          <div className={styles.blockLabel}>
            {currentBlock ? 'Current Block' : 'Outside Schedule'}
          </div>
          <div className={styles.timeDisplay}>{formattedTime}</div>
          <div className={styles.blockName}>
            {currentBlock?.name || 'No Active Block'}
          </div>
        </div>

        <div className={styles.bottomSection}>
          <svg className={styles.progressCircle} viewBox="0 0 160 160">
            {/* Background circle */}
            <circle
              cx="80"
              cy="80"
              r="70"
              fill="none"
              stroke="var(--border)"
              strokeWidth="12"
            />
            {/* Progress circle */}
            <circle
              cx="80"
              cy="80"
              r="70"
              fill="none"
              stroke={getBlockColor()}
              strokeWidth="12"
              strokeLinecap="round"
              strokeDasharray={circumference}
              strokeDashoffset={circumference - (progress / 100) * circumference}
              transform="rotate(-90 80 80)"
              style={{
                transition: 'stroke-dashoffset 1s linear',
              }}
            />
            {/* Center content */}
            <text 
              x="80" 
              y="85" 
              textAnchor="middle" 
              className={styles.progressPercentage}
              fill={getBlockColor()}
            >
              {Math.round(progress)}%
            </text>
            <text 
              x="80" 
              y="100" 
              textAnchor="middle" 
              className={styles.progressLabel}
              fill="var(--text-secondary)"
            >
              {currentBlock?.type?.toUpperCase() || 'WAITING'}
            </text>
          </svg>
        </div>
      </div>
    </div>
  )
}