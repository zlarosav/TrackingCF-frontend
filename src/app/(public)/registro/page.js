'use client'

import { useState, useEffect, useRef } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { UserPlus, ArrowRight } from 'lucide-react'
import { Card } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { useAuth } from '@/lib/auth'

export default function RegistroPage() {
  const router = useRouter()
  const { register, isAuthenticated, loading } = useAuth()
  const [username, setUsername] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState('')
  const justRegisteredRef = useRef(false)

  useEffect(() => {
    if (!loading && isAuthenticated && !submitting && !justRegisteredRef.current) {
      router.replace('/configuracion')
    }
  }, [loading, isAuthenticated, submitting, router])

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')

    const u = username.trim()
    const em = email.trim()

    if (!/^[a-zA-Z0-9_.-]{3,32}$/.test(u)) {
      setError('El nombre de usuario debe tener entre 3 y 32 caracteres (letras, números, _, ., -).')
      return
    }
    if (!em.includes('@') || !em.includes('.')) {
      setError('Ingresa un correo electrónico válido.')
      return
    }
    if (password.length < 8) {
      setError('La contraseña debe tener al menos 8 caracteres.')
      return
    }
    if (password !== confirmPassword) {
      setError('Las contraseñas no coinciden.')
      return
    }

    setSubmitting(true)
    justRegisteredRef.current = true
    try {
      await register(u, em, password)
      router.replace('/configuracion?onboarding=1')
    } catch (err) {
      justRegisteredRef.current = false
      setError(err.response?.data?.error || 'No se pudo completar el registro.')
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="animate-fade-in max-w-md mx-auto py-8">
      <Card className="rounded-xl p-6 sm:p-7 border border-hairline/60">
        <div className="flex flex-col items-center text-center mb-6">
          <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-primary/10 mb-3">
            <UserPlus className="h-6 w-6 text-primary" />
          </div>
          <h1 className="text-title-lg text-on-surface">Crear cuenta</h1>
          <p className="text-body-sm text-muted mt-1">
            Crea tu perfil de competidor, vincula tus handles y solicita unirte al tracking.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-1.5">
            <label htmlFor="username" className="block text-body-sm font-medium text-on-surface">
              Nombre de usuario
            </label>
            <input
              id="username"
              type="text"
              autoComplete="username"
              placeholder="ej. carlos_cp"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              className="w-full h-10 rounded-lg bg-surface-elevated text-body border border-hairline/60 px-3 text-body-md placeholder:text-muted focus:outline-none focus:ring-2 focus:ring-primary/50"
            />
            <p className="text-caption text-muted">3 a 32 caracteres. Será tu enlace público: /u/{username || 'usuario'}</p>
          </div>

          <div className="space-y-1.5">
            <label htmlFor="email" className="block text-body-sm font-medium text-on-surface">
              Correo electrónico
            </label>
            <input
              id="email"
              type="email"
              autoComplete="email"
              placeholder="correo@ejemplo.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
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
              autoComplete="new-password"
              placeholder="Mínimo 8 caracteres"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full h-10 rounded-lg bg-surface-elevated text-body border border-hairline/60 px-3 text-body-md placeholder:text-muted focus:outline-none focus:ring-2 focus:ring-primary/50"
            />
          </div>

          <div className="space-y-1.5">
            <label htmlFor="confirmPassword" className="block text-body-sm font-medium text-on-surface">
              Confirmar contraseña
            </label>
            <input
              id="confirmPassword"
              type="password"
              autoComplete="new-password"
              placeholder="Repite tu contraseña"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              className="w-full h-10 rounded-lg bg-surface-elevated text-body border border-hairline/60 px-3 text-body-md placeholder:text-muted focus:outline-none focus:ring-2 focus:ring-primary/50"
            />
          </div>

          {error && (
            <div className="rounded-lg bg-trading-down/10 border border-trading-down/30 px-3 py-2 text-body-sm text-trading-down">
              {error}
            </div>
          )}

          <Button type="submit" disabled={submitting} className="w-full h-10 gap-1.5">
            {submitting ? 'Creando cuenta...' : (
              <>
                Crear cuenta <ArrowRight className="h-4 w-4" />
              </>
            )}
          </Button>
        </form>

        <p className="text-center text-body-sm text-muted mt-5">
          ¿Ya tienes una cuenta?{' '}
          <Link href="/login" className="text-primary font-medium hover:underline">
            Inicia sesión
          </Link>
        </p>
      </Card>
    </div>
  )
}
