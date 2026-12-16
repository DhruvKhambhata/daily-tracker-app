interface Activity {
  id: string
  name: string
  emoji: string
  category: string
  target: number
  unit: string
  color: string
  createdAt: string
}

interface ActivityLog {
  id: string
  activityId: string
  value: number
  date: string
  createdAt: string
}

interface User {
  id: string
  name: string
  email: string
  createdAt: string
}

// Storage keys
const STORAGE_KEYS = {
  USER: "trackflow_user",
  ACTIVITIES: "trackflow_activities",
  LOGS: "trackflow_logs",
}

// User functions
export const saveUser = (user: User): void => {
  localStorage.setItem(STORAGE_KEYS.USER, JSON.stringify(user))
}

export const getUser = (): User | null => {
  const user = localStorage.getItem(STORAGE_KEYS.USER)
  return user ? JSON.parse(user) : null
}

export const removeUser = (): void => {
  localStorage.removeItem(STORAGE_KEYS.USER)
}

// Activity functions
export const saveActivity = (activity: Activity): void => {
  const activities = getActivities()
  activities.push(activity)
  localStorage.setItem(STORAGE_KEYS.ACTIVITIES, JSON.stringify(activities))
}

export const getActivities = (): Activity[] => {
  const activities = localStorage.getItem(STORAGE_KEYS.ACTIVITIES)
  return activities ? JSON.parse(activities) : []
}

export const deleteActivity = (activityId: string): void => {
  const activities = getActivities().filter((a) => a.id !== activityId)
  localStorage.setItem(STORAGE_KEYS.ACTIVITIES, JSON.stringify(activities))

  // Also delete related logs
  const logs = getLogs().filter((l) => l.activityId !== activityId)
  localStorage.setItem(STORAGE_KEYS.LOGS, JSON.stringify(logs))
}

// Log functions
export const saveLog = (log: ActivityLog): void => {
  const logs = getLogs()
  // Remove existing log for same activity and date
  const filteredLogs = logs.filter((l) => !(l.activityId === log.activityId && l.date === log.date))
  filteredLogs.push(log)
  localStorage.setItem(STORAGE_KEYS.LOGS, JSON.stringify(filteredLogs))
}

export const getLogs = (): ActivityLog[] => {
  const logs = localStorage.getItem(STORAGE_KEYS.LOGS)
  return logs ? JSON.parse(logs) : []
}

export const getLogsForDate = (date: string): ActivityLog[] => {
  return getLogs().filter((log) => log.date === date)
}

export const getLogsForActivity = (activityId: string): ActivityLog[] => {
  return getLogs().filter((log) => log.activityId === activityId)
}

// Utility functions
export const generateId = (): string => {
  return Date.now().toString(36) + Math.random().toString(36).substr(2)
}

export const getTodayString = (): string => {
  const today = new Date()
  const month = String(today.getMonth() + 1).padStart(2, "0")
  const day = String(today.getDate()).padStart(2, "0")
  return `${today.getFullYear()}-${month}-${day}`
}

export const calculateStreak = (activityId: string): number => {
  const loggedDays = new Set(getLogsForActivity(activityId).map((log) => log.date))
  const today = getTodayString()
  const cursor = new Date(`${today}T00:00:00Z`)

  // Step between calendar dates in UTC so daylight saving cannot change the day count.
  if (!loggedDays.has(today)) {
    cursor.setUTCDate(cursor.getUTCDate() - 1)
  }

  let streak = 0
  while (loggedDays.has(cursor.toISOString().slice(0, 10))) {
    streak++
    cursor.setUTCDate(cursor.getUTCDate() - 1)
  }

  return streak
}
