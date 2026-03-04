import { createClient } from "@/lib/supabase/server"

// Password validation - minimum 12 chars, uppercase, lowercase, number, special char
export function validatePassword(password: string): { valid: boolean; errors: string[] } {
  const errors: string[] = []
  
  if (password.length < 12) {
    errors.push("La contraseña debe tener al menos 12 caracteres")
  }
  if (!/[A-Z]/.test(password)) {
    errors.push("La contraseña debe incluir al menos una letra mayúscula")
  }
  if (!/[a-z]/.test(password)) {
    errors.push("La contraseña debe incluir al menos una letra minúscula")
  }
  if (!/[0-9]/.test(password)) {
    errors.push("La contraseña debe incluir al menos un número")
  }
  if (!/[!@#$%^&*()_+\-=\[\]{};':"\\|,.<>\/?]/.test(password)) {
    errors.push("La contraseña debe incluir al menos un carácter especial (!@#$%^&*...)")
  }
  
  return { valid: errors.length === 0, errors }
}

// Generate cryptographically secure invitation code
export function generateInvitationCode(): string {
  const array = new Uint8Array(32)
  crypto.getRandomValues(array)
  return Array.from(array, byte => byte.toString(16).padStart(2, '0')).join('')
}

// Hash invitation code for storage (using Web Crypto API)
export async function hashInvitationCode(code: string): Promise<string> {
  const encoder = new TextEncoder()
  const data = encoder.encode(code)
  const hashBuffer = await crypto.subtle.digest('SHA-256', data)
  const hashArray = Array.from(new Uint8Array(hashBuffer))
  return hashArray.map(byte => byte.toString(16).padStart(2, '0')).join('')
}

// Check rate limiting for login attempts
export async function checkRateLimit(ip: string): Promise<{ allowed: boolean; remainingAttempts: number }> {
  const supabase = await createClient()
  const fifteenMinutesAgo = new Date(Date.now() - 15 * 60 * 1000).toISOString()
  
  const { count } = await supabase
    .from('login_attempts')
    .select('*', { count: 'exact', head: true })
    .eq('ip_address', ip)
    .eq('success', false)
    .gte('created_at', fifteenMinutesAgo)
  
  const attempts = count || 0
  const maxAttempts = 5
  
  return {
    allowed: attempts < maxAttempts,
    remainingAttempts: Math.max(0, maxAttempts - attempts)
  }
}

// Record login attempt
export async function recordLoginAttempt(ip: string, email: string, success: boolean): Promise<void> {
  const supabase = await createClient()
  
  await supabase.from('login_attempts').insert({
    ip_address: ip,
    email,
    success
  })
}

// Check if user is admin
export async function isUserAdmin(userId: string): Promise<{ isAdmin: boolean; role: string | null }> {
  const supabase = await createClient()
  
  const { data } = await supabase
    .from('admin_users')
    .select('role')
    .eq('user_id', userId)
    .single()
  
  return {
    isAdmin: !!data,
    role: data?.role || null
  }
}

// Validate invitation code
export async function validateInvitation(code: string, email: string): Promise<{ 
  valid: boolean; 
  error?: string;
  invitation?: {
    id: string;
    role: string;
  }
}> {
  const supabase = await createClient()
  const hashedCode = await hashInvitationCode(code)
  
  const { data: invitation } = await supabase
    .from('admin_invitations')
    .select('*')
    .eq('invitation_code', hashedCode)
    .is('used_at', null)
    .single()
  
  if (!invitation) {
    return { valid: false, error: "Código de invitación inválido o ya utilizado" }
  }
  
  // Check if invitation is for this email
  if (invitation.email.toLowerCase() !== email.toLowerCase()) {
    return { valid: false, error: "Este código de invitación no corresponde a tu email" }
  }
  
  // Check if invitation has expired
  if (new Date(invitation.expires_at) < new Date()) {
    return { valid: false, error: "El código de invitación ha expirado" }
  }
  
  return { 
    valid: true, 
    invitation: {
      id: invitation.id,
      role: invitation.role
    }
  }
}

// Mark invitation as used
export async function markInvitationUsed(invitationId: string): Promise<void> {
  const supabase = await createClient()
  
  await supabase
    .from('admin_invitations')
    .update({ used_at: new Date().toISOString() })
    .eq('id', invitationId)
}
