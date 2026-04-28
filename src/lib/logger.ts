// Conditional logging - only in development
export const logger = {
  log: (...args: any[]) => {
    if (process.env.NODE_ENV === 'development') {
      console.log(...args)
    }
  },
  error: (...args: any[]) => {
    // Always log errors, but in production use external service
    if (process.env.NODE_ENV === 'development') {
      console.error(...args)
    } else {
      // In production, you might send to: Sentry, DataDog, etc.
      // For now, just silent fail
    }
  },
  warn: (...args: any[]) => {
    if (process.env.NODE_ENV === 'development') {
      console.warn(...args)
    }
  },
}
