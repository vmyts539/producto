# Productor - Pomodoro Productivity Tracker

## Tech Stack
- **Framework**: Next.js 14 (App Router)
- **Language**: TypeScript
- **UI Library**: React 18
- **Styling**: CSS Modules with custom CSS variables for theming
- **Database**: PostgreSQL with Prisma ORM
- **Authentication**: NextAuth.js
- **State Management**: Zustand for global state, React hooks for local
- **Notifications**: Browser Notification API + react-hot-toast
- **Date/Time**: date-fns for timezone handling
- **Icons**: Lucide React
- **Deployment**: Vercel (recommended) or any Node.js host

## Project Overview
A web-based productivity application designed for individuals and teams who follow structured work schedules using the Pomodoro technique. Users gather daily (e.g., Discord at 9 AM) to work together following a synchronized schedule with automatic timers, breaks, and journaling capabilities.

## Core Features

### 1. User Authentication & Registration
- User registration and login system
- Profile management with timezone settings
- Secure authentication

### 2. Work Schedule Management
- **Default Schedule** (9 AM - 6 PM):
  - 09:00 - 10:00: Work block 1 (60 min)
  - 10:00 - 10:10: Break (10 min)
  - 10:10 - 11:10: Work block 2 (60 min)
  - 11:10 - 11:20: Break (10 min)
  - 11:20 - 12:20: Work block 3 (60 min)
  - 12:20 - 12:30: Break (10 min)
  - 12:30 - 13:30: Work block 4 (60 min)
  - 13:30 - 14:30: Long break/Lunch (60 min)
  - 14:30 - 15:30: Work block 5 (60 min)
  - 15:30 - 15:40: Break (10 min)
  - 15:40 - 16:40: Work block 6 (60 min)
  - 16:40 - 16:50: Break (10 min)
  - 16:50 - 17:50: Work block 7 (60 min)
  - 17:50 - 18:00: Retrospective & Journaling (10 min)

- **Custom Schedules**: Users can create and save their own work/break patterns
- **Timezone Support**: Automatic adjustment based on user's timezone

### 3. Timer System
- **Automatic Timer**: Launches at the start of each working day
- **Block Transitions**: Automatically switches between work blocks and breaks
- **Countdown Display**: Shows remaining time for current block/break
- **Notifications**:
  - Sound alerts when blocks/breaks end
  - Visual animations for transitions
  - Browser/desktop notifications

### 4. Dashboard & Calendar View
- **Week View**: Grid layout showing Mon-Sun with hourly time slots
- **Day View**: Detailed view of individual day's blocks
- **Visual Elements**:
  - Color-coded blocks for different activities
  - Duration display for each block (e.g., "1:00:00")
  - Week total hours display (e.g., "35:35:35")
  - Daily totals for each day

### 5. Journaling & Activity Tracking
- **Block-Level Journal**: Add notes for what was accomplished in each work block
- **Daily Journal**: Overall day summary and reflection
- **Project Tracking**: Assign blocks to specific projects
- **Activity History**: View past days/weeks of logged activities

## Technical Requirements

### Frontend
- Modern responsive web design
- Real-time timer updates
- Calendar/grid interface similar to the provided design
- Smooth animations for timer transitions
- Cross-browser notification support

### Backend
- User authentication system
- Database for storing:
  - User profiles and preferences
  - Custom schedules
  - Journal entries
  - Activity logs
- API endpoints for:
  - Schedule CRUD operations
  - Timer state management
  - Journal entries
  - Statistics and reporting

### Key Features to Implement
1. Timer that persists even if browser is refreshed
2. Sync timer state across devices for same user
3. Export functionality for journal entries
4. Statistics dashboard (weekly/monthly productivity metrics)
5. Team features (optional): See when team members are in work blocks
6. Integration possibilities: Discord webhook for status updates

## UI/UX Considerations
- Clean, minimal interface focusing on the timer and current task
- Dark mode support
- Mobile responsive design
- Keyboard shortcuts for timer control
- Quick-add buttons for common journal entries

## Development Priorities
1. Core timer functionality with automatic transitions
2. User authentication and basic profile management
3. Default schedule implementation
4. Calendar view dashboard
5. Journal entry system
6. Custom schedule creation
7. Notification system
8. Statistics and reporting
9. Team features (if applicable)

## Database Schema Suggestions

### Users
- id, email, password_hash, username, timezone, created_at

### Schedules
- id, user_id, name, is_default, schedule_data (JSON), created_at

### Work_Sessions
- id, user_id, schedule_id, date, start_time, end_time, actual_duration

### Journal_Entries
- id, user_id, work_session_id, block_number, content, project_name, created_at

### Projects
- id, user_id, name, color, created_at

## Success Metrics
- Daily active users maintaining streaks
- Average completion rate of scheduled blocks
- User retention after 30 days
- Number of journal entries per user
- Schedule adherence percentage

## Implementation Plan

### Phase 1: Project Setup & Core Infrastructure
1. Initialize Next.js with TypeScript
2. Configure Tailwind CSS and shadcn/ui
3. Set up Prisma with PostgreSQL
4. Configure NextAuth.js for authentication
5. Create base layout and routing structure

### Phase 2: Timer & Schedule System
1. Implement timer hook with start/pause/stop functionality
2. Create schedule data model
3. Build automatic block transition logic
4. Add timezone support with date-fns
5. Implement timer persistence (localStorage + DB sync)

### Phase 3: User Interface
1. Build timer display component
2. Create calendar/grid dashboard
3. Implement schedule editor
4. Add responsive design
5. Dark mode support

### Phase 4: Features & Polish
1. Add notification system
2. Implement journaling
3. Create statistics dashboard
4. Add data export functionality
5. Performance optimization

## Project Structure
```
productor/
├── app/
│   ├── (auth)/
│   │   ├── login/
│   │   └── register/
│   ├── (dashboard)/
│   │   ├── page.tsx          # Main timer/dashboard
│   │   ├── calendar/
│   │   ├── journal/
│   │   └── settings/
│   ├── api/
│   │   ├── auth/[...nextauth]/
│   │   ├── schedules/
│   │   ├── sessions/
│   │   └── journal/
│   ├── layout.tsx
│   └── globals.css
├── components/
│   ├── timer/
│   │   ├── TimerDisplay.tsx
│   │   ├── TimerControls.tsx
│   │   └── BlockTransition.tsx
│   ├── calendar/
│   │   ├── WeekView.tsx
│   │   ├── DayView.tsx
│   │   └── BlockCard.tsx
│   ├── schedule/
│   │   ├── ScheduleEditor.tsx
│   │   └── ScheduleSelector.tsx
│   └── ui/                   # shadcn components
├── lib/
│   ├── auth.ts
│   ├── db.ts
│   ├── utils.ts
│   └── constants.ts
├── hooks/
│   ├── useTimer.ts
│   ├── useSchedule.ts
│   └── useNotifications.ts
├── stores/
│   ├── timerStore.ts
│   └── scheduleStore.ts
├── prisma/
│   └── schema.prisma
├── types/
│   └── index.ts
└── config/
    └── site.ts
```

## Key Implementation Details

### Timer Logic (useTimer hook)
```typescript
interface TimerState {
  currentBlock: WorkBlock | BreakBlock | null;
  timeRemaining: number; // seconds
  isRunning: boolean;
  schedule: Schedule;
}
```

### Schedule Format
```typescript
interface Schedule {
  id: string;
  name: string;
  blocks: ScheduleBlock[];
  timezone: string;
  startTime: string; // "09:00"
}

interface ScheduleBlock {
  type: 'work' | 'break' | 'lunch' | 'retrospective';
  duration: number; // minutes
  name?: string;
}
```

### Real-time Updates
- Use React hooks for timer countdown
- WebSocket or polling for multi-device sync
- LocalStorage for offline persistence
- Optimistic UI updates

## Design References
- ![Dashboard Reference 1](/public/design-reference.jpg) - Modern task dashboard with purple gradient
- ![Dashboard Reference 2](/public/design-reference-2.jpg) - Clean task management layout  
- ![Dashboard Reference 3](/public/design-reference-3.jpg) - Productivity dashboard with statistics

## Design Guidelines
- **NO EMOJIS** - Use proper icons (Lucide React or custom SVG icons)
- Clean, professional interface
- Purple gradient accents
- Card-based layouts with subtle shadows
- Smooth animations and transitions
- Modern, minimalist design inspired by reference images
- Compact timer with time on left, circular progress on right
- Clock visualization shows workday as actual clock face

## Current Development Status

### Completed Features
- [x] Project initialized with Next.js 14, TypeScript, React 18
- [x] CSS Modules styling (no Tailwind per user request)
- [x] Basic timer functionality with automatic real-time sync
- [x] Timer automatically runs based on current time (no manual start/stop)
- [x] Zustand state management with persistence
- [x] Schedule blocks display with proper timing
- [x] Compact timer design with circular progress indicator
- [x] WorkdayProgress clock visualization (actual clock face with proper angles)
- [x] Notification system with sound alerts and auto-dismiss
- [x] Different messages for work->break and break->work transitions
- [x] Mark past blocks as complete functionality
- [x] Dashboard statistics (completed blocks, focus time, break time, streak)
- [x] SSR hydration issues fixed with proper client-side mounting
- [x] Icons using Lucide React (NO EMOJIS in design)

### Recent Updates (Session 2)
- Fixed clock display to look like actual clock (9 AM at top, proper rotation)
- Added proper time labels around clock face
- Fixed z-index for time indicator to show above segments
- Replaced LUNCH text with Utensils icon
- Updated main page stats to show real calculated values from timer store
- Improved notification system with contextual messages:
  - "Good job! Time for a short break" (work -> break)
  - "The break is over. Time to get back to work!" (break -> work)
  - "Excellent work! Time for lunch" (work -> lunch)
  - "Lunch is over. Let's get back to work!" (lunch -> work)

### Known Issues to Fix
- [ ] Notification not triggering consistently at block transitions
- [ ] Need to add notification trigger to syncWithRealTime for automatic transitions
- [ ] Sound notification needs better audio file (current is placeholder)

### TODO - High Priority
- [ ] Fix notification triggers in syncWithRealTime method
- [ ] Add proper notification sound file
- [ ] Test and ensure notifications work for all block transitions
- [ ] Add browser permission request for notifications

### TODO - Core Features
- [ ] User authentication system with NextAuth.js
- [ ] Database setup with Prisma and PostgreSQL
- [ ] Custom schedule creation and management
- [ ] Journal entry system for each block
- [ ] Calendar week/month view
- [ ] Project tracking and assignment to blocks
- [ ] Data export functionality

### TODO - Additional Features
- [ ] Dark mode support
- [ ] Mobile responsive improvements
- [ ] Keyboard shortcuts for timer control
- [ ] Multi-device sync via database
- [ ] Team features (see other users' status)
- [ ] Discord webhook integration
- [ ] Statistics and reporting dashboard
- [ ] Settings page for timezone and preferences

### Technical Debt
- [ ] Add proper TypeScript types for all components
- [ ] Implement error boundaries
- [ ] Add loading states for async operations
- [ ] Optimize re-renders with React.memo where needed
- [ ] Add unit tests for timer logic
- [ ] Add E2E tests for critical user flows

### File Structure Notes
- `/stores/timerStore.ts` - Core timer logic with real-time sync
- `/components/timer/CompactTimer.tsx` - Main timer display
- `/components/timer/WorkdayProgress.tsx` - Clock visualization
- `/components/ui/NotificationSound.tsx` - Notification system
- `/app/page.tsx` - Main dashboard with stats and schedule
- `/config/site.ts` - Default schedule configuration

## Important Development Guidelines

### Code Quality Checks
**ALWAYS** run the following commands after implementing any feature or making code changes:
- `npm run type-check` - Ensures no TypeScript errors
- `npm run lint` - Checks for ESLint issues

These checks MUST pass before considering any feature complete. Fix any errors or warnings before moving on to the next task.