import { supabaseServer } from '@/lib/supabase'
import { NextResponse } from 'next/server'

export async function GET() {
  try {
    // Simple health check - just verify Supabase connection
    const { error } = await supabaseServer.from('tickets').select('*', { count: 'exact', head: true })

    if (error) {
      return NextResponse.json(
        { ok: false, error: error.message },
        { status: 500 }
      )
    }

    return NextResponse.json({
      ok: true,
      message: 'Supabase connected',
      timestamp: new Date().toISOString(),
    })
  } catch (err) {
    return NextResponse.json(
      {
        ok: false,
        error: err instanceof Error ? err.message : 'Unknown error',
      },
      { status: 500 }
    )
  }
}
