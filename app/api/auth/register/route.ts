import { createClient } from "@supabase/supabase-js"
import { NextResponse } from "next/server"

function getSupabaseAdmin() {
  return createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.SUPABASE_SERVICE_ROLE_KEY!
  )
}

// Hash invitation code
async function hashCode(code: string): Promise<string> {
  const encoder = new TextEncoder()
  const data = encoder.encode(code)
  const hashBuffer = await crypto.subtle.digest('SHA-256', data)
  const hashArray = Array.from(new Uint8Array(hashBuffer))
  return hashArray.map(byte => byte.toString(16).padStart(2, '0')).join('')
}

export async function POST(request: Request) {
  try {
    const { code, email, userId } = await request.json()

    if (!code || !email || !userId) {
      return NextResponse.json(
        { success: false, error: "Datos incompletos" },
        { status: 400 }
      )
    }

    const hashedCode = await hashCode(code)
    const supabaseAdmin = getSupabaseAdmin()

    // Verify and get invitation
    const { data: invitation, error: invError } = await supabaseAdmin
      .from('admin_invitations')
      .select('*')
      .eq('invitation_code', hashedCode)
      .is('used_at', null)
      .single()

    if (invError || !invitation) {
      return NextResponse.json(
        { success: false, error: "Invitación inválida" },
        { status: 400 }
      )
    }

    // Verify email matches
    if (invitation.email.toLowerCase() !== email.toLowerCase()) {
      return NextResponse.json(
        { success: false, error: "Email no coincide con la invitación" },
        { status: 400 }
      )
    }

    // Check expiration
    if (new Date(invitation.expires_at) < new Date()) {
      return NextResponse.json(
        { success: false, error: "Invitación expirada" },
        { status: 400 }
      )
    }

    // Create admin user record
    const { error: adminError } = await supabaseAdmin
      .from('admin_users')
      .insert({
        user_id: userId,
        email: email.toLowerCase(),
        role: invitation.role
      })

    if (adminError) {
      console.error('Error creating admin user:', adminError)
      return NextResponse.json(
        { success: false, error: "Error al crear usuario administrador" },
        { status: 500 }
      )
    }

    // Mark invitation as used
    await supabaseAdmin
      .from('admin_invitations')
      .update({ used_at: new Date().toISOString() })
      .eq('id', invitation.id)

    return NextResponse.json({ success: true })
  } catch (error) {
    console.error('Registration error:', error)
    return NextResponse.json(
      { success: false, error: "Error en el registro" },
      { status: 500 }
    )
  }
}
