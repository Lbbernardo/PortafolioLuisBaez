import { createClient } from "@supabase/supabase-js"
import { NextResponse } from "next/server"

function getSupabaseAdmin() {
  return createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.SUPABASE_SERVICE_ROLE_KEY!
  )
}

export async function POST(request: Request) {
  try {
    const { userId } = await request.json()

    if (!userId) {
      return NextResponse.json({ isAdmin: false, role: null })
    }

    const supabaseAdmin = getSupabaseAdmin()
    const { data: adminUser } = await supabaseAdmin
      .from('admin_users')
      .select('role')
      .eq('user_id', userId)
      .single()

    return NextResponse.json({
      isAdmin: !!adminUser,
      role: adminUser?.role || null
    })
  } catch (error) {
    console.error('Check admin error:', error)
    return NextResponse.json({ isAdmin: false, role: null })
  }
}
