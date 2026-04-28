import { supabaseServer } from '@/lib/supabase'
import { NextRequest, NextResponse } from 'next/server'

export async function POST(req: NextRequest) {
  try {
    const { scheduledPostId } = await req.json()

    // Fetch the scheduled post
    const { data: post, error: postError } = await supabaseServer
      .from('scheduled_posts')
      .select('*')
      .eq('id', scheduledPostId)
      .single()

    if (postError || !post) {
      return NextResponse.json(
        { error: 'Scheduled post not found' },
        { status: 404 }
      )
    }

    // TODO: Get Meta API token from env
    const metaAccessToken = process.env.META_ACCESS_TOKEN
    const instagramBusinessAccountId = process.env.INSTAGRAM_BUSINESS_ACCOUNT_ID

    if (!metaAccessToken || !instagramBusinessAccountId) {
      return NextResponse.json(
        { error: 'Instagram credentials not configured' },
        { status: 400 }
      )
    }

    // Create container for the media
    const containerUrl = `https://graph.instagram.com/v18.0/${instagramBusinessAccountId}/media`

    const containerPayload = {
      media_type: 'CAROUSEL', // or IMAGE, VIDEO
      children: post.media_urls || [], // Image/video URLs
      caption: post.caption,
      access_token: metaAccessToken,
    }

    const containerResponse = await fetch(containerUrl, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(containerPayload),
    })

    if (!containerResponse.ok) {
      const error = await containerResponse.json()
      throw new Error(`Instagram API error: ${error.message}`)
    }

    const { id: mediaContainerId } = await containerResponse.json()

    // Publish the container
    const publishUrl = `https://graph.instagram.com/v18.0/${instagramBusinessAccountId}/media_publish`
    const publishResponse = await fetch(publishUrl, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        creation_id: mediaContainerId,
        access_token: metaAccessToken,
      }),
    })

    if (!publishResponse.ok) {
      throw new Error('Failed to publish to Instagram')
    }

    const published = await publishResponse.json()

    // Update status in database
    await supabaseServer
      .from('scheduled_posts')
      .update({
        status: 'published',
        published_at: new Date().toISOString(),
        metadata: { instagram_id: published.id },
      })
      .eq('id', scheduledPostId)

    return NextResponse.json(
      { success: true, instagramId: published.id },
      { status: 200 }
    )
  } catch (error) {
    console.error('Instagram publish error:', error)
    return NextResponse.json(
      { error: 'Failed to publish to Instagram' },
      { status: 500 }
    )
  }
}
