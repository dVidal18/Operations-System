'use client'

import { useEffect, useState } from 'react'

interface DiagnosticResult {
  name: string
  status: 'ok' | 'error' | 'warning'
  message: string
}

export default function DiagnosticsPage() {
  const [results, setResults] = useState<DiagnosticResult[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const runDiagnostics = async () => {
      const checks: DiagnosticResult[] = []

      // Check 1: Supabase config
      if (process.env.NEXT_PUBLIC_SUPABASE_URL) {
        checks.push({
          name: 'Supabase URL',
          status: 'ok',
          message: process.env.NEXT_PUBLIC_SUPABASE_URL,
        })
      } else {
        checks.push({
          name: 'Supabase URL',
          status: 'error',
          message: 'NEXT_PUBLIC_SUPABASE_URL not set',
        })
      }

      if (process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY) {
        checks.push({
          name: 'Supabase Anon Key',
          status: 'ok',
          message: 'Key is set ✓',
        })
      } else {
        checks.push({
          name: 'Supabase Anon Key',
          status: 'error',
          message: 'NEXT_PUBLIC_SUPABASE_ANON_KEY not set',
        })
      }

      // Check 2: API endpoints
      try {
        const response = await fetch('/api/auth/user')
        checks.push({
          name: '/api/auth/user',
          status: response.status === 401 ? 'warning' : 'ok',
          message: `Status: ${response.status} (401 = no session, expected)`,
        })
      } catch (e) {
        checks.push({
          name: '/api/auth/user',
          status: 'error',
          message: (e as Error).message,
        })
      }

      // Check 3: Login page
      try {
        const response = await fetch('/login')
        checks.push({
          name: '/login page',
          status: response.ok ? 'ok' : 'error',
          message: `Status: ${response.status}`,
        })
      } catch (e) {
        checks.push({
          name: '/login page',
          status: 'error',
          message: (e as Error).message,
        })
      }

      // Check 4: Cookies
      checks.push({
        name: 'Cookies enabled',
        status: navigator.cookieEnabled ? 'ok' : 'error',
        message: navigator.cookieEnabled ? 'Yes ✓' : 'No - login will fail!',
      })

      // Check 5: Local storage
      try {
        localStorage.setItem('__test__', 'test')
        localStorage.removeItem('__test__')
        checks.push({
          name: 'Local Storage',
          status: 'ok',
          message: 'Available ✓',
        })
      } catch {
        checks.push({
          name: 'Local Storage',
          status: 'warning',
          message: 'Not available (may be in private mode)',
        })
      }

      setResults(checks)
      setLoading(false)
    }

    runDiagnostics()
  }, [])

  return (
    <div className="min-h-screen bg-gray-50 p-8">
      <div className="max-w-2xl mx-auto">
        <h1 className="text-3xl font-bold text-gray-900 mb-8">Pixxel Operations - Diagnostics</h1>

        {loading ? (
          <div className="text-center text-gray-500">Running checks...</div>
        ) : (
          <div className="space-y-4">
            {results.map((result, idx) => (
              <div
                key={idx}
                className={`p-4 rounded-lg border ${
                  result.status === 'ok'
                    ? 'bg-green-50 border-green-200'
                    : result.status === 'error'
                      ? 'bg-red-50 border-red-200'
                      : 'bg-yellow-50 border-yellow-200'
                }`}
              >
                <div className="flex items-center justify-between">
                  <span className="font-medium text-gray-900">{result.name}</span>
                  <span
                    className={`text-sm font-medium ${
                      result.status === 'ok'
                        ? 'text-green-700'
                        : result.status === 'error'
                          ? 'text-red-700'
                          : 'text-yellow-700'
                    }`}
                  >
                    {result.status.toUpperCase()}
                  </span>
                </div>
                <p className="text-sm text-gray-600 mt-1">{result.message}</p>
              </div>
            ))}

            <div className="mt-8 pt-8 border-t">
              <h2 className="text-lg font-semibold text-gray-900 mb-4">Next Steps</h2>
              <ul className="space-y-2 text-sm text-gray-600">
                <li>✓ If all checks are green, try accessing /login</li>
                <li>✗ If there are errors, check your .env.local file</li>
                <li>⚠ If there are warnings, they may not affect functionality</li>
                <li>
                  <a href="/login" className="text-blue-600 hover:underline">
                    Go to Login →
                  </a>
                </li>
              </ul>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
