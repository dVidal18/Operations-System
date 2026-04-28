'use client'

import { useState } from 'react'

interface Variant {
  id: string
  platform: string
  generated_content: string
  status: string
}

export default function PublishPanel({
  ticketId,
  variants,
  onPublishComplete,
}: {
  ticketId: string
  variants: Variant[]
  onPublishComplete?: () => void
}) {
  const [publishing, setPublishing] = useState(false)
  const [scheduledDate, setScheduledDate] = useState(
    new Date().toISOString().split('T')[0]
  )
  const [error, setError] = useState('')
  const [success, setSuccess] = useState(false)
  const [publishStatus, setPublishStatus] = useState<Record<string, string>>({})

  const approvedVariants = variants.filter((v) => v.status === 'approved')
  const platforms = approvedVariants.map((v) => v.platform)

  const handlePublish = async () => {
    if (approvedVariants.length === 0) {
      setError('No approved variants to publish')
      return
    }

    setPublishing(true)
    setError('')
    setSuccess(false)

    try {
      // Step 1: Schedule posts
      const scheduleResponse = await fetch('/api/agents/schedule', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ticketId,
          scheduledDate: `${scheduledDate}T12:00:00Z`,
        }),
      })

      if (!scheduleResponse.ok) {
        throw new Error('Failed to schedule posts')
      }

      const { scheduledPosts } = await scheduleResponse.json()

      // Step 2: Publish to each platform
      const results: Record<string, any> = {}
      for (const post of scheduledPosts) {
        setPublishStatus((prev) => ({
          ...prev,
          [post.platform]: 'Publishing...',
        }))

        try {
          const publishResponse = await fetch(
            `/api/publish/${post.platform}`,
            {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({ scheduledPostId: post.id }),
            }
          )

          if (publishResponse.ok) {
            results[post.platform] = 'Published ✓'
            setPublishStatus((prev) => ({
              ...prev,
              [post.platform]: 'Published ✓',
            }))
          } else {
            results[post.platform] = 'Failed'
            setPublishStatus((prev) => ({
              ...prev,
              [post.platform]: 'Failed',
            }))
          }
        } catch (err) {
          results[post.platform] = 'Error'
          setPublishStatus((prev) => ({
            ...prev,
            [post.platform]: 'Error',
          }))
        }
      }

      setSuccess(true)
      onPublishComplete?.()
    } catch (err) {
      setError(
        err instanceof Error ? err.message : 'Failed to publish content'
      )
    } finally {
      setPublishing(false)
    }
  }

  return (
    <div className="bg-white p-6 rounded-lg shadow">
      <h2 className="text-xl font-bold text-gray-900 mb-6">Publish Content</h2>

      {/* Approved variants summary */}
      <div className="mb-6 p-4 bg-blue-50 rounded-lg">
        <p className="text-sm font-medium text-gray-700 mb-2">
          Ready to publish to {platforms.length} platform{platforms.length !== 1 ? 's' : ''}:
        </p>
        <div className="flex flex-wrap gap-2">
          {platforms.map((platform) => (
            <span
              key={platform}
              className="inline-block px-3 py-1 bg-blue-200 text-blue-800 text-xs font-medium rounded-full"
            >
              {platform.charAt(0).toUpperCase() + platform.slice(1)}
            </span>
          ))}
        </div>
      </div>

      {/* Scheduled date picker */}
      <div className="mb-6">
        <label className="block text-sm font-medium text-gray-700 mb-2">
          Schedule for (or publish now):
        </label>
        <input
          type="date"
          value={scheduledDate}
          onChange={(e) => setScheduledDate(e.target.value)}
          disabled={publishing}
          className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500 disabled:bg-gray-100"
        />
      </div>

      {/* Publish status */}
      {Object.keys(publishStatus).length > 0 && (
        <div className="mb-6 space-y-2">
          {Object.entries(publishStatus).map(([platform, status]) => (
            <div
              key={platform}
              className="flex items-center justify-between p-3 bg-gray-50 rounded"
            >
              <span className="font-medium text-gray-700 capitalize">
                {platform}
              </span>
              <span
                className={`text-sm font-medium ${
                  status.includes('✓')
                    ? 'text-green-600'
                    : status === 'Failed'
                    ? 'text-red-600'
                    : 'text-yellow-600'
                }`}
              >
                {status}
              </span>
            </div>
          ))}
        </div>
      )}

      {/* Error message */}
      {error && (
        <div className="mb-6 p-3 bg-red-50 text-red-700 text-sm rounded">
          {error}
        </div>
      )}

      {/* Success message */}
      {success && (
        <div className="mb-6 p-3 bg-green-50 text-green-700 text-sm rounded">
          ✓ All content published successfully!
        </div>
      )}

      {/* Publish button */}
      <button
        onClick={handlePublish}
        disabled={publishing || approvedVariants.length === 0}
        className="w-full px-6 py-3 bg-green-600 hover:bg-green-700 disabled:bg-gray-400 text-white font-bold rounded-lg transition text-lg"
      >
        {publishing ? 'Publishing...' : `Publish to ${platforms.length} Platforms`}
      </button>
    </div>
  )
}
