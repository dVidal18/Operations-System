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
  type?: string
}

const STATUS_CONFIG: Record<string, { label: string; color: string; bg: string; dot: string }> = {
  open: { label: 'Open', color: '#60a5fa', bg: 'rgba(96,165,250,0.08)', dot: '#60a5fa' },
  in_progress: { label: 'In Progress', color: '#a78bfa', bg: 'rgba(167,139,250,0.08)', dot: '#a78bfa' },
  in_review: { label: 'In Review', color: '#fbbf24', bg: 'rgba(251,191,36,0.08)', dot: '#fbbf24' },
  completed: { label: 'Completed', color: '#34d399', bg: 'rgba(52,211,153,0.08)', dot: '#34d399' },
}

const PRIORITY_CONFIG: Record<string, { color: string; bars: number }> = {
  low: { color: '#555', bars: 1 },
  medium: { color: '#fbbf24', bars: 2 },
  high: { color: '#f97316', bars: 3 },
  urgent: { color: '#f43f5e', bars: 4 },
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

  const dueLabel = (due: string) => {
    const diff = Math.ceil((new Date(due).getTime() - Date.now()) / 86400000)
    if (diff < 0) return { text: `${Math.abs(diff)}d overdue`, urgent: true }
    if (diff === 0) return { text: 'Due today', urgent: true }
    if (diff <= 2) return { text: `${diff}d left`, urgent: true }
    return { text: new Date(due).toLocaleDateString('en-US', { month: 'short', day: 'numeric' }), urgent: false }
  }

  const s = {
    page: { padding: '40px 48px', maxWidth: '1100px' } as React.CSSProperties,
    heading: { fontSize: '22px', fontWeight: '600', color: '#fff', letterSpacing: '-0.03em', marginBottom: '4px' } as React.CSSProperties,
    sub: { fontSize: '13px', color: '#555', marginBottom: '36px' } as React.CSSProperties,
    statsGrid: { display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '12px', marginBottom: '32px' } as React.CSSProperties,
    statCard: (accent: string): React.CSSProperties => ({
      background: '#111', border: `1px solid #1f1f1f`,
      borderRadius: '10px', padding: '18px 20px',
      borderTop: `2px solid ${accent}`,
    }),
    statLabel: { fontSize: '11px', color: '#555', letterSpacing: '0.08em', textTransform: 'uppercase' as const, marginBottom: '8px' },
    statValue: (color: string): React.CSSProperties => ({ fontSize: '28px', fontWeight: '700', color, letterSpacing: '-0.04em' }),
    filterRow: { display: 'flex', gap: '4px', marginBottom: '16px' } as React.CSSProperties,
    filterBtn: (active: boolean): React.CSSProperties => ({
      padding: '6px 14px', borderRadius: '6px', fontSize: '12px', cursor: 'pointer',
      background: active ? '#1a1a2e' : 'transparent',
      color: active ? '#818cf8' : '#555',
      border: active ? '1px solid #2d2d5e' : '1px solid transparent',
      transition: 'all 0.15s',
    }),
    table: { background: '#111', border: '1px solid #1f1f1f', borderRadius: '12px', overflow: 'hidden' } as React.CSSProperties,
    tableHeader: { display: 'grid', gridTemplateColumns: '1fr 120px 100px 80px 90px', gap: '16px', padding: '12px 20px', borderBottom: '1px solid #1f1f1f' } as React.CSSProperties,
    tableHeaderCell: { fontSize: '11px', color: '#444', letterSpacing: '0.08em', textTransform: 'uppercase' as const },
    row: { display: 'grid', gridTemplateColumns: '1fr 120px 100px 80px 90px', gap: '16px', padding: '14px 20px', borderBottom: '1px solid #141414', alignItems: 'center', textDecoration: 'none', transition: 'background 0.1s' } as React.CSSProperties,
    emptyState: { padding: '64px 20px', textAlign: 'center' as const, color: '#444' },
  }

  return (
    <div style={s.page}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '32px' }}>
        <div>
          <h1 style={s.heading}>Dashboard</h1>
          <p style={s.sub}>Content pipeline · {new Date().toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' })}</p>
        </div>
        <Link href="/dashboard/new" style={{
          display: 'inline-flex', alignItems: 'center', gap: '8px',
          padding: '9px 18px', borderRadius: '8px', fontSize: '13px', fontWeight: '500',
          background: 'linear-gradient(135deg, #6366f1, #8b5cf6)', color: '#fff',
          textDecoration: 'none', letterSpacing: '-0.01em',
        }}>
          + New Ticket
        </Link>
      </div>

      {/* Stats */}
      <div style={s.statsGrid}>
        {[
          { label: 'Open', value: counts.open, color: '#60a5fa', accent: '#60a5fa' },
          { label: 'In Review', value: counts.in_review, color: '#fbbf24', accent: '#fbbf24' },
          { label: 'Overdue', value: counts.overdue, color: counts.overdue > 0 ? '#f43f5e' : '#444', accent: counts.overdue > 0 ? '#f43f5e' : '#1f1f1f' },
          { label: 'Completed', value: counts.completed, color: '#34d399', accent: '#34d399' },
        ].map(({ label, value, color, accent }) => (
          <div key={label} style={s.statCard(accent)}>
            <div style={s.statLabel}>{label}</div>
            <div style={s.statValue(color)}>{loading ? '—' : value}</div>
          </div>
        ))}
      </div>

      {/* Filters */}
      <div style={s.filterRow}>
        {['all', 'open', 'in_progress', 'in_review', 'completed'].map(f => (
          <button key={f} onClick={() => setFilter(f)} style={s.filterBtn(filter === f)}>
            {f === 'all' ? 'All' : f.replace('_', ' ')}
          </button>
        ))}
      </div>

      {/* Table */}
      <div style={s.table}>
        <div style={s.tableHeader}>
          <span style={s.tableHeaderCell}>Title</span>
          <span style={s.tableHeaderCell}>Status</span>
          <span style={s.tableHeaderCell}>Priority</span>
          <span style={s.tableHeaderCell}>Type</span>
          <span style={{ ...s.tableHeaderCell, textAlign: 'right' }}>Due</span>
        </div>

        {loading ? (
          [...Array(5)].map((_, i) => (
            <div key={i} style={{ ...s.row, opacity: 0.3 }}>
              <div style={{ height: '14px', background: '#1f1f1f', borderRadius: '4px', width: `${40 + i * 10}%` }} />
              <div style={{ height: '22px', background: '#1f1f1f', borderRadius: '20px', width: '80px' }} />
              <div style={{ height: '14px', background: '#1f1f1f', borderRadius: '4px', width: '60px' }} />
              <div style={{ height: '14px', background: '#1f1f1f', borderRadius: '4px', width: '50px' }} />
              <div style={{ height: '14px', background: '#1f1f1f', borderRadius: '4px', width: '50px', marginLeft: 'auto' }} />
            </div>
          ))
        ) : filtered.length === 0 ? (
          <div style={s.emptyState}>
            <div style={{ fontSize: '32px', marginBottom: '12px' }}>◻</div>
            <div style={{ fontSize: '14px', marginBottom: '8px', color: '#555' }}>No tickets</div>
            <Link href="/dashboard/new" style={{ fontSize: '13px', color: '#6366f1', textDecoration: 'none' }}>Create your first ticket →</Link>
          </div>
        ) : (
          filtered.map(ticket => {
            const st = STATUS_CONFIG[ticket.status] || STATUS_CONFIG.open
            const pr = PRIORITY_CONFIG[ticket.priority] || PRIORITY_CONFIG.low
            const due = ticket.due_date ? dueLabel(ticket.due_date) : null
            return (
              <Link key={ticket.id} href={`/dashboard/${ticket.id}`} style={s.row}
                onMouseEnter={e => (e.currentTarget.style.background = '#151515')}
                onMouseLeave={e => (e.currentTarget.style.background = 'transparent')}
              >
                <span style={{ fontSize: '13px', color: '#ccc', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                  {ticket.title}
                </span>

                <span style={{
                  display: 'inline-flex', alignItems: 'center', gap: '6px',
                  padding: '4px 10px', borderRadius: '20px', fontSize: '11px', fontWeight: '500',
                  background: st.bg, color: st.color, width: 'fit-content',
                }}>
                  <span style={{ width: '5px', height: '5px', borderRadius: '50%', background: st.dot, flexShrink: 0 }} />
                  {st.label}
                </span>

                <div style={{ display: 'flex', alignItems: 'flex-end', gap: '2px' }}>
                  {[1, 2, 3, 4].map(n => (
                    <div key={n} style={{
                      width: '3px', borderRadius: '2px',
                      height: `${6 + n * 3}px`,
                      background: n <= pr.bars ? pr.color : '#222',
                      transition: 'background 0.15s',
                    }} />
                  ))}
                  <span style={{ fontSize: '11px', color: '#555', marginLeft: '6px' }}>{ticket.priority}</span>
                </div>

                <span style={{ fontSize: '11px', color: '#555' }}>{ticket.type || '—'}</span>

                <span style={{ fontSize: '11px', color: due?.urgent ? '#f43f5e' : '#555', textAlign: 'right' }}>
                  {due ? due.text : '—'}
                </span>
              </Link>
            )
          })
        )}
      </div>

      {!loading && filtered.length > 0 && (
        <div style={{ marginTop: '12px', fontSize: '11px', color: '#333', textAlign: 'right' }}>
          {filtered.length} ticket{filtered.length !== 1 ? 's' : ''}
        </div>
      )}
    </div>
  )
}