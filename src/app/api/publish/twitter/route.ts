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

    const twitterBearerToken = process.env.TWITTER_BEARER_TOKEN

    if (!twitterBearerToken) {
      return NextResponse.json(
        { error: 'Twitter credentials not configured' },
        { status: 400 }
      )
    }

    // Prepare tweet payload
    const tweetPayload: any = {
      text: post.caption,
    }

    // Add media if present
    if (post.media_urls && post.media_urls.length > 0) {
      // Note: Would need to upload media first via /2/tweets/manage/upload
      // For now, just include the caption with links
      tweetPayload.text = `${post.caption}\n\n${post.media_urls.join('\n')}`
    }

    // Publish to Twitter
    const response = await fetch('https://api.twitter.com/2/tweets', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${twitterBearerToken}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(tweetPayload),
    })

    if (!response.ok) {
      const error = await response.json()
      throw new Error(`Twitter API error: ${JSON.stringify(error)}`)
    }

    const published = await response.json()

    // Update status
    await supabaseServer
      .from('scheduled_posts')
      .update({
        status: 'published',
        published_at: new Date().toISOString(),
        metadata: { twitter_id: published.data.id },
      })
      .eq('id', scheduledPostId)

    return NextResponse.json(
      { success: true, twitterId: published.data.id },
      { status: 200 }
    )
  } catch (error) {
    console.error('Twitter publish error:', error)
    return NextResponse.json(
      { error: 'Failed to publish to Twitter' },
      { status: 500 }
    )
  }
}
