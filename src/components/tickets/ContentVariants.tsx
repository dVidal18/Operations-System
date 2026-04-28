'use client'

import { useState } from 'react'
import { supabase } from '@/lib/supabase'

interface Variant {
  id: string
  platform: string
  copy_text: string
  hashtags: string
  hooks?: string[]
  cta_variant: string
  status: string
}

export default function ContentVariants({
  variants,
  onApprovalComplete,
}: {
  variants: Variant[]
  onApprovalComplete?: () => void
}) {
  const [loading, setLoading] = useState(false)
  const [editingId, setEditingId] = useState<string | null>(null)
  const [editText, setEditText] = useState('')

  const handleApprove = async (variantId: string) => {
    setLoading(true)
    try {
      const { error } = await supabase
        .from('content_generations')
        .update({ status: 'approved' })
        .eq('id', variantId)

      if (!error) {
        onApprovalComplete?.()
      }
    } catch (err) {
      console.error('Error approving variant:', err)
    } finally {
      setLoading(false)
    }
  }

  const handleReject = async (variantId: string) => {
    setLoading(true)
    try {
      await supabase
        .from('content_generations')
        .update({ status: 'rejected' })
        .eq('id', variantId)
    } catch (err) {
      console.error('Error rejecting variant:', err)
    } finally {
      setLoading(false)
    }
  }

  const handleSaveEdit = async (variantId: string) => {
    setLoading(true)
    try {
      await supabase
        .from('content_generations')
        .update({ generated_content: editText })
        .eq('id', variantId)

      setEditingId(null)
      onApprovalComplete?.()
    } catch (err) {
      console.error('Error saving edit:', err)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="space-y-4">
      <h2 className="text-xl font-bold text-gray-900">Content Variants</h2>

      {variants.length === 0 ? (
        <div className="text-center py-8 text-gray-500">
          No variants generated yet
        </div>
      ) : (
        <div className="grid gap-4">
          {variants.map((variant) => (
            <div
              key={variant.id}
              className="bg-white p-6 rounded-lg shadow border-l-4 border-blue-500"
            >
              {/* Platform badge */}
              <div className="flex items-center justify-between mb-4">
                <span className="inline-block px-3 py-1 bg-blue-100 text-blue-800 text-sm font-medium rounded-full">
                  {variant.platform.charAt(0).toUpperCase() +
                    variant.platform.slice(1)}
                </span>
                <span
                  className={`text-xs font-medium px-2 py-1 rounded ${
                    variant.status === 'approved'
                      ? 'bg-green-100 text-green-800'
                      : variant.status === 'rejected'
                      ? 'bg-red-100 text-red-800'
                      : 'bg-yellow-100 text-yellow-800'
                  }`}
                >
                  {variant.status}
                </span>
              </div>

              {/* Copy text */}
              {editingId === variant.id ? (
                <div className="mb-4">
                  <textarea
                    value={editText}
                    onChange={(e) => setEditText(e.target.value)}
                    className="w-full p-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 font-mono text-sm"
                    rows={4}
                  />
                  <div className="flex gap-2 mt-2">
                    <button
                      onClick={() => handleSaveEdit(variant.id)}
                      disabled={loading}
                      className="px-4 py-2 bg-green-600 hover:bg-green-700 disabled:bg-gray-400 text-white rounded-lg transition"
                    >
                      Save Edit
                    </button>
                    <button
                      onClick={() => setEditingId(null)}
                      className="px-4 py-2 bg-gray-300 hover:bg-gray-400 text-gray-900 rounded-lg transition"
                    >
                      Cancel
                    </button>
                  </div>
                </div>
              ) : (
                <p className="mb-4 p-3 bg-gray-50 rounded-lg text-gray-800 font-mono text-sm whitespace-pre-wrap">
                  {variant.copy_text}
                </p>
              )}

              {/* Metadata */}
              <div className="space-y-2 mb-4 text-sm text-gray-600">
                {variant.hooks && variant.hooks.length > 0 && (
                  <div>
                    <span className="font-medium">Hooks:</span> {variant.hooks.join(', ')}
                  </div>
                )}
                {variant.hashtags && (
                  <div>
                    <span className="font-medium">Hashtags:</span>{' '}
                    <code className="bg-gray-100 px-2 py-1 rounded text-xs">
                      {variant.hashtags}
                    </code>
                  </div>
                )}
                {variant.cta_variant && (
                  <div>
                    <span className="font-medium">CTA:</span> {variant.cta_variant}
                  </div>
                )}
              </div>

              {/* Actions */}
              {variant.status === 'draft' && (
                <div className="flex gap-2">
                  <button
                    onClick={() => {
                      setEditingId(variant.id)
                      setEditText(variant.copy_text)
                    }}
                    className="flex-1 px-4 py-2 bg-blue-100 hover:bg-blue-200 text-blue-800 font-medium rounded-lg transition"
                  >
                    Edit
                  </button>
                  <button
                    onClick={() => handleApprove(variant.id)}
                    disabled={loading}
                    className="flex-1 px-4 py-2 bg-green-600 hover:bg-green-700 disabled:bg-gray-400 text-white font-medium rounded-lg transition"
                  >
                    Approve
                  </button>
                  <button
                    onClick={() => handleReject(variant.id)}
                    disabled={loading}
                    className="flex-1 px-4 py-2 bg-red-600 hover:bg-red-700 disabled:bg-gray-400 text-white font-medium rounded-lg transition"
                  >
                    Reject
                  </button>
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
