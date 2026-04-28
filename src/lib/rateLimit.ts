// Simple in-memory rate limiter (for single-server deployments)
// For production, use Redis or external service

const requests: Record<string, number[]> = {}

export function rateLimit(
  identifier: string,
  limit: number = 10,
  windowMs: number = 60000 // 1 minute
): boolean {
  const now = Date.now()
  const key = identifier

  if (!requests[key]) {
    requests[key] = []
  }

  // Remove old requests outside the window
  requests[key] = requests[key].filter((timestamp) => now - timestamp < windowMs)

  // Check if limit exceeded
  if (requests[key].length >= limit) {
    return false
  }

  // Add current request
  requests[key].push(now)
  return true
}

// Clear old entries periodically
setInterval(() => {
  const now = Date.now()
  for (const key in requests) {
    requests[key] = requests[key].filter((timestamp) => now - timestamp < 60000 * 5) // Keep 5 min window
    if (requests[key].length === 0) {
      delete requests[key]
    }
  }
}, 60000) // Cleanup every minute
