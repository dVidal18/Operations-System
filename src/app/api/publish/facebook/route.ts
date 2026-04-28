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

    const metaAccessToken = process.env.META_ACCESS_TOKEN
    const facebookPageId = process.env.FACEBOOK_PAGE_ID

    if (!metaAccessToken || !facebookPageId) {
      return NextResponse.json(
        { error: 'Facebook credentials not configured' },
        { status: 400 }
      )
    }

    // Publish to Facebook
    const publishUrl = `https://graph.facebook.com/v18.0/${facebookPageId}/feed`

    const payload: any = {
      message: post.caption,
      access_token: metaAccessToken,
    }

    // Add media if present
    if (post.media_urls && post.media_urls.length > 0) {
      payload.link = post.media_urls[0] // Facebook feed post with link/image
      payload.picture = post.media_urls[0]
    }

    const response = await fetch(publishUrl, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    })

    if (!response.ok) {
      const error = await response.json()
      throw new Error(`Facebook API error: ${error.message}`)
    }

    const published = await response.json()

    // Update status
    await supabaseServer
      .from('scheduled_posts')
      .update({
        status: 'published',
        published_at: new Date().toISOString(),
        metadata: { facebook_id: published.id },
      })
      .eq('id', scheduledPostId)

    return NextResponse.json(
      { success: true, facebookId: published.id },
      { status: 200 }
    )
  } catch (error) {
    console.error('Facebook publish error:', error)
    return NextResponse.json(
      { error: 'Failed to publish to Facebook' },
      { status: 500 }
    )
  }
}
