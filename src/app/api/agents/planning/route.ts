import { Anthropic } from '@anthropic-ai/sdk'
import { supabaseServer } from '@/lib/supabase'
import { NextRequest, NextResponse } from 'next/server'

const anthropic = new Anthropic({
  apiKey: process.env.NEXT_PUBLIC_ANTHROPIC_API_KEY,
})

export async function POST(req: NextRequest) {
  try {
    const { clientId, month } = await req.json()

    // Fetch client details
    const { data: client, error: clientError } = await supabaseServer
      .from('clients')
      .select('*')
      .eq('id', clientId)
      .single()

    if (clientError || !client) {
      return NextResponse.json(
        { error: 'Client not found' },
        { status: 404 }
      )
    }

    // Generate calendar with Claude
    const prompt = `You are a content planning expert. Generate a complete monthly content calendar for a client.

Client: ${client.name}
Business Type: ${client.business_type || 'General'}
Tone: ${client.tone || 'Professional'}
Platforms: ${client.platforms?.join(', ') || 'Instagram, Facebook, LinkedIn'}
Historical Context: ${client.historical_context || 'N/A'}
Month: ${month}

Generate a JSON array with one object per posting day (not every day, just posting days). Include 4-5 posts for the month.

Response format (JSON array):
[
  {
    "date": "2026-04-15",
    "type": "Post",
    "ideas": ["idea1", "idea2"],
    "hooks": ["hook1", "hook2"],
    "suggested_copy_start": "Opening line...",
    "cta_options": ["CTA1", "CTA2"]
  }
]

Return ONLY valid JSON, no other text.`

    const message = await anthropic.messages.create({
      model: 'claude-opus-4-6',
      max_tokens: 2000,
      messages: [
        {
          role: 'user',
          content: prompt,
        },
      ],
    })

    // Parse response
    const content = message.content[0]
    if (content.type !== 'text') {
      throw new Error('Unexpected response type')
    }

    const calendar = JSON.parse(content.text)

    // Save to database
    const { data: savedCalendar, error: saveError } = await supabaseServer
      .from('planning_calendars')
      .insert([
        {
          client_id: clientId,
          month: month,
          calendar: calendar,
        },
      ])
      .select()

    if (saveError) {
      console.error('Error saving calendar:', saveError)
      return NextResponse.json(
        { error: 'Failed to save calendar' },
        { status: 500 }
      )
    }

    return NextResponse.json(
      { calendar: savedCalendar[0] },
      { status: 201 }
    )
  } catch (error) {
    console.error('Planning agent error:', error)
    return NextResponse.json(
      { error: 'Failed to generate calendar' },
      { status: 500 }
    )
  }
}
