import { createClient } from "@supabase/supabase-js"
import { NextResponse } from "next/server"
import { headers } from "next/headers"

function getSupabaseAdmin() {
  return createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.SUPABASE_SERVICE_ROLE_KEY!
  )
}

const MAX_ATTEMPTS = 5
const WINDOW_MINUTES = 15

export async function GET() {
  try {
    const headersList = await headers()
    const ip = headersList.get('x-forwarded-for')?.split(',')[0] || 
               headersList.get('x-real-ip') || 
               'unknown'

    const windowStart = new Date(Date.now() - WINDOW_MINUTES * 60 * 1000).toISOString()
    const supabaseAdmin = getSupabaseAdmin()

    const { count } = await supabaseAdmin
      .from('login_attempts')
      .select('*', { count: 'exact', head: true })
      .eq('ip_address', ip)
      .eq('success', false)
      .gte('created_at', windowStart)

    const attempts = count || 0
    const allowed = attempts < MAX_ATTEMPTS
    const remainingAttempts = Math.max(0, MAX_ATTEMPTS - attempts)

    // Calculate retry time if blocked
    let retryAfter = 0
    if (!allowed) {
      const { data: oldestAttempt } = await supabaseAdmin
        .from('login_attempts')
        .select('created_at')
        .eq('ip_address', ip)
        .eq('success', false)
        .gte('created_at', windowStart)
        .order('created_at', { ascending: true })
        .limit(1)
        .single()

      if (oldestAttempt) {
        const oldestTime = new Date(oldestAttempt.created_at).getTime()
        const windowEnd = oldestTime + WINDOW_MINUTES * 60 * 1000
        retryAfter = Math.max(0, Math.ceil((windowEnd - Date.now()) / 1000))
      }
    }

    return NextResponse.json({
      allowed,
      remainingAttempts,
      retryAfter
    })
  } catch (error) {
    console.error('Rate limit check error:', error)
    // On error, allow the request (fail open for availability)
    return NextResponse.json({
      allowed: true,
      remainingAttempts: MAX_ATTEMPTS,
      retryAfter: 0
    })
  }
}
