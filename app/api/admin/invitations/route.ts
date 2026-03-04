import { createClient } from "@/lib/supabase/server"
import { createClient as createAdminClient } from "@supabase/supabase-js"
import { NextResponse } from "next/server"

function getSupabaseAdmin() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY
  
  if (!url || !key) {
    throw new Error('Missing Supabase environment variables')
  }
  
  return createAdminClient(url, key)
}

// Generate cryptographically secure invitation code
function generateCode(): string {
  const array = new Uint8Array(32)
  crypto.getRandomValues(array)
  return Array.from(array, byte => byte.toString(16).padStart(2, '0')).join('')
}

// Hash code for storage
async function hashCode(code: string): Promise<string> {
  const encoder = new TextEncoder()
  const data = encoder.encode(code)
  const hashBuffer = await crypto.subtle.digest('SHA-256', data)
  const hashArray = Array.from(new Uint8Array(hashBuffer))
  return hashArray.map(byte => byte.toString(16).padStart(2, '0')).join('')
}

// GET - List invitations (super admin only)
export async function GET() {
  try {
    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()

    if (!user) {
      return NextResponse.json({ error: 'No autorizado' }, { status: 401 })
    }

    // Check if user is super admin
    const { data: adminUser } = await supabase
      .from('admin_users')
      .select('role')
      .eq('user_id', user.id)
      .single()

    if (adminUser?.role !== 'super_admin') {
      return NextResponse.json({ error: 'Acceso denegado' }, { status: 403 })
    }

    // Get invitations using admin client to bypass RLS
    const supabaseAdmin = getSupabaseAdmin()
    const { data: invitations, error } = await supabaseAdmin
      .from('admin_invitations')
      .select('id, email, role, expires_at, used_at, created_at')
      .order('created_at', { ascending: false })
      .limit(50)

    if (error) {
      console.error('Error fetching invitations:', error)
      return NextResponse.json({ invitations: [] })
    }

    return NextResponse.json({ invitations })
  } catch (error) {
    console.error('Get invitations error:', error)
    return NextResponse.json({ error: 'Error interno' }, { status: 500 })
  }
}

// POST - Create invitation (super admin only)
export async function POST(request: Request) {
  try {
    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()

    if (!user) {
      return NextResponse.json({ error: 'No autorizado' }, { status: 401 })
    }

    // Check if user is super admin
    const { data: adminUser } = await supabase
      .from('admin_users')
      .select('role')
      .eq('user_id', user.id)
      .single()

    if (adminUser?.role !== 'super_admin') {
      return NextResponse.json({ error: 'Acceso denegado' }, { status: 403 })
    }

    const { email, role } = await request.json()

    if (!email || !role) {
      return NextResponse.json({ error: 'Email y rol son requeridos' }, { status: 400 })
    }

    if (!['admin', 'super_admin'].includes(role)) {
      return NextResponse.json({ error: 'Rol inválido' }, { status: 400 })
    }

    const supabaseAdmin = getSupabaseAdmin()

    // Check if email already has pending invitation
    const { data: existingInvitation } = await supabaseAdmin
      .from('admin_invitations')
      .select('id')
      .eq('email', email.toLowerCase())
      .is('used_at', null)
      .gt('expires_at', new Date().toISOString())
      .single()

    if (existingInvitation) {
      return NextResponse.json(
        { error: 'Ya existe una invitación pendiente para este email' },
        { status: 400 }
      )
    }

    // Check if email is already an admin
    const { data: existingAdmin } = await supabaseAdmin
      .from('admin_users')
      .select('id')
      .eq('email', email.toLowerCase())
      .single()

    if (existingAdmin) {
      return NextResponse.json(
        { error: 'Este email ya está registrado como administrador' },
        { status: 400 }
      )
    }

    // Generate invitation code
    const code = generateCode()
    const hashedCode = await hashCode(code)
    const expiresAt = new Date(Date.now() + 48 * 60 * 60 * 1000) // 48 hours

    // Create invitation
    const { error: insertError } = await supabaseAdmin
      .from('admin_invitations')
      .insert({
        invitation_code: hashedCode,
        email: email.toLowerCase(),
        role,
        created_by: user.id,
        expires_at: expiresAt.toISOString()
      })

    if (insertError) {
      console.error('Error creating invitation:', insertError)
      return NextResponse.json({ error: 'Error al crear la invitación' }, { status: 500 })
    }

    // Return the plain code (not hashed) for the admin to share
    return NextResponse.json({
      success: true,
      code,
      email,
      role,
      expiresAt: expiresAt.toISOString()
    })
  } catch (error) {
    console.error('Create invitation error:', error)
    return NextResponse.json({ error: 'Error interno' }, { status: 500 })
  }
}
