import { NextRequest, NextResponse } from 'next/server'
import { supabaseServer } from '@/lib/supabase'
import { ticketSchema } from '@/lib/validation'
import { logger } from '@/lib/logger'

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const status = searchParams.get('status')
    const clientId = searchParams.get('clientId')
    const assignedTo = searchParams.get('assignedTo')

    let query = supabaseServer.from('tickets').select('*')

    if (status && ['open', 'in_progress', 'in_review', 'completed'].includes(status)) {
      query = query.eq('status', status)
    }
    if (clientId) query = query.eq('client_id', clientId)
    if (assignedTo) query = query.eq('assigned_to', assignedTo)

    const { data, error } = await query.order('created_at', { ascending: false })

    if (error) throw error

    return NextResponse.json(data || [])
  } catch (error) {
    logger.error('Error fetching tickets:', error)
    return NextResponse.json({ error: 'Failed to fetch tickets' }, { status: 500 })
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()

    // Validate input
    const validatedData = ticketSchema.parse(body)

    // Create ticket
    const { data, error } = await supabaseServer
      .from('tickets')
      .insert([
        {
          ...validatedData,
          status: 'open',
        },
      ])
      .select()

    if (error) throw error

    return NextResponse.json({ id: data?.[0]?.id, ticket: data?.[0] }, { status: 201 })
  } catch (error) {
    logger.error('Error creating ticket:', error)

    if (error instanceof Error && error.name === 'ZodError') {
      return NextResponse.json({ error: 'Invalid input format' }, { status: 400 })
    }

    return NextResponse.json({ error: 'Failed to create ticket' }, { status: 500 })
  }
}
