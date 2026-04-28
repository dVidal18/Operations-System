import { NextRequest, NextResponse } from 'next/server'

interface EmailPayload {
  to: string
  subject: string
  template: 'ticket-assigned' | 'content-ready' | 'approval-needed' | 'published'
  data: Record<string, any>
}

export async function POST(req: NextRequest) {
  try {
    const payload: EmailPayload = await req.json()

    const { to, subject, template, data } = payload

    // Email content templates
    const templates: Record<string, (data: any) => string> = {
      'ticket-assigned': (data) => `
        <h2>New Ticket Assigned</h2>
        <p>You have been assigned to: <strong>${data.title}</strong></p>
        <p>Priority: ${data.priority}</p>
        <p>Due Date: ${new Date(data.due_date).toLocaleDateString()}</p>
        <p><a href="${process.env.NEXT_PUBLIC_APP_URL}/dashboard/tickets/${data.ticketId}">View Ticket</a></p>
      `,
      'content-ready': (data) => `
        <h2>Content Ready for Review</h2>
        <p>Content for <strong>${data.title}</strong> is ready for your approval.</p>
        <p>Generated ${data.variantCount} content variants.</p>
        <p><a href="${process.env.NEXT_PUBLIC_APP_URL}/dashboard/tickets/${data.ticketId}">Review Content</a></p>
      `,
      'approval-needed': (data) => `
        <h2>Your Approval Needed</h2>
        <p><strong>${data.title}</strong> is waiting for your approval.</p>
        <p><a href="${process.env.NEXT_PUBLIC_APP_URL}/dashboard/tickets/${data.ticketId}">Approve Now</a></p>
      `,
      'published': (data) => `
        <h2>Content Published ✓</h2>
        <p><strong>${data.title}</strong> has been published to:</p>
        <ul>
          ${data.platforms.map((p: string) => `<li>${p}</li>`).join('')}
        </ul>
        <p>Published at: ${new Date(data.publishedAt).toLocaleString()}</p>
      `,
    }

    const htmlContent = templates[template]?.(data) || 'Email notification'

    // Use Resend, SendGrid, or other email service
    // For now, just log (in production, integrate with email service)
    console.log(`📧 Email to: ${to}`)
    console.log(`Subject: ${subject}`)
    console.log(`Template: ${template}`)
    console.log(`Content:\n${htmlContent}`)

    // TODO: Integrate with Resend/SendGrid/Mailgun
    // Example with Resend:
    /*
    const response = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${process.env.RESEND_API_KEY}`,
      },
      body: JSON.stringify({
        from: 'noreply@pixxel.com',
        to,
        subject,
        html: htmlContent,
      }),
    })

    if (!response.ok) {
      throw new Error('Failed to send email')
    }
    */

    return NextResponse.json({ success: true, sent: true }, { status: 200 })
  } catch (error) {
    console.error('Email notification error:', error)
    return NextResponse.json(
      { error: 'Failed to send email notification' },
      { status: 500 }
    )
  }
}
