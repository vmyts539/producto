'use client'

import { useEffect } from 'react'
import { TimerDisplay } from '@/components/timer/TimerDisplay'
import { useTimerStore } from '@/stores/timerStore'
import { DEFAULT_SCHEDULE } from '@/config/site'
import { BarChart3, Clock, Coffee, Flame, Monitor, Utensils, FileText } from 'lucide-react'
import styles from './page.module.css'

export default function Home() {
  const setSchedule = useTimerStore(state => state.setSchedule)
  const schedule = useTimerStore(state => state.schedule)

  useEffect(() => {
    // Initialize with default schedule if none exists
    if (!schedule) {
      setSchedule({
        ...DEFAULT_SCHEDULE,
        id: 'default',
        userId: 'user1'
      })
    }
  }, [schedule, setSchedule])

  const getTodayStats = () => {
    const today = new Date()
    return {
      date: today.toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' }),
      completedBlocks: 0,
      totalBlocks: DEFAULT_SCHEDULE.blocks.filter(b => b.type === 'work').length,
      focusTime: '0h 0m',
      breakTime: '0h 0m'
    }
  }

  const stats = getTodayStats()

  return (
    <div className={styles.dashboard}>
      <div className={styles.header}>
        <div>
          <h1 className={styles.title}>
            Welcome back! 
          </h1>
          <p className={styles.subtitle}>
            {stats.date} · Ready to be productive?
          </p>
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
            <div className={styles.statValue}>0</div>
            <div className={styles.statLabel}>Day Streak</div>
          </div>
        </div>
      </div>

      <div className={styles.mainContent}>
        <div className={styles.timerSection}>
          <TimerDisplay />
        </div>

        <div className={styles.scheduleSection}>
          <h2 className={styles.sectionTitle}>Today's Schedule</h2>
          <div className={styles.scheduleList}>
            {DEFAULT_SCHEDULE.blocks.map((block, index) => (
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
            ))}
          </div>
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