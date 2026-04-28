'use client'

import { useEffect, useState } from 'react'
import { supabase } from '@/lib/supabase'
import Link from 'next/link'

interface Ticket {
  id: string
  title: string
  status: string
  priority: string
  due_date: string
  created_at: string
}

const STATUS_COLORS: Record<string, string> = {
  open: '#06b6d4',
  in_progress: '#8b5cf6',
  in_review: '#f59e0b',
  completed: '#10b981',
}

const PRIORITY_COLORS: Record<string, string> = {
  low: '#06b6d4',
  medium: '#8b5cf6',
  high: '#f59e0b',
  urgent: '#ef4444',
}

export default function DashboardPage() {
  const [tickets, setTickets] = useState<Ticket[]>([])
  const [loading, setLoading] = useState(true)
  const [filter, setFilter] = useState('all')
  const [counts, setCounts] = useState({ open: 0, in_review: 0, overdue: 0, completed: 0 })

  useEffect(() => {
    async function load() {
      const { data } = await supabase.from('tickets').select('*').order('created_at', { ascending: false })
      if (data) {
        const now = new Date().toISOString()
        setTickets(data)
        setCounts({
          open: data.filter(t => t.status === 'open').length,
          in_review: data.filter(t => t.status === 'in_review').length,
          completed: data.filter(t => t.status === 'completed').length,
          overdue: data.filter(t => t.status !== 'completed' && t.due_date && t.due_date < now).length,
        })
      }
      setLoading(false)
    }
    load()
  }, [])

  const filtered = filter === 'all' ? tickets : tickets.filter(t => t.status === filter)

  const handleLogout = async () => {
    await fetch('/api/auth/logout', { method: 'POST' })
    window.location.href = '/login'
  }

  const dueLabel = (due: string) => {
    const diff = Math.ceil((new Date(due).getTime() - Date.now()) / 86400000)
    if (diff < 0) return { text: `${Math.abs(diff)}d overdue`, urgent: true }
    if (diff === 0) return { text: 'Due today', urgent: true }
    if (diff <= 2) return { text: `${diff}d left`, urgent: true }
    return { text: new Date(due).toLocaleDateString('en-US', { month: 'short', day: 'numeric' }), urgent: false }
  }

  return (
    <div style={{ background: '#FF0000', minHeight: '100vh', padding: '60px 40px' }}>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Poppins:wght@500;600;700;800&family=JetBrains+Mono:wght@500&display=swap');

        @keyframes fadeInUp {
          from { opacity: 0; transform: translateY(20px); }
          to { opacity: 1; transform: translateY(0); }
        }

        @keyframes slideInRight {
          from { opacity: 0; transform: translateX(-20px); }
          to { opacity: 1; transform: translateX(0); }
        }

        @keyframes pulse-glow {
          0%, 100% { box-shadow: 0 0 20px rgba(6, 182, 212, 0.3); }
          50% { box-shadow: 0 0 40px rgba(6, 182, 212, 0.6); }
        }

        body { background: linear-gradient(135deg, #0f172a 0%, #1e293b 100%); margin: 0; }
        * { font-family: 'Poppins', system-ui, sans-serif; }
        a { text-decoration: none; }

        .stat-card {
          animation: fadeInUp 0.6s ease-out;
        }

        .stat-card:hover {
          transform: translateY(-8px) scale(1.02);
          box-shadow: 0 20px 60px rgba(0, 0, 0, 0.3);
        }

        .ticket-row {
          animation: slideInRight 0.4s ease-out;
        }

        .ticket-row:hover {
          background: rgba(6, 182, 212, 0.1) !important;
          border-left: 4px solid #06b6d4;
          padding-left: calc(20px - 4px) !important;
        }
      `}</style>

      {/* Header */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', marginBottom: '60px' }}>
        <div style={{ animation: 'fadeInUp 0.6s ease-out' }}>
          <h1 style={{ fontSize: '48px', fontWeight: '800', color: '#fff', margin: 0, letterSpacing: '-2px', background: 'linear-gradient(135deg, #06b6d4, #8b5cf6)', backgroundClip: 'text', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>
            Operations Hub
          </h1>
          <p style={{ fontSize: '16px', color: '#94a3b8', margin: '8px 0 0 0', fontWeight: '500' }}>
            Manage and track your tickets in real-time
          </p>
        </div>
        <div style={{ display: 'flex', gap: '12px', alignItems: 'center' }}>
          <Link href="/dashboard/new" style={{
            display: 'inline-flex', alignItems: 'center', gap: '10px',
            padding: '14px 28px', borderRadius: '12px', fontSize: '14px', fontWeight: '700',
            background: 'linear-gradient(135deg, #06b6d4, #0891b2)', color: '#fff',
            border: '2px solid #06b6d4',
            cursor: 'pointer',
            transition: 'all 0.3s ease',
            boxShadow: '0 10px 30px rgba(6, 182, 212, 0.3)',
          }}
            onMouseEnter={(e) => { e.currentTarget.style.transform = 'translateY(-4px)'; e.currentTarget.style.boxShadow = '0 20px 50px rgba(6, 182, 212, 0.6)'; }}
            onMouseLeave={(e) => { e.currentTarget.style.transform = 'translateY(0)'; e.currentTarget.style.boxShadow = '0 10px 30px rgba(6, 182, 212, 0.3)'; }}
          >
            ✨ New Ticket
          </Link>
          <button
            onClick={handleLogout}
            style={{
              display: 'inline-flex', alignItems: 'center', gap: '8px',
              padding: '12px 20px', borderRadius: '10px', fontSize: '14px', fontWeight: '600',
              background: 'rgba(255, 59, 48, 0.2)', color: '#ff3b30',
              border: '2px solid #ff3b30',
              cursor: 'pointer',
              transition: 'all 0.3s ease',
            }}
            onMouseEnter={(e) => { e.currentTarget.style.background = '#ff3b30'; e.currentTarget.style.color = '#fff'; e.currentTarget.style.transform = 'translateY(-2px)'; }}
            onMouseLeave={(e) => { e.currentTarget.style.background = 'rgba(255, 59, 48, 0.2)'; e.currentTarget.style.color = '#ff3b30'; e.currentTarget.style.transform = 'translateY(0)'; }}
          >
            🚪 Logout
          </button>
        </div>
      </div>

      {/* Stats Grid */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '20px', marginBottom: '60px' }}>
        {[
          { label: 'Open', value: counts.open, color: '#06b6d4', icon: '📌' },
          { label: 'In Review', value: counts.in_review, color: '#8b5cf6', icon: '👀' },
          { label: 'Overdue', value: counts.overdue, color: '#ef4444', icon: '⚠️' },
          { label: 'Completed', value: counts.completed, color: '#10b981', icon: '✓' },
        ].map(({ label, value, color, icon }) => (
          <div key={label} className="stat-card" style={{
            background: `linear-gradient(135deg, rgba(${parseInt(color.slice(1,3), 16)}, ${parseInt(color.slice(3,5), 16)}, ${parseInt(color.slice(5,7), 16)}, 0.1), rgba(${parseInt(color.slice(1,3), 16)}, ${parseInt(color.slice(3,5), 16)}, ${parseInt(color.slice(5,7), 16)}, 0.05))`,
            border: `2px solid ${color}`,
            borderRadius: '16px',
            padding: '28px',
            cursor: 'pointer',
            transition: 'all 0.3s cubic-bezier(0.34, 1.56, 0.64, 1)',
            backdropFilter: 'blur(10px)',
          }}>
            <div style={{ fontSize: '32px', marginBottom: '12px' }}>{icon}</div>
            <div style={{ fontSize: '13px', color: '#94a3b8', fontWeight: '600', letterSpacing: '1px', textTransform: 'uppercase' }}>
              {label}
            </div>
            <div style={{ fontSize: '42px', fontWeight: '800', color: color, marginTop: '12px', letterSpacing: '-1px' }}>
              {loading ? '—' : value}
            </div>
          </div>
        ))}
      </div>

      {/* Filters */}
      <div style={{ display: 'flex', gap: '12px', marginBottom: '40px', flexWrap: 'wrap' }}>
        {['all', 'open', 'in_progress', 'in_review', 'completed'].map((f, i) => (
          <button
            key={f}
            onClick={() => setFilter(f)}
            style={{
              padding: '10px 20px',
              borderRadius: '10px',
              fontSize: '13px',
              fontWeight: '700',
              cursor: 'pointer',
              background: filter === f ? 'linear-gradient(135deg, #06b6d4, #0891b2)' : 'rgba(255,255,255,0.1)',
              color: filter === f ? '#fff' : '#cbd5e1',
              border: `2px solid ${filter === f ? '#06b6d4' : '#475569'}`,
              transition: 'all 0.3s ease',
              animation: `fadeInUp 0.4s ease-out ${i * 0.05}s both`,
              textTransform: 'capitalize',
            }}
            onMouseEnter={(e) => { e.currentTarget.style.transform = 'translateY(-2px)'; }}
            onMouseLeave={(e) => { e.currentTarget.style.transform = 'translateY(0)'; }}
          >
            {f === 'all' ? '🎯 All' : f.replace('_', ' ')}
          </button>
        ))}
      </div>

      {/* Tickets List */}
      <div style={{ background: 'rgba(30, 41, 59, 0.8)', backdropFilter: 'blur(10px)', border: '2px solid #334155', borderRadius: '16px', overflow: 'hidden', boxShadow: '0 20px 60px rgba(0, 0, 0, 0.3)' }}>
        {loading ? (
          <div style={{ padding: '60px 20px', textAlign: 'center' }}>
            <div style={{ fontSize: '32px', marginBottom: '20px' }}>⏳</div>
            {[...Array(3)].map((_, i) => (
              <div key={i} style={{ height: '20px', background: 'rgba(148, 163, 184, 0.2)', borderRadius: '10px', marginBottom: '12px', animation: `pulse 2s ease-in-out ${i * 0.1}s infinite` }} />
            ))}
          </div>
        ) : filtered.length === 0 ? (
          <div style={{ padding: '80px 20px', textAlign: 'center' }}>
            <div style={{ fontSize: '48px', marginBottom: '20px' }}>🎉</div>
            <div style={{ fontSize: '18px', color: '#cbd5e1', marginBottom: '20px', fontWeight: '600' }}>
              All caught up! No tickets here.
            </div>
            <Link href="/dashboard/new" style={{ fontSize: '14px', color: '#06b6d4', fontWeight: '700', textDecoration: 'underline' }}>
              Create your first ticket →
            </Link>
          </div>
        ) : (
          <div>
            {filtered.map((ticket, idx) => {
              const color = STATUS_COLORS[ticket.status] || '#06b6d4'
              const priorityColor = PRIORITY_COLORS[ticket.priority] || '#06b6d4'
              const due = ticket.due_date ? dueLabel(ticket.due_date) : null
              const priorityEmoji = { low: '🟢', medium: '🟡', high: '🔴', urgent: '🔴' }[ticket.priority] || '⚪'

              return (
                <Link
                  key={ticket.id}
                  href={`/dashboard/${ticket.id}`}
                  className="ticket-row"
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '20px',
                    padding: '20px',
                    borderBottom: '1px solid #334155',
                    cursor: 'pointer',
                    transition: 'all 0.3s ease',
                    animation: `slideInRight 0.4s ease-out ${idx * 0.05}s both`,
                  }}
                  onMouseEnter={(e) => { e.currentTarget.style.background = 'rgba(6, 182, 212, 0.1)'; e.currentTarget.style.paddingLeft = '16px'; e.currentTarget.style.borderLeft = '4px solid #06b6d4'; }}
                  onMouseLeave={(e) => { e.currentTarget.style.background = 'transparent'; e.currentTarget.style.paddingLeft = '20px'; e.currentTarget.style.borderLeft = 'none'; }}
                >
                  {/* Status Dot */}
                  <div style={{ width: '12px', height: '12px', borderRadius: '50%', background: color, boxShadow: `0 0 10px ${color}`, flexShrink: 0 }} />

                  {/* Title */}
                  <div style={{ flex: 1 }}>
                    <div style={{ fontSize: '15px', color: '#e2e8f0', fontWeight: '700', marginBottom: '4px' }}>
                      {ticket.title}
                    </div>
                    <div style={{ fontSize: '12px', color: '#94a3b8', display: 'flex', gap: '12px' }}>
                      <span style={{ background: color + '20', color: color, padding: '4px 10px', borderRadius: '6px', fontWeight: '600', fontSize: '11px', textTransform: 'capitalize' }}>
                        {ticket.status.replace('_', ' ')}
                      </span>
                      <span>{ticket.type || 'general'}</span>
                    </div>
                  </div>

                  {/* Priority */}
                  <div style={{ display: 'flex', gap: '4px', alignItems: 'center' }}>
                    {priorityEmoji}
                    <span style={{ fontSize: '12px', color: priorityColor, fontWeight: '700', textTransform: 'capitalize' }}>
                      {ticket.priority}
                    </span>
                  </div>

                  {/* Due Date */}
                  <div style={{ fontSize: '12px', color: due?.urgent ? '#ef4444' : '#94a3b8', fontWeight: '600', minWidth: '80px', textAlign: 'right' }}>
                    {due ? due.text : '—'}
                  </div>

                  {/* Arrow */}
                  <div style={{ fontSize: '18px', transition: 'transform 0.3s ease' }}>→</div>
                </Link>
              )
            })}
          </div>
        )}
      </div>

      {!loading && filtered.length > 0 && (
        <div style={{ marginTop: '20px', fontSize: '13px', color: '#94a3b8', textAlign: 'right', fontWeight: '600' }}>
          {filtered.length} ticket{filtered.length !== 1 ? 's' : ''} displayed
        </div>
      )}
    </div>
  )
}