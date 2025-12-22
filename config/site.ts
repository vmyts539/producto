import { Schedule } from '@/types'

export const siteConfig = {
  name: "Productor",
  description: "Pomodoro productivity tracker for focused work sessions",
  url: "https://productor.app",
}

export const DEFAULT_SCHEDULE: Omit<Schedule, 'id' | 'userId'> = {
  name: "Default Schedule",
  startTime: "09:00",
  timezone: "UTC",
  isDefault: true,
  blocks: [
    { type: 'work', duration: 60, name: 'Work Block 1', order: 1 },
    { type: 'break', duration: 10, name: 'Short Break', order: 2 },
    { type: 'work', duration: 60, name: 'Work Block 2', order: 3 },
    { type: 'break', duration: 10, name: 'Short Break', order: 4 },
    { type: 'work', duration: 60, name: 'Work Block 3', order: 5 },
    { type: 'break', duration: 10, name: 'Short Break', order: 6 },
    { type: 'work', duration: 60, name: 'Work Block 4', order: 7 },
    { type: 'lunch', duration: 60, name: 'Lunch Break', order: 8 },
    { type: 'work', duration: 60, name: 'Work Block 5', order: 9 },
    { type: 'break', duration: 10, name: 'Short Break', order: 10 },
    { type: 'work', duration: 60, name: 'Work Block 6', order: 11 },
    { type: 'break', duration: 10, name: 'Short Break', order: 12 },
    { type: 'work', duration: 60, name: 'Work Block 7', order: 13 },
    { type: 'retrospective', duration: 10, name: 'Daily Retrospective', order: 14 },
  ]
}