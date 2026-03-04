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
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { useState, useEffect } from 'react'
import { Shield, AlertTriangle, Lock } from 'lucide-react'

export default function LoginPage() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [isLoading, setIsLoading] = useState(false)
  const [isBlocked, setIsBlocked] = useState(false)
  const [remainingAttempts, setRemainingAttempts] = useState<number | null>(null)
  const [blockTimeRemaining, setBlockTimeRemaining] = useState<number | null>(null)
  const router = useRouter()

  // Check rate limit on mount
  useEffect(() => {
    const checkRateLimit = async () => {
      try {
        const res = await fetch('/api/auth/check-rate-limit')
        const data = await res.json()
        setIsBlocked(!data.allowed)
        setRemainingAttempts(data.remainingAttempts)
        if (!data.allowed && data.retryAfter) {
          setBlockTimeRemaining(Math.ceil(data.retryAfter / 60))
        }
      } catch {
        // Silently fail - allow login attempt
      }
    }
    checkRateLimit()
  }, [])

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsLoading(true)
    setError(null)

    try {
      // First check rate limit
      const rateLimitRes = await fetch('/api/auth/check-rate-limit')
      const rateLimitData = await rateLimitRes.json()

      if (!rateLimitData.allowed) {
        setIsBlocked(true)
        setBlockTimeRemaining(Math.ceil(rateLimitData.retryAfter / 60))
        setError('Demasiados intentos fallidos. Por favor espera antes de intentar de nuevo.')
        setIsLoading(false)
        return
      }

      const supabase = createClient()
      const { data, error: authError } = await supabase.auth.signInWithPassword({
        email,
        password,
      })

      // Record the login attempt
      await fetch('/api/auth/record-attempt', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, success: !authError }),
      })

      if (authError) {
        // Update remaining attempts
        const newRateLimitRes = await fetch('/api/auth/check-rate-limit')
        const newRateLimitData = await newRateLimitRes.json()
        setRemainingAttempts(newRateLimitData.remainingAttempts)
        
        if (!newRateLimitData.allowed) {
          setIsBlocked(true)
          setBlockTimeRemaining(Math.ceil(newRateLimitData.retryAfter / 60))
        }
        
        throw authError
      }

      // Check if user is an admin
      if (data.user) {
        const adminRes = await fetch('/api/auth/check-admin', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ userId: data.user.id }),
        })
        const adminData = await adminRes.json()

        if (!adminData.isAdmin) {
          // Sign out non-admin user
          await supabase.auth.signOut()
          setError('No tienes permisos de administrador para acceder al CRM.')
          setIsLoading(false)
          return
        }
      }

      router.push('/')
      router.refresh()
    } catch (error: unknown) {
      const message = error instanceof Error ? error.message : 'Error al iniciar sesión'
      if (message.includes('Invalid login credentials')) {
        setError('Credenciales inválidas. Verifica tu email y contraseña.')
      } else {
        setError(message)
      }
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <div className="flex min-h-svh w-full items-center justify-center bg-background p-6 md:p-10">
      <div className="w-full max-w-sm">
        <Card className="border-border/50 bg-card/50 backdrop-blur">
          <CardHeader className="text-center">
            <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-primary">
              <Shield className="h-7 w-7 text-primary-foreground" />
            </div>
            <CardTitle className="text-2xl font-bold">Acceso Administrativo</CardTitle>
            <CardDescription className="text-muted-foreground">
              Solo usuarios autorizados pueden acceder
            </CardDescription>
          </CardHeader>
          <CardContent>
            {isBlocked ? (
              <div className="space-y-4">
                <Alert variant="destructive">
                  <Lock className="h-4 w-4" />
                  <AlertDescription>
                    Acceso temporalmente bloqueado por seguridad.
                    {blockTimeRemaining && (
                      <span className="block mt-1">
                        Intenta de nuevo en {blockTimeRemaining} minutos.
                      </span>
                    )}
                  </AlertDescription>
                </Alert>
                <p className="text-sm text-muted-foreground text-center">
                  Has excedido el número máximo de intentos de inicio de sesión.
                  Por razones de seguridad, debes esperar antes de intentar nuevamente.
                </p>
              </div>
            ) : (
              <form onSubmit={handleLogin} className="space-y-4">
                <div className="grid gap-2">
                  <Label htmlFor="email">Email</Label>
                  <Input
                    id="email"
                    type="email"
                    placeholder="admin@ejemplo.com"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    autoComplete="email"
                  />
                </div>
                <div className="grid gap-2">
                  <Label htmlFor="password">Contraseña</Label>
                  <Input
                    id="password"
                    type="password"
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    autoComplete="current-password"
                  />
                </div>

                {error && (
                  <Alert variant="destructive">
                    <AlertTriangle className="h-4 w-4" />
                    <AlertDescription>{error}</AlertDescription>
                  </Alert>
                )}

                {remainingAttempts !== null && remainingAttempts <= 3 && remainingAttempts > 0 && (
                  <Alert>
                    <AlertTriangle className="h-4 w-4" />
                    <AlertDescription>
                      Te quedan {remainingAttempts} intento{remainingAttempts !== 1 ? 's' : ''} antes del bloqueo temporal.
                    </AlertDescription>
                  </Alert>
                )}

                <Button type="submit" className="w-full bg-primary hover:bg-primary/90 text-primary-foreground font-semibold" disabled={isLoading}>
                  {isLoading ? 'Verificando credenciales...' : 'Iniciar sesion'}
                </Button>

                <p className="text-xs text-center text-muted-foreground pt-2">
                  El acceso al CRM esta restringido a administradores autorizados.
                  <br />
                  Se requiere codigo de invitacion para registrarse.
                </p>
              </form>
            )}
          </CardContent>
        </Card>
        <p className="text-center text-xs text-muted-foreground mt-6">
          Sistema de gestion protegido
        </p>
      </div>
    </div>
  )
}
