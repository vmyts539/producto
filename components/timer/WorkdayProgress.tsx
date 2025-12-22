'use client'

import React, { useEffect, useState } from 'react'
import { DEFAULT_SCHEDULE } from '@/config/site'
import { useTimerStore } from '@/stores/timerStore'
import { Utensils } from 'lucide-react'
import styles from './WorkdayProgress.module.css'

export function WorkdayProgress() {
  const completedBlocks = useTimerStore(state => state.completedBlocks)
  const currentBlockIndex = useTimerStore(state => state.blockIndex)
  const [mounted, setMounted] = useState(false)
  const [currentTime, setCurrentTime] = useState(new Date())
  
  useEffect(() => {
    setMounted(true)
  }, [])
  
  // Update current time every second
  useEffect(() => {
    const interval = setInterval(() => {
      setCurrentTime(new Date())
    }, 1000)
    
    return () => clearInterval(interval)
  }, [])
  
  // Calculate angles for each block on the clock
  const calculateBlockAngles = () => {
    const [startHour, startMinute] = DEFAULT_SCHEDULE.startTime.split(':').map(Number)
    const startTimeInMinutes = startHour * 60 + startMinute
    
    let accumulatedMinutes = 0
    let workBlockCounter = 0
    
    const blockAngles = DEFAULT_SCHEDULE.blocks.map((block, index) => {
      // Calculate actual time for this block
      const blockStartMinutes = startTimeInMinutes + accumulatedMinutes
      const blockStartHour = Math.floor(blockStartMinutes / 60)
      const blockStartMin = blockStartMinutes % 60
      
      // Convert to 12-hour format and calculate angle
      // 12 o'clock is at -90 degrees (top), 3 is at 0, 6 is at 90, 9 is at 180
      const hour12 = blockStartHour % 12
      const startAngle = ((hour12 * 60 + blockStartMin) / 720) * 360 - 90
      
      accumulatedMinutes += block.duration
      const blockEndMinutes = startTimeInMinutes + accumulatedMinutes
      const blockEndHour = Math.floor(blockEndMinutes / 60)
      const blockEndMin = blockEndMinutes % 60
      const endHour12 = blockEndHour % 12
      const endAngle = ((endHour12 * 60 + blockEndMin) / 720) * 360 - 90
      
      const isCompleted = completedBlocks.some(
        cb => cb.blockIndex === index && isSameDay(new Date(cb.completedAt), new Date())
      )
      
      const isCurrent = index === currentBlockIndex
      
      // Increment counter for work blocks and get the number
      let workNumber = null
      if (block.type === 'work') {
        workBlockCounter++
        workNumber = workBlockCounter
      }
      
      return {
        ...block,
        index,
        startAngle,
        endAngle,
        isCompleted,
        isCurrent,
        workBlockNumber: workNumber
      }
    })
    
    return blockAngles
  }

  // Create SVG path for each block segment
  const createArcPath = (centerX: number, centerY: number, radius: number, startAngle: number, endAngle: number) => {
    const startRad = (startAngle * Math.PI) / 180
    const endRad = (endAngle * Math.PI) / 180
    
    const x1 = centerX + radius * Math.cos(startRad)
    const y1 = centerY + radius * Math.sin(startRad)
    const x2 = centerX + radius * Math.cos(endRad)
    const y2 = centerY + radius * Math.sin(endRad)
    
    const largeArc = endAngle - startAngle > 180 ? 1 : 0
    
    return `M ${centerX} ${centerY} L ${x1} ${y1} A ${radius} ${radius} 0 ${largeArc} 1 ${x2} ${y2} Z`
  }

  const blockAngles = calculateBlockAngles()
  
  // Calculate current time position
  const getCurrentTimeAngle = () => {
    const currentHour = currentTime.getHours()
    const currentMinute = currentTime.getMinutes()
    const currentSecond = currentTime.getSeconds()
    
    // Convert to 12-hour format and calculate angle with seconds for smooth movement
    const hour12 = currentHour % 12 || 12
    const totalMinutes = hour12 * 60 + currentMinute + (currentSecond / 60)
    const angle = (totalMinutes / 720) * 360 - 90
    
    return angle
  }
  
  const currentTimeAngle = getCurrentTimeAngle()
  
  const getBlockColor = (block: ReturnType<typeof calculateBlockAngles>[number]) => {
    if (block.isCompleted) return 'var(--success)'
    if (block.isCurrent) return 'var(--primary)'
    
    switch (block.type) {
      case 'work': return 'var(--surface-hover)'
      case 'break': return 'var(--border-light)'
      case 'lunch': return 'var(--warning)' // Make lunch break more visible
      case 'retrospective': return 'var(--secondary)'
      default: return 'var(--surface)'
    }
  }

  // Count completed work blocks today
  const today = new Date()
  const completedToday = completedBlocks.filter(cb => 
    isSameDay(new Date(cb.completedAt), today) &&
    DEFAULT_SCHEDULE.blocks[cb.blockIndex]?.type === 'work'
  ).length
  const totalWorkBlocks = DEFAULT_SCHEDULE.blocks.filter(b => b.type === 'work').length

  // Calculate time stats
  const getTimeStats = () => {
    const currentTimeInMinutes = currentTime.getHours() * 60 + currentTime.getMinutes()
    
    const [startHour, startMinute] = DEFAULT_SCHEDULE.startTime.split(':').map(Number)
    const scheduleStartMinutes = startHour * 60 + startMinute
    const totalDuration = DEFAULT_SCHEDULE.blocks.reduce((acc, block) => acc + block.duration, 0)
    const scheduleEndMinutes = scheduleStartMinutes + totalDuration

    const remainingMinutes = Math.max(0, scheduleEndMinutes - currentTimeInMinutes)
    const hours = Math.floor(remainingMinutes / 60)
    const minutes = remainingMinutes % 60

    if (remainingMinutes === 0) return { remaining: 'Day Complete', elapsed: '9h 0m' }
    
    const elapsedMinutes = Math.max(0, Math.min(currentTimeInMinutes - scheduleStartMinutes, totalDuration))
    const elapsedHours = Math.floor(elapsedMinutes / 60)
    const elapsedMins = elapsedMinutes % 60
    
    return {
      remaining: `${hours}h ${minutes}m`,
      elapsed: `${elapsedHours}h ${elapsedMins}m`
    }
  }

  const timeStats = getTimeStats()

  // Don't render dynamic content until mounted on client
  if (!mounted) {
    return (
      <div className={styles.progressContainer}>
        <h2 className={styles.title}>Workday Progress</h2>
        <div className={styles.clockContainer}>
          <svg className={styles.progressClock} viewBox="0 0 240 240">
            <circle cx="120" cy="120" r="90" fill="none" stroke="var(--border)" strokeWidth="16" />
            <circle cx="120" cy="120" r="40" fill="var(--background)" stroke="var(--border)" strokeWidth="2" />
          </svg>
        </div>
        <div className={styles.stats}>
          <div className={styles.statItem}>
            <span className={styles.statValue}>--</span>
            <span className={styles.statLabel}>Elapsed</span>
          </div>
          <div className={styles.statItem}>
            <span className={styles.statValue}>--</span>
            <span className={styles.statLabel}>Remaining</span>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className={styles.progressContainer}>
      <h2 className={styles.title}>Workday Progress</h2>
      
      <div className={styles.clockContainer}>
        <svg className={styles.progressClock} viewBox="0 0 240 240">
          {/* Background circle for contrast */}
          <circle
            cx="120"
            cy="120"
            r="110"
            fill="var(--surface)"
            stroke="var(--border)"
            strokeWidth="1"
          />
          {/* Outer circle for time labels */}
          <circle
            cx="120"
            cy="120"
            r="105"
            fill="none"
            stroke="var(--border-light)"
            strokeWidth="1"
          />
          
          {/* Free time arc (6 PM to 9 AM) - shaded area */}
          <path
            d={`M 120 120 L ${120 + 90 * Math.cos(90 * Math.PI / 180)} ${120 + 90 * Math.sin(90 * Math.PI / 180)}
                A 90 90 0 1 1 ${120 + 90 * Math.cos(-180 * Math.PI / 180)} ${120 + 90 * Math.sin(-180 * Math.PI / 180)} Z`}
            fill="var(--border-light)"
            opacity="0.2"
          />
          
          {/* Moon icon for night time - positioned at 10 PM */}
          <g transform="translate(50, 85)">
            <circle cx="0" cy="0" r="8" fill="var(--text-muted)" opacity="0.5"/>
            <circle cx="3" cy="-2" r="6" fill="var(--background)"/>
          </g>
          
          {/* Time labels positioned like a 12-hour clock face */}
          <text x="120" y="25" textAnchor="middle" className={styles.timeLabel}>12</text>
          <text x="170" y="40" textAnchor="middle" className={styles.timeLabel}>1</text>
          <text x="205" y="70" textAnchor="middle" className={styles.timeLabel}>2</text>
          <text x="225" y="125" textAnchor="middle" className={styles.timeLabel}>3</text>
          <text x="205" y="180" textAnchor="middle" className={styles.timeLabel}>4</text>
          <text x="170" y="210" textAnchor="middle" className={styles.timeLabel}>5</text>
          <text x="120" y="225" textAnchor="middle" className={styles.timeLabel}>6</text>
          <text x="70" y="210" textAnchor="middle" className={styles.timeLabel}>7</text>
          <text x="35" y="180" textAnchor="middle" className={styles.timeLabel}>8</text>
          <text x="15" y="125" textAnchor="middle" className={styles.timeLabel}>9</text>
          <text x="35" y="70" textAnchor="middle" className={styles.timeLabel}>10</text>
          <text x="70" y="40" textAnchor="middle" className={styles.timeLabel}>11</text>
          
          {/* Clock segments for each block */}
          {blockAngles.map((block) => (
            <g key={block.index}>
              <path
                d={createArcPath(120, 120, 90, block.startAngle, block.endAngle)}
                fill={getBlockColor(block)}
                stroke="var(--background)"
                strokeWidth="2"
                className={styles.blockSegment}
              />
              {/* Add inner labels for work blocks - show work block number only */}
              {block.type === 'work' && (
                <text
                  x={120 + 60 * Math.cos(((block.startAngle + block.endAngle) / 2) * Math.PI / 180)}
                  y={120 + 60 * Math.sin(((block.startAngle + block.endAngle) / 2) * Math.PI / 180)}
                  textAnchor="middle"
                  dominantBaseline="middle"
                  className={styles.blockNumber}
                  fill={block.isCompleted ? 'white' : 'var(--text-muted)'}
                  fontSize="14"
                  fontWeight="600"
                >
                  {block.workBlockNumber}
                </text>
              )}
              {/* Show lunch icon for lunch break */}
              {block.type === 'lunch' && (
                <g transform={`translate(${120 + 60 * Math.cos(((block.startAngle + block.endAngle) / 2) * Math.PI / 180)}, ${120 + 60 * Math.sin(((block.startAngle + block.endAngle) / 2) * Math.PI / 180)})`}>
                  <Utensils 
                    size={20} 
                    color="white" 
                    style={{ transform: 'translate(-10px, -10px)' }}
                  />
                </g>
              )}
            </g>
          ))}

          {/* Current time indicator - drawn before center circle for proper layering */}
          {currentTimeAngle !== null && (
            <>
              {/* Subtle glow effect */}
              <line
                x1="120"
                y1="120"
                x2={120 + 85 * Math.cos(currentTimeAngle * Math.PI / 180)}
                y2={120 + 85 * Math.sin(currentTimeAngle * Math.PI / 180)}
                stroke="var(--danger)"
                strokeWidth="5"
                strokeLinecap="round"
                opacity="0.3"
                style={{ zIndex: 10 }}
              />
              {/* Main indicator line */}
              <line
                x1="120"
                y1="120"
                x2={120 + 85 * Math.cos(currentTimeAngle * Math.PI / 180)}
                y2={120 + 85 * Math.sin(currentTimeAngle * Math.PI / 180)}
                stroke="var(--danger)"
                strokeWidth="3"
                strokeLinecap="round"
                style={{ zIndex: 10 }}
              />
              {/* Tip circle for better visibility */}
              <circle
                cx={120 + 85 * Math.cos(currentTimeAngle * Math.PI / 180)}
                cy={120 + 85 * Math.sin(currentTimeAngle * Math.PI / 180)}
                r="4"
                fill="var(--danger)"
                style={{ zIndex: 10 }}
              />
            </>
          )}

          {/* Center circle */}
          <circle
            cx="120"
            cy="120"
            r="40"
            fill="var(--background)"
            stroke="var(--border)"
            strokeWidth="2"
          />

          {/* Center dot */}
          <circle cx="120" cy="120" r="4" fill="var(--danger)" />

          {/* Center text */}
          <text x="120" y="115" textAnchor="middle" className={styles.centerTime}>
            {completedToday}/{totalWorkBlocks}
          </text>
          <text x="120" y="130" textAnchor="middle" className={styles.centerLabel}>
            blocks
          </text>
        </svg>
      </div>

      <div className={styles.legend}>
        <div className={styles.legendItem}>
          <div className={styles.legendColor} style={{ background: 'var(--success)' }} />
          <span>Completed</span>
        </div>
        <div className={styles.legendItem}>
          <div className={styles.legendColor} style={{ background: 'var(--primary)' }} />
          <span>Current</span>
        </div>
        <div className={styles.legendItem}>
          <div className={styles.legendColor} style={{ background: 'var(--warning)' }} />
          <span>Lunch</span>
        </div>
        <div className={styles.legendItem}>
          <div className={styles.legendColor} style={{ background: 'var(--surface-hover)' }} />
          <span>Work</span>
        </div>
      </div>

      <div className={styles.stats}>
        <div className={styles.statItem}>
          <span className={styles.statValue}>{timeStats.elapsed}</span>
          <span className={styles.statLabel}>Elapsed</span>
        </div>
        <div className={styles.statItem}>
          <span className={styles.statValue}>{timeStats.remaining}</span>
          <span className={styles.statLabel}>Remaining</span>
        </div>
      </div>
    </div>
  )
}

function isSameDay(date1: Date, date2: Date): boolean {
  return date1.getFullYear() === date2.getFullYear() &&
         date1.getMonth() === date2.getMonth() &&
         date1.getDate() === date2.getDate()
}