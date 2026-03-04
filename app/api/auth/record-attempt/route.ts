import { createClient } from "@supabase/supabase-js"
import { NextResponse } from "next/server"
import { headers } from "next/headers"

function getSupabaseAdmin() {
  return createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.SUPABASE_SERVICE_ROLE_KEY!
  )
}

export async function POST(request: Request) {
  try {
    const { email, success } = await request.json()
    const headersList = await headers()
    const ip = headersList.get('x-forwarded-for')?.split(',')[0] || 
               headersList.get('x-real-ip') || 
               'unknown'

    const supabaseAdmin = getSupabaseAdmin()
    await supabaseAdmin.from('login_attempts').insert({
      ip_address: ip,
      email: email || null,
      success: success || false
    })

    return NextResponse.json({ recorded: true })
  } catch (error) {
    console.error('Record attempt error:', error)
    return NextResponse.json({ recorded: false }, { status: 500 })
  }
}
