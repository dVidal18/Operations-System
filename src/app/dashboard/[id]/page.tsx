'use client'

import { useEffect, useState } from 'react'
import { supabase } from '@/lib/supabase'
import { useParams, useRouter } from 'next/navigation'
import Link from 'next/link'

interface Ticket {
  id: string
  title: string
  type: string
  objective: string
  description: string
  cta: string
  due_date: string
  priority: string
  status: string
  assigned_to: string
  clickup_task_id: string
  created_by: string
  created_at: string
}

export default function TicketDetailPage() {
  const params = useParams()
  const router = useRouter()
  const ticketId = params.id as string
  const [ticket, setTicket] = useState<Ticket | null>(null)
  const [loading, setLoading] = useState(true)
  const [status, setStatus] = useState('')
  const [assignedTo, setAssignedTo] = useState('')
  const [updateLoading, setUpdateLoading] = useState(false)
  const [activeTab, setActiveTab] = useState<'details' | 'scheduling' | 'status'>('details')

  useEffect(() => {
    fetchTicket()
  }, [ticketId])

  const fetchTicket = async () => {
    try {
      const { data, error } = await supabase.from('tickets').select('*').eq('id', ticketId).single()

      if (error) throw error

      setTicket(data)
      setStatus(data.status)
      setAssignedTo(data.assigned_to || '')
    } catch (error) {
      console.error('Error fetching ticket:', error)
    } finally {
      setLoading(false)
    }
  }

  const handleStatusChange = async () => {
    if (!ticket) return
    setUpdateLoading(true)

    try {
      const { error } = await supabase.from('tickets').update({ status }).eq('id', ticketId)

      if (error) throw error

      setTicket({ ...ticket, status })
    } catch (error) {
      console.error('Error updating status:', error)
    } finally {
      setUpdateLoading(false)
    }
  }

  const handleAssignmentChange = async () => {
    if (!ticket) return
    setUpdateLoading(true)

    try {
      const { error } = await supabase.from('tickets').update({ assigned_to: assignedTo }).eq('id', ticketId)

      if (error) throw error

      setTicket({ ...ticket, assigned_to: assignedTo })
    } catch (error) {
      console.error('Error updating assignment:', error)
    } finally {
      setUpdateLoading(false)
    }
  }

  if (loading) {
    return <div className="text-center py-8">Loading ticket...</div>
  }

  if (!ticket) {
    return <div className="text-center py-8 text-red-600">Ticket not found</div>
  }

  const timeUntilDue = new Date(ticket.due_date).getTime() - new Date().getTime()
  const daysUntilDue = Math.ceil(timeUntilDue / (1000 * 60 * 60 * 24))
  const isOverdue = daysUntilDue < 0

  return (
    <div className="max-w-4xl">
      <div className="flex items-center gap-4 mb-8">
        <button
          onClick={() => router.back()}
          className="px-4 py-2 bg-gray-600 hover:bg-gray-700 text-white rounded-lg font-medium transition"
        >
          ← Back
        </button>
        <div className="flex-1">
          <h1 className="text-3xl font-bold">{ticket.title}</h1>
          <p className="text-gray-600 mt-2">Ticket ID: {ticketId}</p>
        </div>
        <div className={`text-right px-4 py-2 rounded-lg font-semibold ${isOverdue ? 'bg-red-100 text-red-700' : 'bg-blue-100 text-blue-700'}`}>
          {isOverdue ? `${Math.abs(daysUntilDue)} days overdue` : `${daysUntilDue} days until due`}
        </div>
      </div>

      {/* Tabs */}
      <div className="bg-white rounded-lg shadow mb-6">
        <div className="border-b flex">
          <button
            onClick={() => setActiveTab('details')}
            className={`px-6 py-3 font-medium border-b-2 ${
              activeTab === 'details'
                ? 'border-blue-600 text-blue-600'
                : 'border-transparent text-gray-600 hover:text-gray-900'
            }`}
          >
            Details
          </button>
          <button
            onClick={() => setActiveTab('scheduling')}
            className={`px-6 py-3 font-medium border-b-2 ${
              activeTab === 'scheduling'
                ? 'border-blue-600 text-blue-600'
                : 'border-transparent text-gray-600 hover:text-gray-900'
            }`}
          >
            Scheduling
          </button>
          <button
            onClick={() => setActiveTab('status')}
            className={`px-6 py-3 font-medium border-b-2 ${
              activeTab === 'status'
                ? 'border-blue-600 text-blue-600'
                : 'border-transparent text-gray-600 hover:text-gray-900'
            }`}
          >
            Status
          </button>
        </div>

        <div className="p-6">
          {activeTab === 'details' && (
            <div className="space-y-6">
              <div>
                <h3 className="text-sm font-medium text-gray-700 mb-2">Type</h3>
                <p className="text-lg">{ticket.type}</p>
              </div>
              <div>
                <h3 className="text-sm font-medium text-gray-700 mb-2">Objective</h3>
                <p className="text-lg">{ticket.objective}</p>
              </div>
              <div>
                <h3 className="text-sm font-medium text-gray-700 mb-2">Description</h3>
                <p className="text-lg whitespace-pre-wrap">{ticket.description}</p>
              </div>
              {ticket.cta && (
                <div>
                  <h3 className="text-sm font-medium text-gray-700 mb-2">Call-to-Action</h3>
                  <p className="text-lg">{ticket.cta}</p>
                </div>
              )}
              <div>
                <h3 className="text-sm font-medium text-gray-700 mb-2">Priority</h3>
                <p className="text-lg capitalize">{ticket.priority}</p>
              </div>
            </div>
          )}

          {activeTab === 'scheduling' && (
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Due Date</label>
                <p className="text-lg">{new Date(ticket.due_date).toLocaleDateString()}</p>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Created By</label>
                <p className="text-lg">{ticket.created_by}</p>
              </div>
              {ticket.clickup_task_id && (
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">ClickUp Task</label>
                  <a
                    href={`https://app.clickup.com/t/${ticket.clickup_task_id}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-blue-600 hover:underline"
                  >
                    View in ClickUp
                  </a>
                </div>
              )}
            </div>
          )}

          {activeTab === 'status' && (
            <div className="space-y-6">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Status</label>
                <div className="flex gap-2">
                  <select
                    value={status}
                    onChange={(e) => setStatus(e.target.value)}
                    className="px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 flex-1"
                  >
                    <option value="open">Open</option>
                    <option value="in_progress">In Progress</option>
                    <option value="in_review">In Review</option>
                    <option value="completed">Completed</option>
                  </select>
                  <button
                    onClick={handleStatusChange}
                    disabled={updateLoading || status === ticket.status}
                    className="px-4 py-2 bg-blue-600 hover:bg-blue-700 disabled:bg-gray-400 text-white rounded-lg transition"
                  >
                    Update
                  </button>
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Assign To</label>
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={assignedTo}
                    onChange={(e) => setAssignedTo(e.target.value)}
                    placeholder="Team member name or email"
                    className="px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 flex-1"
                  />
                  <button
                    onClick={handleAssignmentChange}
                    disabled={updateLoading}
                    className="px-4 py-2 bg-blue-600 hover:bg-blue-700 disabled:bg-gray-400 text-white rounded-lg transition"
                  >
                    Assign
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
