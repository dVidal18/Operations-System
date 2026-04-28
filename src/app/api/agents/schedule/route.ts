import { supabaseServer } from '@/lib/supabase'
import { NextRequest, NextResponse } from 'next/server'

export async function POST(req: NextRequest) {
  try {
    const { ticketId, scheduledDate } = await req.json()

    // Fetch ticket
    const { data: ticket } = await supabaseServer
      .from('tickets')
      .select('*')
      .eq('id', ticketId)
      .single()

    if (!ticket) {
      return NextResponse.json(
        { error: 'Ticket not found' },
        { status: 404 }
      )
    }

    // Fetch approved variants for this ticket
    const { data: variants } = await supabaseServer
      .from('content_generations')
      .select('*')
      .eq('ticket_id', ticketId)
      .eq('status', 'approved')

    if (!variants || variants.length === 0) {
      return NextResponse.json(
        { error: 'No approved content variants found' },
        { status: 400 }
      )
    }

    const scheduledPosts: any[] = []

    // Create scheduled_posts record for each platform
    for (const variant of variants) {
      const { data: scheduledPost, error: scheduleError } = await supabaseServer
        .from('scheduled_posts')
        .insert([
          {
            ticket_id: ticketId,
            content_variant_id: variant.id,
            platform: variant.platform,
            scheduled_time: scheduledDate,
            caption: variant.generated_content,
            status: 'scheduled',
            metadata: {
              created_at: new Date().toISOString(),
              scheduled_by: 'content-agent',
            },
          },
        ])
        .select()

      if (!scheduleError && scheduledPost) {
        scheduledPosts.push(scheduledPost[0])
      }
    }

    return NextResponse.json(
      { scheduledPosts, count: scheduledPosts.length },
      { status: 201 }
    )
  } catch (error) {
    console.error('Schedule agent error:', error)
    return NextResponse.json(
      { error: 'Failed to schedule posts' },
      { status: 500 }
    )
  }
}
