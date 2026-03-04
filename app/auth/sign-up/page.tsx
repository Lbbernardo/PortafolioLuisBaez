'use client'

import { createClient } from '@/lib/supabase/client'
import { Button } from '@/components/ui/button'
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Alert, AlertDescription } from '@/components/ui/alert'
import { Progress } from '@/components/ui/progress'
import Link from 'next/link'
import { useRouter, useSearchParams } from 'next/navigation'
import { useState, useEffect, Suspense } from 'react'
import { Shield, Check, X, AlertTriangle } from 'lucide-react'

function validatePassword(password: string) {
  const checks = {
    length: password.length >= 12,
    uppercase: /[A-Z]/.test(password),
    lowercase: /[a-z]/.test(password),
    number: /[0-9]/.test(password),
    special: /[!@#$%^&*()_+\-=\[\]{};':"\\|,.<>\/?]/.test(password),
  }
  const passed = Object.values(checks).filter(Boolean).length
  return { checks, passed, total: 5, valid: passed === 5 }
}

function SignUpForm() {
  const searchParams = useSearchParams()
  const invitationCode = searchParams.get('code') || ''
  
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [repeatPassword, setRepeatPassword] = useState('')
  const [code, setCode] = useState(invitationCode)
  const [error, setError] = useState<string | null>(null)
  const [isLoading, setIsLoading] = useState(false)
  const [isValidating, setIsValidating] = useState(false)
  const [codeValid, setCodeValid] = useState<boolean | null>(null)
  const router = useRouter()

  const passwordValidation = validatePassword(password)
  const passwordStrength = (passwordValidation.passed / passwordValidation.total) * 100

  // Validate invitation code when email and code are provided
  useEffect(() => {
    if (!code || code.length < 10 || !email) {
      setCodeValid(null)
      return
    }

    const validateCode = async () => {
      setIsValidating(true)
      try {
        const res = await fetch('/api/auth/validate-invitation', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ code, email }),
        })
        const data = await res.json()
        setCodeValid(data.valid)
        if (!data.valid && data.error) {
          setError(data.error)
        } else {
          setError(null)
        }
      } catch {
        setCodeValid(false)
      } finally {
        setIsValidating(false)
      }
    }

    const debounce = setTimeout(validateCode, 500)
    return () => clearTimeout(debounce)
  }, [code, email])

  const handleSignUp = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsLoading(true)
    setError(null)

    // Validate password match
    if (password !== repeatPassword) {
      setError('Las contraseñas no coinciden')
      setIsLoading(false)
      return
    }

    // Validate password strength
    if (!passwordValidation.valid) {
      setError('La contraseña no cumple con los requisitos de seguridad')
      setIsLoading(false)
      return
    }

    // Validate invitation code first
    if (!code) {
      setError('Se requiere un código de invitación para registrarse')
      setIsLoading(false)
      return
    }

    try {
      // First validate the invitation on the server
      const validateRes = await fetch('/api/auth/validate-invitation', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ code, email }),
      })
      const validateData = await validateRes.json()
      
      if (!validateData.valid) {
        setError(validateData.error || 'Código de invitación inválido')
        setIsLoading(false)
        return
      }

      // Register the user with Supabase
      const supabase = createClient()
      const { data: authData, error: authError } = await supabase.auth.signUp({
        email,
        password,
        options: {
          emailRedirectTo: `${window.location.origin}/auth/callback`,
        },
      })

      if (authError) throw authError

      // Complete registration through API (marks invitation as used, creates admin user)
      const registerRes = await fetch('/api/auth/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          code,
          email,
          userId: authData.user?.id,
        }),
      })

      const registerData = await registerRes.json()
      if (!registerData.success) {
        throw new Error(registerData.error || 'Error al completar el registro')
      }

      router.push('/auth/sign-up-success')
    } catch (error: unknown) {
      setError(error instanceof Error ? error.message : 'Error al crear la cuenta')
    } finally {
      setIsLoading(false)
    }
  }

  // If no invitation code in URL, show restricted access message
  if (!invitationCode) {
    return (
      <div className="flex min-h-svh w-full items-center justify-center p-6 md:p-10">
        <div className="w-full max-w-sm">
          <Card>
            <CardHeader className="text-center">
              <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-amber-500/10">
                <Shield className="h-8 w-8 text-amber-500" />
              </div>
              <CardTitle className="text-2xl">Registro Restringido</CardTitle>
              <CardDescription>
                El registro en este sistema está restringido a usuarios invitados.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <Alert>
                <AlertTriangle className="h-4 w-4" />
                <AlertDescription>
                  Necesitas un código de invitación válido para crear una cuenta.
                  Contacta al administrador del sistema para obtener acceso.
                </AlertDescription>
              </Alert>
              <div className="grid gap-2">
                <Label htmlFor="manual-code">¿Tienes un código de invitación?</Label>
                <div className="flex gap-2">
                  <Input
                    id="manual-code"
                    placeholder="Ingresa tu código"
                    value={code}
                    onChange={(e) => setCode(e.target.value)}
                  />
                  <Button
                    onClick={() => {
                      if (code) {
                        router.push(`/auth/sign-up?code=${code}`)
                      }
                    }}
                    disabled={!code}
                  >
                    Continuar
                  </Button>
                </div>
              </div>
              <div className="text-center">
                <Link
                  href="/auth/login"
                  className="text-sm underline underline-offset-4"
                >
                  Volver al inicio de sesión
                </Link>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    )
  }

  return (
    <div className="flex min-h-svh w-full items-center justify-center p-6 md:p-10">
      <div className="w-full max-w-md">
        <Card>
          <CardHeader className="text-center">
            <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-primary/10">
              <Shield className="h-6 w-6 text-primary" />
            </div>
            <CardTitle className="text-2xl">Registro Seguro</CardTitle>
            <CardDescription>
              Completa tu registro con el código de invitación
            </CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSignUp} className="space-y-4">
              <div className="grid gap-2">
                <Label htmlFor="code">Código de Invitación</Label>
                <div className="relative">
                  <Input
                    id="code"
                    type="text"
                    placeholder="Tu código de invitación"
                    required
                    value={code}
                    onChange={(e) => setCode(e.target.value)}
                    className={codeValid === true ? 'border-green-500 pr-10' : codeValid === false ? 'border-red-500 pr-10' : ''}
                  />
                  {isValidating && (
                    <div className="absolute right-3 top-1/2 -translate-y-1/2">
                      <div className="h-4 w-4 animate-spin rounded-full border-2 border-primary border-t-transparent" />
                    </div>
                  )}
                  {!isValidating && codeValid === true && (
                    <Check className="absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-green-500" />
                  )}
                  {!isValidating && codeValid === false && (
                    <X className="absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-red-500" />
                  )}
                </div>
              </div>

              <div className="grid gap-2">
                <Label htmlFor="email">Email</Label>
                <Input
                  id="email"
                  type="email"
                  placeholder="tu@email.com"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                />
                <p className="text-xs text-muted-foreground">
                  Debe coincidir con el email de la invitación
                </p>
              </div>

              <div className="grid gap-2">
                <Label htmlFor="password">Contraseña</Label>
                <Input
                  id="password"
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                />
                {password && (
                  <div className="space-y-2">
                    <Progress value={passwordStrength} className="h-2" />
                    <div className="grid grid-cols-2 gap-1 text-xs">
                      <div className={`flex items-center gap-1 ${passwordValidation.checks.length ? 'text-green-600' : 'text-muted-foreground'}`}>
                        {passwordValidation.checks.length ? <Check className="h-3 w-3" /> : <X className="h-3 w-3" />}
                        12+ caracteres
                      </div>
                      <div className={`flex items-center gap-1 ${passwordValidation.checks.uppercase ? 'text-green-600' : 'text-muted-foreground'}`}>
                        {passwordValidation.checks.uppercase ? <Check className="h-3 w-3" /> : <X className="h-3 w-3" />}
                        Mayúscula
                      </div>
                      <div className={`flex items-center gap-1 ${passwordValidation.checks.lowercase ? 'text-green-600' : 'text-muted-foreground'}`}>
                        {passwordValidation.checks.lowercase ? <Check className="h-3 w-3" /> : <X className="h-3 w-3" />}
                        Minúscula
                      </div>
                      <div className={`flex items-center gap-1 ${passwordValidation.checks.number ? 'text-green-600' : 'text-muted-foreground'}`}>
                        {passwordValidation.checks.number ? <Check className="h-3 w-3" /> : <X className="h-3 w-3" />}
                        Número
                      </div>
                      <div className={`flex items-center gap-1 ${passwordValidation.checks.special ? 'text-green-600' : 'text-muted-foreground'}`}>
                        {passwordValidation.checks.special ? <Check className="h-3 w-3" /> : <X className="h-3 w-3" />}
                        Carácter especial
                      </div>
                    </div>
                  </div>
                )}
              </div>

              <div className="grid gap-2">
                <Label htmlFor="repeat-password">Confirmar Contraseña</Label>
                <Input
                  id="repeat-password"
                  type="password"
                  required
                  value={repeatPassword}
                  onChange={(e) => setRepeatPassword(e.target.value)}
                  className={repeatPassword && password !== repeatPassword ? 'border-red-500' : ''}
                />
                {repeatPassword && password !== repeatPassword && (
                  <p className="text-xs text-red-500">Las contraseñas no coinciden</p>
                )}
              </div>

              {error && (
                <Alert variant="destructive">
                  <AlertTriangle className="h-4 w-4" />
                  <AlertDescription>{error}</AlertDescription>
                </Alert>
              )}

              <Button
                type="submit"
                className="w-full"
                disabled={isLoading || !passwordValidation.valid || password !== repeatPassword || codeValid !== true}
              >
                {isLoading ? 'Creando cuenta segura...' : 'Crear cuenta'}
              </Button>

              <div className="text-center text-sm">
                ¿Ya tienes cuenta?{' '}
                <Link href="/auth/login" className="underline underline-offset-4">
                  Iniciar sesión
                </Link>
              </div>
            </form>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}

export default function SignUpPage() {
  return (
    <Suspense fallback={
      <div className="flex min-h-svh w-full items-center justify-center">
        <div className="h-8 w-8 animate-spin rounded-full border-4 border-primary border-t-transparent" />
      </div>
    }>
      <SignUpForm />
    </Suspense>
  )
}
