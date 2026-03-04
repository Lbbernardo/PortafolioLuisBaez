'use client'

import { useState, useEffect } from 'react'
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
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import { Alert, AlertDescription } from '@/components/ui/alert'
import { Badge } from '@/components/ui/badge'
import { Topbar } from '@/components/topbar'
import { UserPlus, Copy, Check, Shield, Clock, Mail } from 'lucide-react'

interface Invitation {
  id: string
  email: string
  role: string
  expires_at: string
  used_at: string | null
  created_at: string
}

export default function InvitationsPage() {
  const [email, setEmail] = useState('')
  const [role, setRole] = useState<'admin' | 'super_admin'>('admin')
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [success, setSuccess] = useState<string | null>(null)
  const [generatedCode, setGeneratedCode] = useState<string | null>(null)
  const [invitationLink, setInvitationLink] = useState<string | null>(null)
  const [copied, setCopied] = useState(false)
  const [invitations, setInvitations] = useState<Invitation[]>([])
  const [isSuperAdmin, setIsSuperAdmin] = useState(false)
  const [isCheckingAccess, setIsCheckingAccess] = useState(true)

  // Check if user is super admin
  useEffect(() => {
    const checkAccess = async () => {
      try {
        const res = await fetch('/api/admin/check-super-admin')
        const data = await res.json()
        setIsSuperAdmin(data.isSuperAdmin)
        if (data.isSuperAdmin) {
          fetchInvitations()
        }
      } catch {
        setIsSuperAdmin(false)
      } finally {
        setIsCheckingAccess(false)
      }
    }
    checkAccess()
  }, [])

  const fetchInvitations = async () => {
    try {
      const res = await fetch('/api/admin/invitations')
      const data = await res.json()
      setInvitations(data.invitations || [])
    } catch {
      console.error('Error fetching invitations')
    }
  }

  const handleCreateInvitation = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsLoading(true)
    setError(null)
    setSuccess(null)
    setGeneratedCode(null)
    setInvitationLink(null)

    try {
      const res = await fetch('/api/admin/invitations', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, role }),
      })

      const data = await res.json()

      if (!res.ok) {
        throw new Error(data.error || 'Error al crear la invitación')
      }

      setGeneratedCode(data.code)
      setInvitationLink(`${window.location.origin}/auth/sign-up?code=${data.code}`)
      setSuccess(`Invitación creada exitosamente para ${email}`)
      setEmail('')
      fetchInvitations()
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Error al crear la invitación')
    } finally {
      setIsLoading(false)
    }
  }

  const copyToClipboard = async (text: string) => {
    await navigator.clipboard.writeText(text)
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }

  if (isCheckingAccess) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <div className="h-8 w-8 animate-spin rounded-full border-4 border-primary border-t-transparent" />
      </div>
    )
  }

  if (!isSuperAdmin) {
    return (
      <div className="flex min-h-screen flex-col">
        <Topbar />
        <div className="flex flex-1 items-center justify-center p-6">
          <Card className="w-full max-w-md">
            <CardHeader className="text-center">
              <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-destructive/10">
                <Shield className="h-8 w-8 text-destructive" />
              </div>
              <CardTitle>Acceso Restringido</CardTitle>
              <CardDescription>
                Solo los super administradores pueden gestionar invitaciones.
              </CardDescription>
            </CardHeader>
          </Card>
        </div>
      </div>
    )
  }

  return (
    <div className="flex min-h-screen flex-col">
      <Topbar />
      <div className="flex-1 space-y-6 p-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold tracking-tight">Invitaciones de Administrador</h1>
            <p className="text-muted-foreground">
              Genera códigos de invitación seguros para nuevos administradores
            </p>
          </div>
        </div>

        <div className="grid gap-6 md:grid-cols-2">
          {/* Create Invitation Form */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <UserPlus className="h-5 w-5" />
                Nueva Invitación
              </CardTitle>
              <CardDescription>
                Crea un código de invitación vinculado a un email específico.
                El código expira en 48 horas.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleCreateInvitation} className="space-y-4">
                <div className="grid gap-2">
                  <Label htmlFor="email">Email del invitado</Label>
                  <Input
                    id="email"
                    type="email"
                    placeholder="nuevo.admin@ejemplo.com"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    required
                  />
                </div>

                <div className="grid gap-2">
                  <Label htmlFor="role">Rol</Label>
                  <Select value={role} onValueChange={(v) => setRole(v as 'admin' | 'super_admin')}>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="admin">Administrador</SelectItem>
                      <SelectItem value="super_admin">Super Administrador</SelectItem>
                    </SelectContent>
                  </Select>
                  <p className="text-xs text-muted-foreground">
                    Los super administradores pueden crear invitaciones y gestionar otros admins.
                  </p>
                </div>

                {error && (
                  <Alert variant="destructive">
                    <AlertDescription>{error}</AlertDescription>
                  </Alert>
                )}

                {success && (
                  <Alert className="border-green-500 bg-green-500/10">
                    <Check className="h-4 w-4 text-green-500" />
                    <AlertDescription className="text-green-700">{success}</AlertDescription>
                  </Alert>
                )}

                <Button type="submit" className="w-full" disabled={isLoading}>
                  {isLoading ? 'Generando...' : 'Generar Invitación'}
                </Button>
              </form>

              {invitationLink && (
                <div className="mt-4 space-y-3 rounded-lg border bg-muted/50 p-4">
                  <div>
                    <Label className="text-xs text-muted-foreground">Enlace de invitación</Label>
                    <div className="mt-1 flex items-center gap-2">
                      <Input
                        value={invitationLink}
                        readOnly
                        className="font-mono text-xs"
                      />
                      <Button
                        type="button"
                        variant="outline"
                        size="icon"
                        onClick={() => copyToClipboard(invitationLink)}
                      >
                        {copied ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />}
                      </Button>
                    </div>
                  </div>
                  <p className="text-xs text-muted-foreground">
                    Envía este enlace al nuevo administrador. Solo funcionará con el email especificado.
                  </p>
                </div>
              )}
            </CardContent>
          </Card>

          {/* Security Info */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Shield className="h-5 w-5" />
                Seguridad de Invitaciones
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-start gap-3">
                <Mail className="mt-0.5 h-5 w-5 text-muted-foreground" />
                <div>
                  <p className="font-medium">Vinculado a email</p>
                  <p className="text-sm text-muted-foreground">
                    Cada código solo puede ser usado por el email especificado.
                  </p>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <Clock className="mt-0.5 h-5 w-5 text-muted-foreground" />
                <div>
                  <p className="font-medium">Expira en 48 horas</p>
                  <p className="text-sm text-muted-foreground">
                    Los códigos no utilizados expiran automáticamente.
                  </p>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <Shield className="mt-0.5 h-5 w-5 text-muted-foreground" />
                <div>
                  <p className="font-medium">Uso único</p>
                  <p className="text-sm text-muted-foreground">
                    Cada código solo puede ser utilizado una vez.
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Invitations Table */}
        <Card>
          <CardHeader>
            <CardTitle>Historial de Invitaciones</CardTitle>
            <CardDescription>
              Lista de todas las invitaciones creadas
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Email</TableHead>
                  <TableHead>Rol</TableHead>
                  <TableHead>Estado</TableHead>
                  <TableHead>Expira</TableHead>
                  <TableHead>Creada</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {invitations.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={5} className="text-center text-muted-foreground">
                      No hay invitaciones registradas
                    </TableCell>
                  </TableRow>
                ) : (
                  invitations.map((inv) => (
                    <TableRow key={inv.id}>
                      <TableCell className="font-medium">{inv.email}</TableCell>
                      <TableCell>
                        <Badge variant={inv.role === 'super_admin' ? 'default' : 'secondary'}>
                          {inv.role === 'super_admin' ? 'Super Admin' : 'Admin'}
                        </Badge>
                      </TableCell>
                      <TableCell>
                        {inv.used_at ? (
                          <Badge variant="outline" className="bg-green-500/10 text-green-700">
                            Utilizada
                          </Badge>
                        ) : new Date(inv.expires_at) < new Date() ? (
                          <Badge variant="outline" className="bg-red-500/10 text-red-700">
                            Expirada
                          </Badge>
                        ) : (
                          <Badge variant="outline" className="bg-amber-500/10 text-amber-700">
                            Pendiente
                          </Badge>
                        )}
                      </TableCell>
                      <TableCell className="text-sm text-muted-foreground">
                        {new Date(inv.expires_at).toLocaleDateString('es-ES', {
                          day: 'numeric',
                          month: 'short',
                          hour: '2-digit',
                          minute: '2-digit'
                        })}
                      </TableCell>
                      <TableCell className="text-sm text-muted-foreground">
                        {new Date(inv.created_at).toLocaleDateString('es-ES', {
                          day: 'numeric',
                          month: 'short'
                        })}
                      </TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
