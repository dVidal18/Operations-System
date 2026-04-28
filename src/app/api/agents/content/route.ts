import { Anthropic } from '@anthropic-ai/sdk'
import { supabaseServer } from '@/lib/supabase'
import { NextRequest, NextResponse } from 'next/server'

const anthropic = new Anthropic({
  apiKey: process.env.NEXT_PUBLIC_ANTHROPIC_API_KEY,
})

const PLATFORMS = ['instagram', 'facebook', 'linkedin', 'twitter']

export async function POST(req: NextRequest) {
  try {
    const { ticketId } = await req.json()

    // Fetch ticket details
    const { data: ticket, error: ticketError } = await supabaseServer
      .from('tickets')
      .select('*')
      .eq('id', ticketId)
      .single()

    if (ticketError || !ticket) {
      return NextResponse.json(
        { error: 'Ticket not found' },
        { status: 404 }
      )
    }

    // Fetch client details for tone/context
    const { data: client } = await supabaseServer
      .from('clients')
      .select('*')
      .eq('id', ticket.client_id)
      .single()

    const variants: any[] = []

    // Generate variants for each platform
    for (const platform of PLATFORMS) {
      const prompt = `You are a professional copywriter. Generate a social media caption for a ${platform} post.

Brief: ${ticket.description}
CTA: ${ticket.cta || 'Learn more'}
Tone: ${client?.tone || 'Professional'}
Objective: ${ticket.objective}

Generate ONE caption optimized for ${platform}. Keep it concise and engaging.

Response format (JSON):
{
  "copy_text": "The caption text here...",
  "hashtags": "#hashtag1 #hashtag2 #hashtag3",
  "hooks": ["hook1", "hook2"],
  "cta_variant": "Custom CTA for this platform"
}

Return ONLY valid JSON, no other text.`

      const message = await anthropic.messages.create({
        model: 'claude-opus-4-6',
        max_tokens: 500,
        messages: [
          {
            role: 'user',
            content: prompt,
          },
        ],
      })

      const content = message.content[0]
      if (content.type !== 'text') {
        throw new Error('Unexpected response type')
      }

      const variant = JSON.parse(content.text)

      // Save variant to database
      const { data: savedVariant, error: saveError } = await supabaseServer
        .from('content_generations')
        .insert([
          {
            ticket_id: ticketId,
            prompt: `Copy for ${platform}`,
            generated_content: variant.copy_text,
            platform: platform,
            status: 'draft',
          },
        ])
        .select()

      if (!saveError && savedVariant) {
        variants.push({
          id: savedVariant[0].id,
          platform,
          ...variant,
        })
      }
    }

    return NextResponse.json(
      { variants },
      { status: 201 }
    )
  } catch (error) {
    console.error('Content agent error:', error)
    return NextResponse.json(
      { error: 'Failed to generate content' },
      { status: 500 }
    )
  }
}
