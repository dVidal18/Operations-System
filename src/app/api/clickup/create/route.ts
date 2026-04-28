import { supabaseServer } from '@/lib/supabase'
import { NextRequest, NextResponse } from 'next/server'

export async function POST(req: NextRequest) {
  try {
    const { ticketId } = await req.json()

    const clickupToken = process.env.CLICKUP_API_TOKEN
    const clickupListId = process.env.CLICKUP_LIST_ID

    if (!clickupToken || !clickupListId) {
      return NextResponse.json(
        { error: 'ClickUp credentials not configured' },
        { status: 400 }
      )
    }

    // Fetch ticket details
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

    // Create task in ClickUp
    const taskPayload = {
      name: ticket.title,
      description: ticket.description,
      priority: ticket.priority === 'urgent' ? 1 : ticket.priority === 'high' ? 2 : 3,
      due_date: new Date(ticket.due_date).getTime(),
      custom_fields: [
        {
          id: 'objective',
          value: ticket.objective,
        },
        {
          id: 'cta',
          value: ticket.cta,
        },
      ],
    }

    const response = await fetch(
      `https://api.clickup.com/api/v2/list/${clickupListId}/task`,
      {
        method: 'POST',
        headers: {
          'Authorization': clickupToken,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(taskPayload),
      }
    )

    if (!response.ok) {
      const error = await response.json()
      throw new Error(`ClickUp API error: ${error.message}`)
    }

    const createdTask = await response.json()

    // Save ClickUp task ID to our database
    const { error: updateError } = await supabaseServer
      .from('tickets')
      .update({ clickup_task_id: createdTask.task.id })
      .eq('id', ticketId)

    if (updateError) {
      console.error('Error saving ClickUp task ID:', updateError)
    }

    return NextResponse.json(
      { taskId: createdTask.task.id, url: createdTask.task.url },
      { status: 201 }
    )
  } catch (error) {
    console.error('ClickUp create error:', error)
    return NextResponse.json(
      { error: 'Failed to create ClickUp task' },
      { status: 500 }
    )
  }
}
