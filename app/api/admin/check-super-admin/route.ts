import { createClient } from "@/lib/supabase/server"
import { NextResponse } from "next/server"

export async function GET() {
  try {
    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()

    if (!user) {
      return NextResponse.json({ isSuperAdmin: false })
    }

    const { data: adminUser } = await supabase
      .from('admin_users')
      .select('role')
      .eq('user_id', user.id)
      .single()

    return NextResponse.json({
      isSuperAdmin: adminUser?.role === 'super_admin'
    })
  } catch (error) {
    console.error('Check super admin error:', error)
    return NextResponse.json({ isSuperAdmin: false })
  }
}
