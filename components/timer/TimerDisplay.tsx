'use client'

import React, { useEffect } from 'react'
import { useTimer } from '@/hooks/useTimer'
import { Check, Play, Pause, RotateCcw, SkipForward, Monitor, Coffee, Utensils, FileText, Clock } from 'lucide-react'
import styles from './TimerDisplay.module.css'

export function TimerDisplay() {
  const { 
    currentBlock, 
    formattedTime, 
    progress,
    isRunning,
    isPaused,
    startTimer,
    pauseTimer,
    resumeTimer,
    stopTimer,
    nextBlock,
    markBlockComplete,
    syncWithRealTime,
    blockIndex,
    completedBlocks
  } = useTimer()

  // Sync with real time on mount and every minute
  useEffect(() => {
    syncWithRealTime()
    const interval = setInterval(() => {
      syncWithRealTime()
    }, 60000) // Check every minute
    
    return () => clearInterval(interval)
  }, [syncWithRealTime])

  const getBlockColor = () => {
    if (!currentBlock) return 'var(--primary)'
    switch (currentBlock.type) {
      case 'work': return 'var(--primary)'
      case 'break': return 'var(--success)'
      case 'lunch': return 'var(--warning)'
      case 'retrospective': return 'var(--secondary)'
      default: return 'var(--primary)'
    }
  }

  const isCurrentBlockCompleted = completedBlocks.some(
    cb => cb.blockIndex === blockIndex && 
    isSameDay(cb.completedAt, new Date())
  )

  const getCurrentTimeStatus = () => {
    const now = new Date()
    const currentHour = now.getHours()
    const currentMinute = now.getMinutes()
    const timeString = `${currentHour.toString().padStart(2, '0')}:${currentMinute.toString().padStart(2, '0')}`
    
    return timeString
  }

  return (
    <div className={styles.timerContainer}>
      <div className={styles.timerCard}>
        <div className={styles.timerHeader}>
          <div className={styles.currentTime}>
            Current Time: {getCurrentTimeStatus()}
          </div>
          <span className={styles.blockIcon}>
            {currentBlock?.type === 'work' ? <Monitor size={32} /> : 
             currentBlock?.type === 'break' ? <Coffee size={32} /> :
             currentBlock?.type === 'lunch' ? <Utensils size={32} /> :
             currentBlock?.type === 'retrospective' ? <FileText size={32} /> : <Clock size={32} />}
          </span>
          <h2 className={styles.blockName}>
            {currentBlock?.name || 'No block scheduled'}
          </h2>
          {isCurrentBlockCompleted && (
            <div className={styles.completedBadge}>
              <Check size={16} /> Completed
            </div>
          )}
        </div>

        <div className={styles.timerDisplay}>
          <div 
            className={styles.progressRing}
            style={{ '--progress': `${progress}%`, '--color': getBlockColor() } as React.CSSProperties}
          >
            <div className={styles.progressRingInner}>
              <div className={styles.time}>{formattedTime}</div>
              <div className={styles.blockTypeLabel}>
                {currentBlock?.type.toUpperCase()}
              </div>
            </div>
          </div>
        </div>

        <div className={styles.controls}>
          {!isRunning && !isPaused && !currentBlock && (
            <button 
              className={`btn btn-primary ${styles.controlBtn}`}
              onClick={startTimer}
              disabled={!currentBlock}
            >
              <Play size={18} /> Start Day
            </button>
          )}

          {currentBlock && !isCurrentBlockCompleted && (
            <button 
              className={`btn btn-primary ${styles.controlBtn}`}
              onClick={() => markBlockComplete(blockIndex)}
            >
              <Check size={18} /> Mark Complete
            </button>
          )}
          
          {isRunning && !isPaused && (
            <>
              <button 
                className={`btn btn-secondary ${styles.controlBtn}`}
                onClick={pauseTimer}
              >
                <Pause size={18} /> Pause
              </button>
            </>
          )}
          
          {isPaused && (
            <>
              <button 
                className={`btn btn-primary ${styles.controlBtn}`}
                onClick={resumeTimer}
              >
                <Play size={18} /> Resume
              </button>
            </>
          )}

          {currentBlock && (
            <button 
              className={`btn btn-ghost ${styles.controlBtn}`}
              onClick={nextBlock}
            >
              <SkipForward size={18} /> Skip
            </button>
          )}

          <button 
            className={`btn btn-ghost ${styles.controlBtn}`}
            onClick={syncWithRealTime}
            title="Sync with current time"
          >
            <RotateCcw size={18} /> Sync
          </button>
        </div>

        {currentBlock && (
          <div className={styles.blockInfo}>
            <p className={styles.duration}>
              Block #{blockIndex + 1} · Duration: {currentBlock.duration} minutes
            </p>
            <div 
              className={styles.progressBar}
              style={{ '--progress': `${progress}%`, '--color': getBlockColor() } as React.CSSProperties}
            >
              <div className={styles.progressBarFill} />
            </div>
            <p className={styles.statusText}>
              {isRunning ? 'In Progress' : 
               isCurrentBlockCompleted ? 'Completed' :
               isPaused ? 'Paused' : 'Not Started'}
            </p>
          </div>
        )}
      </div>
    </div>
  )
}

function isSameDay(date1: Date, date2: Date): boolean {
  return date1.getFullYear() === date2.getFullYear() &&
         date1.getMonth() === date2.getMonth() &&
         date1.getDate() === date2.getDate()
}