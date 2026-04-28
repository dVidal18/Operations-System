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

    const linkedinAccessToken = process.env.LINKEDIN_ACCESS_TOKEN
    const linkedinOrgId = process.env.LINKEDIN_ORG_ID

    if (!linkedinAccessToken || !linkedinOrgId) {
      return NextResponse.json(
        { error: 'LinkedIn credentials not configured' },
        { status: 400 }
      )
    }

    // Create post content
    const postContent: any = {
      actor: `urn:li:organization:${linkedinOrgId}`,
      lifecycleState: 'PUBLISHED',
      specificContent: {
        'com.linkedin.ugc.ShareContent': {
          shareCommentary: {
            text: post.caption,
          },
          shareMediaCategory: 'ARTICLE',
        },
      },
      visibility: {
        'com.linkedin.ugc.MemberNetworkVisibility': 'PUBLIC',
      },
    }

    // Add media if present
    if (post.media_urls && post.media_urls.length > 0) {
      postContent.specificContent['com.linkedin.ugc.ShareContent'].media = [
        {
          status: 'READY',
          description: {
            text: post.caption,
          },
          originalUrl: post.media_urls[0],
        },
      ]
    }

    // Publish to LinkedIn
    const response = await fetch('https://api.linkedin.com/v2/ugcPosts', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${linkedinAccessToken}`,
        'Content-Type': 'application/json',
        'LinkedIn-Version': '202305',
      },
      body: JSON.stringify(postContent),
    })

    if (!response.ok) {
      const error = await response.json()
      throw new Error(`LinkedIn API error: ${error.message}`)
    }

    const published = await response.json()

    // Update status
    await supabaseServer
      .from('scheduled_posts')
      .update({
        status: 'published',
        published_at: new Date().toISOString(),
        metadata: { linkedin_id: published.id },
      })
      .eq('id', scheduledPostId)

    return NextResponse.json(
      { success: true, linkedinId: published.id },
      { status: 200 }
    )
  } catch (error) {
    console.error('LinkedIn publish error:', error)
    return NextResponse.json(
      { error: 'Failed to publish to LinkedIn' },
      { status: 500 }
    )
  }
}
