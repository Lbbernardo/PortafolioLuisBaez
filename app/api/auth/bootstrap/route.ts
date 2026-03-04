"use server"

import { createClient } from "@supabase/supabase-js"
import { NextResponse } from "next/server"

// Este endpoint solo funciona cuando NO hay admins en el sistema
// Usa el service role para bypass de RLS

export async function POST(request: Request) {
  try {
    const { email, password } = await request.json()

    if (!email || !password) {
      return NextResponse.json(
        { error: "Email y contraseña son requeridos" },
        { status: 400 }
      )
    }

    // Validar contraseña fuerte
    const passwordRegex = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]{12,}$/
    if (!passwordRegex.test(password)) {
      return NextResponse.json(
        { error: "La contraseña debe tener al menos 12 caracteres, mayúsculas, minúsculas, números y símbolos" },
        { status: 400 }
      )
    }

    // Crear cliente con service role para bypass de RLS
    const supabaseAdmin = createClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL!,
      process.env.SUPABASE_SERVICE_ROLE_KEY!,
      { auth: { autoRefreshToken: false, persistSession: false } }
    )

    // Verificar si ya existe algún admin
    const { data: existingAdmins, error: checkError } = await supabaseAdmin
      .from("admin_users")
      .select("id")
      .limit(1)

    if (checkError) {
      // Si la tabla no existe, continuar (se creará después)
      if (!checkError.message.includes("does not exist")) {
        return NextResponse.json(
          { error: "Error verificando admins: " + checkError.message },
          { status: 500 }
        )
      }
    }

    if (existingAdmins && existingAdmins.length > 0) {
      return NextResponse.json(
        { error: "Ya existe un administrador. Este endpoint está deshabilitado." },
        { status: 403 }
      )
    }

    // Crear usuario en Supabase Auth
    const { data: authData, error: authError } = await supabaseAdmin.auth.admin.createUser({
      email,
      password,
      email_confirm: true, // Confirmar email automáticamente para el primer admin
    })

    if (authError) {
      return NextResponse.json(
        { error: "Error creando usuario: " + authError.message },
        { status: 500 }
      )
    }

    if (!authData.user) {
      return NextResponse.json(
        { error: "No se pudo crear el usuario" },
        { status: 500 }
      )
    }

    // Insertar como super_admin en la tabla admin_users
    const { error: insertError } = await supabaseAdmin
      .from("admin_users")
      .insert({
        user_id: authData.user.id,
        email: authData.user.email,
        role: "super_admin",
      })

    if (insertError) {
      // Si falla, eliminar el usuario creado
      await supabaseAdmin.auth.admin.deleteUser(authData.user.id)
      return NextResponse.json(
        { error: "Error registrando admin: " + insertError.message },
        { status: 500 }
      )
    }

    return NextResponse.json({
      success: true,
      message: "Super Admin creado exitosamente. Ahora puedes iniciar sesión.",
      email: authData.user.email,
    })
  } catch (error) {
    console.error("Bootstrap error:", error)
    return NextResponse.json(
      { error: "Error interno del servidor" },
      { status: 500 }
    )
  }
}

// Verificar si el bootstrap está disponible
export async function GET() {
  try {
    const supabaseAdmin = createClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL!,
      process.env.SUPABASE_SERVICE_ROLE_KEY!,
      { auth: { autoRefreshToken: false, persistSession: false } }
    )

    const { data: existingAdmins, error } = await supabaseAdmin
      .from("admin_users")
      .select("id")
      .limit(1)

    if (error) {
      // Si la tabla no existe, bootstrap está disponible
      if (error.message.includes("does not exist")) {
        return NextResponse.json({ available: false, reason: "tables_missing" })
      }
      return NextResponse.json({ available: false, reason: "error" })
    }

    return NextResponse.json({
      available: !existingAdmins || existingAdmins.length === 0,
      reason: existingAdmins && existingAdmins.length > 0 ? "admin_exists" : "ready"
    })
  } catch {
    return NextResponse.json({ available: false, reason: "error" })
  }
}
