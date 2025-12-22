'use client'

import { useEffect, useState } from 'react'
import { CompactTimer } from '@/components/timer/CompactTimer'
import { WorkdayProgress } from '@/components/timer/WorkdayProgress'
import { NotificationSound } from '@/components/ui/NotificationSound'
import { useTimerStore } from '@/stores/timerStore'
import { DEFAULT_SCHEDULE } from '@/config/site'
import { BarChart3, Clock, Coffee, Flame, Monitor, Utensils, FileText, Check, CheckCircle } from 'lucide-react'
import styles from './page.module.css'

export default function Home() {
  const setSchedule = useTimerStore(state => state.setSchedule)
  const schedule = useTimerStore(state => state.schedule)
  const shouldNotify = useTimerStore(state => state.shouldNotify)
  const setShouldNotify = useTimerStore(state => state.setShouldNotify)
  const completedBlocks = useTimerStore(state => state.completedBlocks)
  const previousBlock = useTimerStore(state => state.previousBlock)
  const nextBlockData = useTimerStore(state => state.nextBlockData)
  const [isClient, setIsClient] = useState(false)
  const [audioEnabled, setAudioEnabled] = useState(false)

  useEffect(() => {
    setIsClient(true)
    // Initialize with default schedule if none exists
    if (!schedule) {
      setSchedule({
        ...DEFAULT_SCHEDULE,
        id: 'default',
        userId: 'user1'
      })
    }
  }, [schedule, setSchedule])

  const enableAudio = () => {
    // Create and immediately play/pause a silent audio to unlock autoplay
    const audio = new Audio('/mission-success.mp3')
    audio.volume = 0
    audio.play().then(() => {
      audio.pause()
      audio.currentTime = 0
      audio.volume = 0.7
      setAudioEnabled(true)
    }).catch(err => {
      console.error('Failed to enable audio:', err)
    })
  }

  const getTodayStats = () => {
    const today = new Date()
    
    // Calculate completed work blocks today
    const completedToday = completedBlocks.filter(cb => {
      const completedDate = new Date(cb.completedAt)
      return isSameDay(completedDate, today) && 
             DEFAULT_SCHEDULE.blocks[cb.blockIndex]?.type === 'work'
    }).length
    
    // Calculate total focus time (completed work blocks * 60 minutes)
    const focusMinutes = completedToday * 60
    const focusHours = Math.floor(focusMinutes / 60)
    const focusMins = focusMinutes % 60
    
    // Calculate break time taken (completed breaks and lunch * their duration)
    const completedBreaks = completedBlocks.filter(cb => {
      const completedDate = new Date(cb.completedAt)
      const blockType = DEFAULT_SCHEDULE.blocks[cb.blockIndex]?.type
      return isSameDay(completedDate, today) && 
             (blockType === 'break' || blockType === 'lunch')
    })
    
    let breakMinutes = 0
    completedBreaks.forEach(cb => {
      breakMinutes += DEFAULT_SCHEDULE.blocks[cb.blockIndex]?.duration || 0
    })
    const breakHours = Math.floor(breakMinutes / 60)
    const breakMins = breakMinutes % 60
    
    // Calculate current streak
    let streak = 0
    const now = new Date()
    for (let i = 0; i < 30; i++) { // Check last 30 days
      const checkDate = new Date(now)
      checkDate.setDate(checkDate.getDate() - i)
      
      const hasCompletedWork = completedBlocks.some(cb => {
        const completedDate = new Date(cb.completedAt)
        return isSameDay(completedDate, checkDate) && 
               DEFAULT_SCHEDULE.blocks[cb.blockIndex]?.type === 'work'
      })
      
      if (hasCompletedWork) {
        streak++
      } else if (i > 0) { // Don't break on today if no completions yet
        break
      }
    }
    
    return {
      date: today.toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' }),
      completedBlocks: completedToday,
      totalBlocks: DEFAULT_SCHEDULE.blocks.filter(b => b.type === 'work').length,
      focusTime: `${focusHours}h ${focusMins}m`,
      breakTime: `${breakHours}h ${breakMins}m`,
      streak
    }
  }

  const stats = isClient ? getTodayStats() : {
    date: new Date().toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' }),
    completedBlocks: 0,
    totalBlocks: DEFAULT_SCHEDULE.blocks.filter(b => b.type === 'work').length,
    focusTime: '0h 0m',
    breakTime: '0h 0m',
    streak: 0
  }

  // Test notification sound (remove after testing)
  const [testSound, setTestSound] = useState(false)

  return (
    <div className={styles.dashboard}>
      <NotificationSound 
        isPlaying={shouldNotify || testSound}
        onDismiss={() => {
          setShouldNotify(false)
          setTestSound(false)
        }}
        blockName={previousBlock?.name || 'Work Block'}
        nextBlockName={nextBlockData?.name || 'Break'}
        blockType={previousBlock?.type || 'work'}
        nextBlockType={nextBlockData?.type || 'break'}
      />
      <div className={styles.header}>
        <div>
          <h1 className={styles.title}>
            Welcome back! 
          </h1>
          <p className={styles.subtitle}>
            {stats.date} · Ready to be productive?
          </p>
        </div>
        {/* Test buttons - remove after testing */}
        <div style={{ display: 'flex', gap: '10px' }}>
          {!audioEnabled && (
            <button 
              onClick={enableAudio}
              style={{
                padding: '8px 16px',
                backgroundColor: '#10b981',
                color: 'white',
                border: 'none',
                borderRadius: '4px',
                cursor: 'pointer'
              }}
            >
              Enable Sound Notifications
            </button>
          )}
          <button 
            onClick={() => setTestSound(true)}
            style={{
              padding: '8px 16px',
              backgroundColor: '#8b5cf6',
              color: 'white',
              border: 'none',
              borderRadius: '4px',
              cursor: 'pointer'
            }}
          >
            Test Sound (5s)
          </button>
          <button 
            onClick={() => {
              // Force a block transition by setting time to 0
              const store = useTimerStore.getState()
              store.setTimeRemaining(0)
              store.tick()
            }}
            style={{
              padding: '8px 16px',
              backgroundColor: '#ef4444',
              color: 'white',
              border: 'none',
              borderRadius: '4px',
              cursor: 'pointer'
            }}
          >
            Force Block End
          </button>
        </div>
      </div>

      <div className={styles.statsGrid}>
        <div className={styles.statCard}>
          <div className={styles.statIcon}>
            <BarChart3 size={24} />
          </div>
          <div className={styles.statContent}>
            <div className={styles.statValue}>
              {stats.completedBlocks}/{stats.totalBlocks}
            </div>
            <div className={styles.statLabel}>Blocks Completed</div>
          </div>
        </div>

        <div className={styles.statCard}>
          <div className={styles.statIcon}>
            <Clock size={24} />
          </div>
          <div className={styles.statContent}>
            <div className={styles.statValue}>{stats.focusTime}</div>
            <div className={styles.statLabel}>Focus Time</div>
          </div>
        </div>

        <div className={styles.statCard}>
          <div className={styles.statIcon}>
            <Coffee size={24} />
          </div>
          <div className={styles.statContent}>
            <div className={styles.statValue}>{stats.breakTime}</div>
            <div className={styles.statLabel}>Break Time</div>
          </div>
        </div>

        <div className={styles.statCard}>
          <div className={styles.statIcon}>
            <Flame size={24} />
          </div>
          <div className={styles.statContent}>
            <div className={styles.statValue}>{stats.streak}</div>
            <div className={styles.statLabel}>Day Streak</div>
          </div>
        </div>
      </div>

      <div className={styles.unifiedTimerSection}>
        <div className={styles.timerSide}>
          <CompactTimer />
        </div>
        <div className={styles.divider} />
        <div className={styles.progressSide}>
          <WorkdayProgress />
        </div>
      </div>

      <div className={styles.scheduleSection}>
          <h2 className={styles.sectionTitle}>Today&apos;s Schedule</h2>
          <div className={styles.scheduleList}>
            {isClient ? DEFAULT_SCHEDULE.blocks.map((block, index) => {
              const currentBlockIndex = useTimerStore.getState().blockIndex
              const isCurrentBlock = currentBlockIndex === index
              const isPastBlock = index < currentBlockIndex
              const isCompleted = useTimerStore.getState().completedBlocks.some(
                cb => cb.blockIndex === index && 
                isSameDay(new Date(cb.completedAt), new Date())
              )
              
              return (
                <div 
                  key={index} 
                  className={`${styles.scheduleItem} ${styles[`scheduleItem-${block.type}`]} ${isCurrentBlock ? styles.currentBlock : ''} ${isCompleted ? styles.completedBlock : ''} ${isPastBlock && !isCompleted ? styles.missedBlock : ''}`}
                >
                  <div className={styles.scheduleTime}>
                    {getBlockTime(index)}
                  </div>
                  <div className={styles.scheduleDetails}>
                    <div className={styles.scheduleName}>{block.name}</div>
                    <div className={styles.scheduleDuration}>{block.duration} min</div>
                  </div>
                  {isCompleted && (
                    <div className={styles.completedBadge}>
                      <Check size={16} /> Completed
                    </div>
                  )}
                  {isPastBlock && !isCompleted && block.type === 'work' && (
                    <button 
                      className={styles.markCompleteButton}
                      onClick={() => useTimerStore.getState().markBlockComplete(index)}
                    >
                      <CheckCircle size={16} /> Mark Done
                    </button>
                  )}
                  <div className={styles.scheduleType}>
                    {block.type === 'work' ? <Monitor size={20} /> : 
                     block.type === 'break' ? <Coffee size={20} /> :
                     block.type === 'lunch' ? <Utensils size={20} /> : <FileText size={20} />}
                  </div>
                </div>
              )
            }) : (
              // Show static schedule on server side
              DEFAULT_SCHEDULE.blocks.map((block, index) => (
                <div 
                  key={index} 
                  className={`${styles.scheduleItem} ${styles[`scheduleItem-${block.type}`]}`}
                >
                  <div className={styles.scheduleTime}>
                    {getBlockTime(index)}
                  </div>
                  <div className={styles.scheduleDetails}>
                    <div className={styles.scheduleName}>{block.name}</div>
                    <div className={styles.scheduleDuration}>{block.duration} min</div>
                  </div>
                  <div className={styles.scheduleType}>
                    {block.type === 'work' ? <Monitor size={20} /> : 
                     block.type === 'break' ? <Coffee size={20} /> :
                     block.type === 'lunch' ? <Utensils size={20} /> : <FileText size={20} />}
                  </div>
                </div>
              ))
            )}
          </div>
      </div>
    </div>
  )
}

function getBlockTime(blockIndex: number): string {
  let totalMinutes = 9 * 60 // Start at 9:00 AM
  
  for (let i = 0; i < blockIndex; i++) {
    totalMinutes += DEFAULT_SCHEDULE.blocks[i].duration
  }
  
  const hours = Math.floor(totalMinutes / 60)
  const minutes = totalMinutes % 60
  
  return `${hours.toString().padStart(2, '0')}:${minutes.toString().padStart(2, '0')}`
}

function isSameDay(date1: Date, date2: Date): boolean {
  return date1.getFullYear() === date2.getFullYear() &&
         date1.getMonth() === date2.getMonth() &&
         date1.getDate() === date2.getDate()
}