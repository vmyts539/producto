import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import { TimerState, Schedule, ScheduleBlock } from '@/types'
import { minutesToSeconds } from '@/lib/utils'

interface CompletedBlock {
  blockIndex: number
  completedAt: Date
}

interface TimerStore extends TimerState {
  completedBlocks: CompletedBlock[]
  dayStartTime: Date | null
  shouldNotify: boolean
  lastNotifiedBlock: number | null
  previousBlock: ScheduleBlock | null
  nextBlockData: ScheduleBlock | null
  setSchedule: (schedule: Schedule) => void
  startTimer: () => void
  pauseTimer: () => void
  resumeTimer: () => void
  stopTimer: () => void
  nextBlock: () => void
  goToPreviousBlock: () => void
  tick: () => void
  setTimeRemaining: (seconds: number) => void
  resetDay: () => void
  markBlockComplete: (blockIndex: number) => void
  syncWithRealTime: () => void
  getCurrentBlockFromTime: () => { blockIndex: number; timeRemaining: number } | null
  setShouldNotify: (should: boolean) => void
}

export const useTimerStore = create<TimerStore>()(
  persist(
    (set, get) => ({
      currentBlock: null,
      blockIndex: 0,
      timeRemaining: 0,
      isRunning: false,
      isPaused: false,
      schedule: null,
      sessionStartTime: null,
      completedBlocks: [],
      dayStartTime: null,
      shouldNotify: false,
      lastNotifiedBlock: null,
      previousBlock: null,
      nextBlockData: null,

      setSchedule: (schedule) => {
        set({
          schedule,
        })
        // Sync with real time after setting schedule
        get().syncWithRealTime()
      },

      syncWithRealTime: () => {
        const { schedule, completedBlocks, blockIndex: previousBlockIndex, lastNotifiedBlock } = get()
        if (!schedule) return

        const now = new Date()
        
        // Store the current block index before calculating new one
        const storedBlockIndex = previousBlockIndex
        
        // Clean up old completed blocks from previous days
        const todayBlocks = completedBlocks.filter(cb => isSameDay(new Date(cb.completedAt), now))
        const cleanedBlocks = todayBlocks.length !== completedBlocks.length ? todayBlocks : completedBlocks
        if (todayBlocks.length !== completedBlocks.length) {
          set({ completedBlocks: todayBlocks })
        }
        
        // Get exact current time including seconds
        const currentTimeMinutes = now.getHours() * 60 + now.getMinutes()
        const currentSeconds = now.getSeconds()
        
        // Parse start time (e.g., "09:00")
        const [startHour, startMinute] = schedule.startTime.split(':').map(Number)
        const scheduleStartMinutes = startHour * 60 + startMinute
        
        // If before schedule start, set to first block
        if (currentTimeMinutes < scheduleStartMinutes) {
          const firstBlock = schedule.blocks[0]
          set({
            blockIndex: 0,
            currentBlock: firstBlock,
            timeRemaining: minutesToSeconds(firstBlock.duration),
            isRunning: false,
            isPaused: false,
          })
          return
        }

        // Calculate which block we should be in
        let accumulatedMinutes = scheduleStartMinutes
        let currentBlockIndex = -1
        let timeIntoCurrentBlockMinutes = 0

        for (let i = 0; i < schedule.blocks.length; i++) {
          const blockDuration = schedule.blocks[i].duration
          const blockEndTime = accumulatedMinutes + blockDuration

          if (currentTimeMinutes >= accumulatedMinutes && currentTimeMinutes < blockEndTime) {
            currentBlockIndex = i
            timeIntoCurrentBlockMinutes = currentTimeMinutes - accumulatedMinutes
            break
          }
          
          accumulatedMinutes = blockEndTime
        }

        // If we're past all blocks, day is complete
        if (currentBlockIndex === -1) {
          set({
            blockIndex: schedule.blocks.length - 1,
            currentBlock: null,
            timeRemaining: 0,
            isRunning: false,
            isPaused: false,
          })
          return
        }

        // Check if block index changed (transition happened)
        // Use storedBlockIndex for comparison and check it's a valid number
        if (typeof storedBlockIndex === 'number' && storedBlockIndex !== currentBlockIndex) {
          // Block transition detected
          const previousBlock = storedBlockIndex >= 0 ? schedule.blocks[storedBlockIndex] : null
          const currentBlock = currentBlockIndex >= 0 ? schedule.blocks[currentBlockIndex] : null
          
          // Mark the previous block as completed if it hasn't been already
          if (previousBlock && storedBlockIndex >= 0) {
            const alreadyCompleted = cleanedBlocks.some(
              cb => cb.blockIndex === storedBlockIndex && isSameDay(new Date(cb.completedAt), now)
            )
            
            if (!alreadyCompleted) {
              cleanedBlocks.push({ blockIndex: storedBlockIndex, completedAt: now })
            }
          }
          
          // Trigger notification for the transition
          // Check if we haven't notified for this specific transition yet
          if (currentBlockIndex >= 0 && lastNotifiedBlock !== storedBlockIndex) {
            console.log('Block transition detected!', {
              from: storedBlockIndex,
              to: currentBlockIndex,
              previousBlock: previousBlock?.name,
              nextBlock: currentBlock?.name
            })
            set({
              shouldNotify: true,
              lastNotifiedBlock: storedBlockIndex,
              previousBlock: previousBlock,
              nextBlockData: currentBlock,
              completedBlocks: [...cleanedBlocks]
            })
          }
        }

        // Check if this block was already marked as completed
        const isBlockCompleted = cleanedBlocks.some(
          cb => cb.blockIndex === currentBlockIndex && 
          isSameDay(new Date(cb.completedAt), now)
        )

        if (isBlockCompleted) {
          // Move to next uncompleted block or set as paused
          let nextUncompletedIndex = currentBlockIndex + 1
          while (nextUncompletedIndex < schedule.blocks.length) {
            const isCompleted = cleanedBlocks.some(
              cb => cb.blockIndex === nextUncompletedIndex && 
              isSameDay(new Date(cb.completedAt), now)
            )
            if (!isCompleted) {
              break
            }
            nextUncompletedIndex++
          }

          if (nextUncompletedIndex < schedule.blocks.length) {
            const nextBlock = schedule.blocks[nextUncompletedIndex]
            set({
              blockIndex: nextUncompletedIndex,
              currentBlock: nextBlock,
              timeRemaining: minutesToSeconds(nextBlock.duration),
              isRunning: false,
              isPaused: true,
            })
          } else {
            // All blocks completed
            set({
              blockIndex: schedule.blocks.length - 1,
              currentBlock: null,
              timeRemaining: 0,
              isRunning: false,
              isPaused: false,
            })
          }
        } else {
          // Set current block with exact remaining time including seconds
          const currentBlock = schedule.blocks[currentBlockIndex]
          const totalBlockSeconds = currentBlock.duration * 60
          const secondsIntoBlock = (timeIntoCurrentBlockMinutes * 60) + currentSeconds
          const remainingSeconds = totalBlockSeconds - secondsIntoBlock
          
          set({
            blockIndex: currentBlockIndex,
            currentBlock,
            timeRemaining: Math.max(0, remainingSeconds),
            isRunning: true,
            isPaused: false,
            dayStartTime: new Date(now.getTime() - secondsIntoBlock * 1000)
          })
        }
      },

      getCurrentBlockFromTime: () => {
        const { schedule } = get()
        if (!schedule) return null

        const now = new Date()
        const currentTimeMinutes = now.getHours() * 60 + now.getMinutes()
        const currentSeconds = now.getSeconds()
        
        const [startHour, startMinute] = schedule.startTime.split(':').map(Number)
        const scheduleStartMinutes = startHour * 60 + startMinute
        
        if (currentTimeMinutes < scheduleStartMinutes) return null

        let accumulatedMinutes = scheduleStartMinutes
        
        for (let i = 0; i < schedule.blocks.length; i++) {
          const blockDuration = schedule.blocks[i].duration
          const blockEndTime = accumulatedMinutes + blockDuration

          if (currentTimeMinutes >= accumulatedMinutes && currentTimeMinutes < blockEndTime) {
            const timeIntoBlockMinutes = currentTimeMinutes - accumulatedMinutes
            const totalBlockSeconds = blockDuration * 60
            const secondsIntoBlock = (timeIntoBlockMinutes * 60) + currentSeconds
            const remainingSeconds = totalBlockSeconds - secondsIntoBlock
            return {
              blockIndex: i,
              timeRemaining: Math.max(0, remainingSeconds)
            }
          }
          
          accumulatedMinutes = blockEndTime
        }

        return null
      },

      markBlockComplete: (blockIndex) => {
        const { completedBlocks } = get()
        const now = new Date()
        
        // Check if already completed today
        const alreadyCompleted = completedBlocks.some(
          cb => cb.blockIndex === blockIndex && isSameDay(new Date(cb.completedAt), now)
        )

        if (!alreadyCompleted) {
          set({
            completedBlocks: [
              ...completedBlocks,
              { blockIndex, completedAt: now }
            ]
          })
        }

        // Don't automatically move to next block when marking past blocks
        // Only sync with real time
        get().syncWithRealTime()
      },

      startTimer: () => {
        const { schedule, blockIndex } = get()
        if (!schedule) return
        
        const block = schedule.blocks[blockIndex]
        set({
          isRunning: true,
          isPaused: false,
          currentBlock: block,
          timeRemaining: minutesToSeconds(block.duration),
          sessionStartTime: new Date(),
          dayStartTime: get().dayStartTime || new Date()
        })
      },

      pauseTimer: () => {
        set({ isPaused: true, isRunning: false })
      },

      resumeTimer: () => {
        set({ isPaused: false, isRunning: true })
      },

      stopTimer: () => {
        const { schedule } = get()
        if (!schedule) return
        
        set({
          isRunning: false,
          isPaused: false,
          blockIndex: 0,
          currentBlock: schedule.blocks[0],
          timeRemaining: minutesToSeconds(schedule.blocks[0].duration),
          sessionStartTime: null,
        })
      },

      nextBlock: () => {
        const { schedule, blockIndex, completedBlocks } = get()
        if (!schedule) return

        // Find next uncompleted block
        let nextIndex = blockIndex + 1
        const now = new Date()

        while (nextIndex < schedule.blocks.length) {
          const isCompleted = completedBlocks.some(
            cb => cb.blockIndex === nextIndex && isSameDay(new Date(cb.completedAt), now)
          )
          if (!isCompleted) {
            break
          }
          nextIndex++
        }

        if (nextIndex >= schedule.blocks.length) {
          // Day is complete
          get().stopTimer()
          return
        }

        const nextBlock = schedule.blocks[nextIndex]
        set({
          blockIndex: nextIndex,
          currentBlock: nextBlock,
          timeRemaining: minutesToSeconds(nextBlock.duration),
          isRunning: true,
          isPaused: false,
        })
      },

      goToPreviousBlock: () => {
        const { schedule, blockIndex } = get()
        if (!schedule || blockIndex === 0) return

        const prevIndex = blockIndex - 1
        const prevBlock = schedule.blocks[prevIndex]
        set({
          blockIndex: prevIndex,
          currentBlock: prevBlock,
          timeRemaining: minutesToSeconds(prevBlock.duration),
          isRunning: false,
          isPaused: false,
        })
      },

      tick: () => {
        const { timeRemaining, isRunning, isPaused, completedBlocks, blockIndex, lastNotifiedBlock, schedule, currentBlock } = get()
        
        if (!isRunning || isPaused || !schedule) return
        
        if (timeRemaining > 0) {
          set({ timeRemaining: timeRemaining - 1 })
        } else {
          // Block is complete - mark ALL block types as completed (work, break, lunch, etc.)
          const now = new Date()
          const alreadyCompleted = completedBlocks.some(
            cb => cb.blockIndex === blockIndex && isSameDay(new Date(cb.completedAt), now)
          )

          if (!alreadyCompleted) {
            set({
              completedBlocks: [
                ...completedBlocks,
                { blockIndex, completedAt: now }
              ]
            })
          }
          
          // Find next block
          let nextIndex = blockIndex + 1
          while (nextIndex < schedule.blocks.length) {
            const isCompleted = completedBlocks.some(
              cb => cb.blockIndex === nextIndex && isSameDay(new Date(cb.completedAt), now)
            )
            if (!isCompleted) {
              break
            }
            nextIndex++
          }
          
          const nextBlockData = nextIndex < schedule.blocks.length ? schedule.blocks[nextIndex] : null
          
          // Trigger notification with block details
          if (lastNotifiedBlock !== blockIndex) {
            set({ 
              shouldNotify: true,
              lastNotifiedBlock: blockIndex,
              previousBlock: currentBlock,
              nextBlockData
            })
          }
          
          get().nextBlock()
        }
      },

      setShouldNotify: (should) => {
        set({ shouldNotify: should })
      },

      setTimeRemaining: (seconds) => {
        set({ timeRemaining: seconds })
      },

      resetDay: () => {
        const { schedule } = get()
        if (!schedule) return
        
        // Clear completed blocks for today
        const now = new Date()
        const filteredBlocks = get().completedBlocks.filter(
          cb => !isSameDay(new Date(cb.completedAt), now)
        )
        
        set({
          blockIndex: 0,
          currentBlock: schedule.blocks[0],
          timeRemaining: minutesToSeconds(schedule.blocks[0].duration),
          isRunning: false,
          isPaused: false,
          sessionStartTime: null,
          completedBlocks: filteredBlocks,
          dayStartTime: null
        })
      },
    }),
    {
      name: 'timer-storage',
      partialize: (state) => ({
        completedBlocks: state.completedBlocks,
        schedule: state.schedule,
        lastNotifiedBlock: state.lastNotifiedBlock,
      }),
    }
  )
)

// Helper function to check if two dates are the same day
function isSameDay(date1: Date, date2: Date): boolean {
  return date1.getFullYear() === date2.getFullYear() &&
         date1.getMonth() === date2.getMonth() &&
         date1.getDate() === date2.getDate()
}