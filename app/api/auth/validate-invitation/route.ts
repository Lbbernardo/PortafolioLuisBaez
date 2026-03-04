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
    const { code, email } = await request.json()

    if (!code || !email) {
      return NextResponse.json(
        { valid: false, error: "Se requiere código y email" },
        { status: 400 }
      )
    }

    const hashedCode = await hashCode(code)
    const supabaseAdmin = getSupabaseAdmin()

    const { data: invitation, error } = await supabaseAdmin
      .from('admin_invitations')
      .select('*')
      .eq('invitation_code', hashedCode)
      .is('used_at', null)
      .single()

    if (error || !invitation) {
      return NextResponse.json(
        { valid: false, error: "Código de invitación inválido o ya utilizado" },
        { status: 200 }
      )
    }

    // Check if invitation is for this email
    if (invitation.email.toLowerCase() !== email.toLowerCase()) {
      return NextResponse.json(
        { valid: false, error: "Este código de invitación no corresponde a tu email" },
        { status: 200 }
      )
    }

    // Check if invitation has expired
    if (new Date(invitation.expires_at) < new Date()) {
      return NextResponse.json(
        { valid: false, error: "El código de invitación ha expirado" },
        { status: 200 }
      )
    }

    return NextResponse.json({
      valid: true,
      role: invitation.role
    })
  } catch (error) {
    console.error('Validation error:', error)
    return NextResponse.json(
      { valid: false, error: "Error al validar la invitación" },
      { status: 500 }
    )
  }
}
