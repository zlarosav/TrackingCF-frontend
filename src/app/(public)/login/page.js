'use client'

import { useState, useEffect } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { LogIn, ArrowRight } from 'lucide-react'
import { Card } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { useAuth } from '@/lib/auth'

export default function LoginPage() {
  const router = useRouter()
  const { login, isAuthenticated, loading } = useAuth()
  const [identifier, setIdentifier] = useState('')
  const [password, setPassword] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => {
    if (!loading && isAuthenticated) {
      router.replace('/configuracion')
    }
  }, [loading, isAuthenticated, router])

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')
    if (!identifier.trim() || !password) {
      setError('Ingresa tu usuario o correo y tu contraseña.')
      return
    }
    setSubmitting(true)
    try {
      await login(identifier.trim(), password)
      router.push('/configuracion')
    } catch (err) {
      setError(err.response?.data?.error || 'Credenciales inválidas.')
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="animate-fade-in max-w-md mx-auto py-8">
      <Card className="rounded-xl p-6 sm:p-7 border border-hairline/60">
        <div className="flex flex-col items-center text-center mb-6">
          <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-primary/10 mb-3">
            <LogIn className="h-6 w-6 text-primary" />
          </div>
          <h1 className="text-title-lg text-on-surface">Iniciar sesión</h1>
          <p className="text-body-sm text-muted mt-1">
            Accede a tu cuenta de TrackingCF para gestionar tu perfil y handles.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-1.5">
            <label htmlFor="identifier" className="block text-body-sm font-medium text-on-surface">
              Usuario o correo electrónico
            </label>
            <input
              id="identifier"
              type="text"
              autoComplete="username"
              placeholder="tu_usuario o correo@ejemplo.com"
              value={identifier}
              onChange={(e) => setIdentifier(e.target.value)}
              className="w-full h-10 rounded-lg bg-surface-elevated text-body border border-hairline/60 px-3 text-body-md placeholder:text-muted focus:outline-none focus:ring-2 focus:ring-primary/50"
            />
          </div>

          <div className="space-y-1.5">
            <label htmlFor="password" className="block text-body-sm font-medium text-on-surface">
              Contraseña
            </label>
            <input
              id="password"
              type="password"
              autoComplete="current-password"
              placeholder="••••••••"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full h-10 rounded-lg bg-surface-elevated text-body border border-hairline/60 px-3 text-body-md placeholder:text-muted focus:outline-none focus:ring-2 focus:ring-primary/50"
            />
          </div>

          {error && (
            <div className="rounded-lg bg-trading-down/10 border border-trading-down/30 px-3 py-2 text-body-sm text-trading-down">
              {error}
            </div>
          )}

          <Button type="submit" disabled={submitting} className="w-full h-10 gap-1.5">
            {submitting ? 'Ingresando...' : (
              <>
                Ingresar <ArrowRight className="h-4 w-4" />
              </>
            )}
          </Button>
        </form>

        <p className="text-center text-body-sm text-muted mt-5">
          ¿No tienes cuenta?{' '}
          <Link href="/registro" className="text-primary font-medium hover:underline">
            Regístrate gratis
          </Link>
        </p>
      </Card>
    </div>
  )
}
