export type BlockType = 'work' | 'break' | 'lunch' | 'retrospective'

export interface ScheduleBlock {
  id?: string
  type: BlockType
  duration: number // minutes
  name?: string
  order: number
}

export interface Schedule {
  id: string
  name: string
  blocks: ScheduleBlock[]
  timezone: string
  startTime: string // "09:00"
  isDefault?: boolean
  userId?: string
}

export interface WorkSession {
  id: string
  userId: string
  scheduleId: string
  date: Date
  startTime: Date
  endTime?: Date
  actualDuration?: number
  blockIndex: number
  blockType: BlockType
}

export interface JournalEntry {
  id: string
  userId: string
  workSessionId?: string
  blockNumber?: number
  content: string
  projectName?: string
  date: Date
  createdAt: Date
}

export interface User {
  id: string
  email: string
  name?: string
  timezone: string
  activeScheduleId?: string
}

export interface TimerState {
  currentBlock: ScheduleBlock | null
  blockIndex: number
  timeRemaining: number // seconds
  isRunning: boolean
  isPaused: boolean
  schedule: Schedule | null
  sessionStartTime: Date | null
}