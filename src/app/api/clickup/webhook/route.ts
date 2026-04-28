import { supabaseServer } from '@/lib/supabase'
import { NextRequest, NextResponse } from 'next/server'

// Map ClickUp status to our status
const statusMap: Record<string, string> = {
  'Open': 'open',
  'In Progress': 'in_progress',
  'In Review': 'in_review',
  'Completed': 'completed',
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json()

    // TODO: Verify webhook signature (optional but recommended)
    // const webhookSecret = process.env.CLICKUP_WEBHOOK_SECRET

    // ClickUp sends event data
    const event = body.event
    const taskId = body.task_id

    if (!event || !taskId) {
      return NextResponse.json(
        { error: 'Invalid webhook payload' },
        { status: 400 }
      )
    }

    // Handle different event types
    if (event === 'taskStatusUpdated') {
      const newStatus = body.status

      // Find our ticket by ClickUp task ID
      const { data: ticket } = await supabaseServer
        .from('tickets')
        .select('id')
        .eq('clickup_task_id', taskId)
        .single()

      if (ticket) {
        // Map ClickUp status to our status and update
        const mappedStatus = statusMap[newStatus] || newStatus.toLowerCase()

        const { error: updateError } = await supabaseServer
          .from('tickets')
          .update({ status: mappedStatus })
          .eq('id', ticket.id)

        if (updateError) {
          console.error('Error updating ticket status:', updateError)
        }
      }
    }

    if (event === 'taskAssigneeUpdated') {
      const assignee = body.assignee

      const { data: ticket } = await supabaseServer
        .from('tickets')
        .select('id')
        .eq('clickup_task_id', taskId)
        .single()

      if (ticket && assignee) {
        await supabaseServer
          .from('tickets')
          .update({ assigned_to: assignee.username })
          .eq('id', ticket.id)
      }
    }

    if (event === 'taskDeleted') {
      // Mark ticket as archived/deleted
      const { data: ticket } = await supabaseServer
        .from('tickets')
        .select('id')
        .eq('clickup_task_id', taskId)
        .single()

      if (ticket) {
        await supabaseServer
          .from('tickets')
          .update({ status: 'archived' })
          .eq('id', ticket.id)
      }
    }

    return NextResponse.json({ success: true }, { status: 200 })
  } catch (error) {
    console.error('Webhook error:', error)
    return NextResponse.json(
      { error: 'Webhook processing failed' },
      { status: 500 }
    )
  }
}
