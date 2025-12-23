// JST (Japan Standard Time) timezone utilities
// JST is UTC+9

/**
 * Get current date/time in JST
 */
export function getJSTNow(): Date {
  const now = new Date()
  // Convert UTC to JST (UTC+9)
  const jstOffset = 9 * 60 * 60 * 1000 // 9 hours in milliseconds
  return new Date(now.getTime() + jstOffset)
}

/**
 * Get start of day in JST (00:00:00 JST)
 * Returns a Date object in UTC that represents 00:00:00 JST of the given date (or today)
 */
export function getJSTStartOfDay(date?: Date): Date {
  const now = date || new Date()
  // Get current time in JST by adding 9 hours
  const jstNow = new Date(now.getTime() + 9 * 60 * 60 * 1000)
  const year = jstNow.getUTCFullYear()
  const month = jstNow.getUTCMonth()
  const day = jstNow.getUTCDate()
  // Create date at 00:00:00 UTC for the JST date (this represents 00:00:00 JST)
  // Then subtract 9 hours to get the UTC equivalent for database queries
  const jstStartUTC = new Date(Date.UTC(year, month, day, 0, 0, 0, 0))
  return new Date(jstStartUTC.getTime() - 9 * 60 * 60 * 1000)
}

/**
 * Get end of day in JST (23:59:59.999 JST)
 * Returns a Date object in UTC that represents 23:59:59.999 JST of the given date (or today)
 */
export function getJSTEndOfDay(date?: Date): Date {
  const now = date || new Date()
  // Get current time in JST by adding 9 hours
  const jstNow = new Date(now.getTime() + 9 * 60 * 60 * 1000)
  const year = jstNow.getUTCFullYear()
  const month = jstNow.getUTCMonth()
  const day = jstNow.getUTCDate()
  // Create date at 23:59:59.999 UTC for the JST date (this represents 23:59:59.999 JST)
  // Then subtract 9 hours to get the UTC equivalent for database queries
  const jstEndUTC = new Date(Date.UTC(year, month, day, 23, 59, 59, 999))
  return new Date(jstEndUTC.getTime() - 9 * 60 * 60 * 1000)
}

/**
 * Convert a UTC ISO timestamp to JST date string (YYYY-MM-DD)
 */
export function getJSTDateString(isoTimestamp: string): string {
  const date = new Date(isoTimestamp)
  // Add 9 hours to convert to JST
  const jstDate = new Date(date.getTime() + 9 * 60 * 60 * 1000)
  const year = jstDate.getUTCFullYear()
  const month = String(jstDate.getUTCMonth() + 1).padStart(2, '0')
  const day = String(jstDate.getUTCDate()).padStart(2, '0')
  return `${year}-${month}-${day}`
}

/**
 * Get JST hour (0-23) from an ISO timestamp
 */
export function getJSTHour(isoTimestamp: string): number {
  const date = new Date(isoTimestamp)
  // Add 9 hours to convert to JST
  const jstDate = new Date(date.getTime() + 9 * 60 * 60 * 1000)
  const hour = jstDate.getUTCHours()
  // Ensure hour is within valid range
  if (hour < 0 || hour >= 24) {
    console.warn(`getJSTHour: Invalid hour ${hour} from timestamp ${isoTimestamp}`)
    return Math.max(0, Math.min(23, hour))
  }
  return hour
}

/**
 * Get day name in JST from a date string (YYYY-MM-DD)
 */
export function getJSTDayName(dateString: string): string {
  const [year, month, day] = dateString.split('-').map(Number)
  // Create date in JST (treat as UTC, then add 9 hours)
  const jstDate = new Date(Date.UTC(year, month - 1, day, 12, 0, 0, 0))
  const dayNames = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat']
  return dayNames[jstDate.getUTCDay()]
}

/**
 * Parse a JST date string (YYYY-MM-DD) and return UTC Date objects for start and end of that day in JST
 */
export function parseJSTDateRange(dateString: string): { start: Date, end: Date } {
  const [year, month, day] = dateString.split('-').map(Number)
  // Start of day in JST (00:00:00 JST)
  const jstStart = new Date(Date.UTC(year, month - 1, day, 0, 0, 0, 0))
  const start = new Date(jstStart.getTime() - 9 * 60 * 60 * 1000) // Convert to UTC
  
  // End of day in JST (23:59:59.999 JST)
  const jstEnd = new Date(Date.UTC(year, month - 1, day, 23, 59, 59, 999))
  const end = new Date(jstEnd.getTime() - 9 * 60 * 60 * 1000) // Convert to UTC
  
  return { start, end }
}

