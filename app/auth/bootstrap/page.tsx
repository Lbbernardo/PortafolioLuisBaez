"use client"

import { useState, useEffect } from "react"
import { useRouter } from "next/navigation"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { Shield, CheckCircle2, XCircle, Eye, EyeOff, Loader2 } from "lucide-react"

export default function BootstrapPage() {
  const router = useRouter()
  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")
  const [confirmPassword, setConfirmPassword] = useState("")
  const [showPassword, setShowPassword] = useState(false)
  const [isLoading, setIsLoading] = useState(false)
  const [isChecking, setIsChecking] = useState(true)
  const [isAvailable, setIsAvailable] = useState(false)
  const [unavailableReason, setUnavailableReason] = useState("")
  const [error, setError] = useState("")
  const [success, setSuccess] = useState(false)

  // Validaciones de contraseña
  const hasMinLength = password.length >= 12
  const hasUppercase = /[A-Z]/.test(password)
  const hasLowercase = /[a-z]/.test(password)
  const hasNumber = /\d/.test(password)
  const hasSymbol = /[@$!%*?&]/.test(password)
  const passwordsMatch = password === confirmPassword && password.length > 0
  const isPasswordValid = hasMinLength && hasUppercase && hasLowercase && hasNumber && hasSymbol

  useEffect(() => {
    checkAvailability()
  }, [])

  const checkAvailability = async () => {
    try {
      const res = await fetch("/api/auth/bootstrap")
      const data = await res.json()
      setIsAvailable(data.available)
      if (!data.available) {
        if (data.reason === "admin_exists") {
          setUnavailableReason("Ya existe un administrador en el sistema.")
        } else if (data.reason === "tables_missing") {
          setUnavailableReason("Las tablas de seguridad no han sido creadas. Ejecuta la migración primero.")
        } else {
          setUnavailableReason("Error verificando disponibilidad.")
        }
      }
    } catch {
      setUnavailableReason("Error conectando con el servidor.")
    } finally {
      setIsChecking(false)
    }
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError("")

    if (!isPasswordValid) {
      setError("La contraseña no cumple los requisitos de seguridad")
      return
    }

    if (!passwordsMatch) {
      setError("Las contraseñas no coinciden")
      return
    }

    setIsLoading(true)

    try {
      const res = await fetch("/api/auth/bootstrap", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      })

      const data = await res.json()

      if (!res.ok) {
        setError(data.error || "Error creando administrador")
        return
      }

      setSuccess(true)
      setTimeout(() => {
        router.push("/auth/login")
      }, 3000)
    } catch {
      setError("Error de conexión")
    } finally {
      setIsLoading(false)
    }
  }

  const PasswordCheck = ({ valid, text }: { valid: boolean; text: string }) => (
    <div className="flex items-center gap-2 text-sm">
      {valid ? (
        <CheckCircle2 className="h-4 w-4 text-green-500" />
      ) : (
        <XCircle className="h-4 w-4 text-muted-foreground" />
      )}
      <span className={valid ? "text-green-500" : "text-muted-foreground"}>{text}</span>
    </div>
  )

  if (isChecking) {
    return (
      <div className="flex min-h-svh w-full items-center justify-center bg-background">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    )
  }

  if (!isAvailable) {
    return (
      <div className="flex min-h-svh w-full items-center justify-center bg-background p-6">
        <Card className="w-full max-w-md border-border/50 bg-card/50 backdrop-blur">
          <CardHeader className="text-center">
            <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-destructive/20">
              <XCircle className="h-7 w-7 text-destructive" />
            </div>
            <CardTitle className="text-xl">Bootstrap No Disponible</CardTitle>
            <CardDescription>{unavailableReason}</CardDescription>
          </CardHeader>
          <CardContent>
            <Button 
              className="w-full" 
              variant="outline"
              onClick={() => router.push("/auth/login")}
            >
              Ir al Login
            </Button>
          </CardContent>
        </Card>
      </div>
    )
  }

  if (success) {
    return (
      <div className="flex min-h-svh w-full items-center justify-center bg-background p-6">
        <Card className="w-full max-w-md border-border/50 bg-card/50 backdrop-blur">
          <CardHeader className="text-center">
            <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-green-500/20">
              <CheckCircle2 className="h-7 w-7 text-green-500" />
            </div>
            <CardTitle className="text-xl">Super Admin Creado</CardTitle>
            <CardDescription>
              Tu cuenta ha sido creada exitosamente. Redirigiendo al login...
            </CardDescription>
          </CardHeader>
        </Card>
      </div>
    )
  }

  return (
    <div className="flex min-h-svh w-full items-center justify-center bg-background p-6">
      <div className="w-full max-w-md">
        <Card className="border-border/50 bg-card/50 backdrop-blur">
          <CardHeader className="text-center">
            <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-primary">
              <Shield className="h-7 w-7 text-primary-foreground" />
            </div>
            <CardTitle className="text-2xl font-bold">Configuración Inicial</CardTitle>
            <CardDescription className="text-muted-foreground">
              Crea el primer Super Administrador del sistema
            </CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-4">
              {error && (
                <Alert variant="destructive">
                  <AlertDescription>{error}</AlertDescription>
                </Alert>
              )}

              <div className="space-y-2">
                <Label htmlFor="email">Email</Label>
                <Input
                  id="email"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="admin@tuempresa.com"
                  required
                  className="bg-background"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="password">Contraseña</Label>
                <div className="relative">
                  <Input
                    id="password"
                    type={showPassword ? "text" : "password"}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    required
                    className="bg-background pr-10"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                  >
                    {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </button>
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="confirmPassword">Confirmar Contraseña</Label>
                <Input
                  id="confirmPassword"
                  type={showPassword ? "text" : "password"}
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  required
                  className="bg-background"
                />
              </div>

              <div className="rounded-lg border border-border/50 bg-background/50 p-3 space-y-1">
                <p className="text-xs font-medium text-muted-foreground mb-2">Requisitos de seguridad:</p>
                <PasswordCheck valid={hasMinLength} text="Mínimo 12 caracteres" />
                <PasswordCheck valid={hasUppercase} text="Al menos una mayúscula" />
                <PasswordCheck valid={hasLowercase} text="Al menos una minúscula" />
                <PasswordCheck valid={hasNumber} text="Al menos un número" />
                <PasswordCheck valid={hasSymbol} text="Al menos un símbolo (@$!%*?&)" />
                <PasswordCheck valid={passwordsMatch} text="Las contraseñas coinciden" />
              </div>

              <Button 
                type="submit" 
                className="w-full bg-primary hover:bg-primary/90 text-primary-foreground font-semibold"
                disabled={isLoading || !isPasswordValid || !passwordsMatch}
              >
                {isLoading ? "Creando cuenta..." : "Crear Super Admin"}
              </Button>
            </form>
          </CardContent>
        </Card>
        
        <p className="text-center text-xs text-muted-foreground mt-6">
          Esta página solo está disponible cuando no hay administradores en el sistema
        </p>
      </div>
    </div>
  )
}
