'use client'

import { Suspense, useEffect, useMemo, useState } from 'react'
import Link from 'next/link'
import { useRouter, useSearchParams } from 'next/navigation'
import axios from 'axios'
import {
  User, GraduationCap, Code2, ShieldCheck, ExternalLink, RefreshCw,
  CheckCircle2, Clock, AlertTriangle, Trash2, Sparkles, Copy, Check, Eye, EyeOff, X
} from 'lucide-react'
import { Card } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Skeleton } from '@/components/ui/skeleton'
import { VerifiedBadge } from '@/components/VerifiedBadge'
import { useAuth, getAuthHeaders } from '@/lib/auth'

const PROFILE_TOKEN_INSTRUCTIONS = {
  ATCODER: {
    field: 'Affiliation',
    url: 'https://atcoder.jp/settings',
    linkLabel: 'Abrir configuración de AtCoder',
  },
  LEETCODE: {
    field: 'Display Name',
    url: 'https://leetcode.com/profile/',
    linkLabel: 'Abrir perfil de LeetCode',
  },
}

function formatCountdown(expiresAt, nowMs) {
  const diff = Math.max(0, Math.floor((new Date(expiresAt).getTime() - nowMs) / 1000))
  const m = Math.floor(diff / 60)
  const s = diff % 60
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`
}

function VisibilityToggle({ checked, onChange, disabled = false }) {
  return (
    <button
      type="button"
      disabled={disabled}
      onClick={() => onChange(!checked)}
      className={`inline-flex items-center gap-1.5 rounded-md px-2.5 py-1 text-caption font-medium border transition-colors ${
        checked
          ? 'bg-trading-up/10 text-trading-up border-trading-up/30 hover:bg-trading-up/15'
          : 'bg-surface-elevated text-muted border-hairline/60 hover:text-on-surface'
      } disabled:opacity-50`}
      title={checked ? 'Visible en tu perfil público' : 'Oculto en tu perfil público'}
    >
      {checked ? <Eye className="h-3.5 w-3.5" /> : <EyeOff className="h-3.5 w-3.5" />}
      <span>{checked ? 'Público' : 'Oculto'}</span>
    </button>
  )
}

function ConfiguracionInner() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const {
    token, account, profile, handles, activeChallenges, platforms,
    isAuthenticated, loading, refreshAccount, apiUrl
  } = useAuth()

  const [showWelcome, setShowWelcome] = useState(false)

  const [form, setForm] = useState({
    first_name: '',
    last_name: '',
    bio: '',
    university: '',
    career: '',
    admission_year: '',
    graduation_year: '',
    show_personal: true,
    show_academic: true,
    show_handles: true,
  })
  const [savingSection, setSavingSection] = useState(null)
  const [personalFeedback, setPersonalFeedback] = useState(null)
  const [academicFeedback, setAcademicFeedback] = useState(null)
  const [handlesVisibilityFeedback, setHandlesVisibilityFeedback] = useState(null)

  const [handleInputs, setHandleInputs] = useState({})
  const [handleBusy, setHandleBusy] = useState({})
  const [challengeMap, setChallengeMap] = useState({})
  const [verifFeedback, setVerifFeedback] = useState({})
  const [copiedPlatform, setCopiedPlatform] = useState(null)
  const [nowMs, setNowMs] = useState(Date.now())

  // Show welcome card ONLY once immediately after registration; strip ?onboarding=1 so reloads won't show it again.
  useEffect(() => {
    if (searchParams.get('onboarding') === '1') {
      setShowWelcome(true)
      if (typeof window !== 'undefined') {
        window.history.replaceState(null, '', '/configuracion')
      }
    }
  }, [searchParams])

  const copyToken = async (platform, code) => {
    try {
      await navigator.clipboard.writeText(code)
      setCopiedPlatform(platform)
      setTimeout(() => setCopiedPlatform((cur) => (cur === platform ? null : cur)), 2000)
    } catch (_) {}
  }

  useEffect(() => {
    if (!loading && !isAuthenticated) {
      router.replace('/login')
    }
  }, [loading, isAuthenticated, router])

  useEffect(() => {
    if (!profile) return
    setForm({
      first_name: profile.first_name || '',
      last_name: profile.last_name || '',
      bio: profile.bio || '',
      university: profile.university || '',
      career: profile.career || '',
      admission_year: profile.admission_year ? String(profile.admission_year) : '',
      graduation_year: profile.graduation_year ? String(profile.graduation_year) : '',
      show_personal: profile.show_personal !== false,
      show_academic: profile.show_academic !== false,
      show_handles: profile.show_handles !== false,
    })
  }, [profile])

  useEffect(() => {
    const next = {}
    for (const h of handles || []) {
      next[h.platform] = h.handle
    }
    setHandleInputs(next)
  }, [handles])

  useEffect(() => {
    const next = {}
    for (const ch of activeChallenges || []) {
      next[ch.platform] = ch
    }
    setChallengeMap(next)
  }, [activeChallenges])

  useEffect(() => {
    const hasActive = Object.keys(challengeMap).length > 0
    if (!hasActive) return
    const id = setInterval(() => setNowMs(Date.now()), 1000)
    return () => clearInterval(id)
  }, [challengeMap])

  const handlesByPlatform = useMemo(() => {
    const map = {}
    for (const h of handles || []) map[h.platform] = h
    return map
  }, [handles])

  const persistProfile = async (nextForm, section) => {
    setSavingSection(section)
    if (section === 'personal') setPersonalFeedback(null)
    if (section === 'academic') setAcademicFeedback(null)
    if (section === 'handles_visibility') setHandlesVisibilityFeedback(null)
    try {
      const payload = {
        first_name: nextForm.first_name.trim() || null,
        last_name: nextForm.last_name.trim() || null,
        bio: nextForm.bio.trim() || null,
        university: nextForm.university.trim() || null,
        career: nextForm.career.trim() || null,
        admission_year: nextForm.admission_year ? parseInt(nextForm.admission_year, 10) : null,
        graduation_year: nextForm.graduation_year ? parseInt(nextForm.graduation_year, 10) : null,
        show_personal: Boolean(nextForm.show_personal),
        show_academic: Boolean(nextForm.show_academic),
        show_handles: Boolean(nextForm.show_handles),
      }
      await axios.put(`${apiUrl}/account/profile`, payload, { headers: getAuthHeaders(token) })
      await refreshAccount()
      if (section === 'personal') setPersonalFeedback({ type: 'ok', text: 'Información personal guardada.' })
      if (section === 'academic') setAcademicFeedback({ type: 'ok', text: 'Información académica guardada.' })
      if (section === 'handles_visibility') {
        setHandlesVisibilityFeedback({
          type: 'ok',
          text: nextForm.show_handles ? 'Tus handles ahora son visibles en tu perfil público.' : 'Tus handles ahora están ocultos en tu perfil público.',
        })
      }
    } catch (err) {
      const msg = err.response?.data?.error || 'Error al guardar cambios.'
      if (section === 'personal') setPersonalFeedback({ type: 'err', text: msg })
      if (section === 'academic') setAcademicFeedback({ type: 'err', text: msg })
      if (section === 'handles_visibility') setHandlesVisibilityFeedback({ type: 'err', text: msg })
    } finally {
      setSavingSection(null)
    }
  }

  const toggleVisibility = (field, section) => (nextVal) => {
    const updated = { ...form, [field]: nextVal }
    setForm(updated)
    persistProfile(updated, section)
  }

  const saveHandle = async (platform) => {
    const val = (handleInputs[platform] || '').trim()
    if (!val) return
    setHandleBusy((p) => ({ ...p, [platform]: 'saving' }))
    setVerifFeedback((p) => ({ ...p, [platform]: null }))
    try {
      await axios.put(`${apiUrl}/account/handles/${platform}`, { handle: val }, { headers: getAuthHeaders(token) })
      await refreshAccount()
      setVerifFeedback((p) => ({ ...p, [platform]: { type: 'ok', text: 'Handle guardado.' } }))
    } catch (err) {
      setVerifFeedback((p) => ({ ...p, [platform]: { type: 'err', text: err.response?.data?.error || 'Error al guardar handle.' } }))
    } finally {
      setHandleBusy((p) => ({ ...p, [platform]: null }))
    }
  }

  const deleteHandle = async (platform) => {
    setHandleBusy((p) => ({ ...p, [platform]: 'deleting' }))
    setVerifFeedback((p) => ({ ...p, [platform]: null }))
    try {
      await axios.delete(`${apiUrl}/account/handles/${platform}`, { headers: getAuthHeaders(token) })
      setChallengeMap((prev) => {
        const copy = { ...prev }
        delete copy[platform]
        return copy
      })
      await refreshAccount()
    } catch (err) {
      setVerifFeedback((p) => ({ ...p, [platform]: { type: 'err', text: err.response?.data?.error || 'Error al eliminar handle.' } }))
    } finally {
      setHandleBusy((p) => ({ ...p, [platform]: null }))
    }
  }

  const startVerification = async (platform) => {
    setHandleBusy((p) => ({ ...p, [platform]: 'starting' }))
    setVerifFeedback((p) => ({ ...p, [platform]: null }))
    try {
      const res = await axios.post(`${apiUrl}/account/handles/${platform}/verify/start`, {}, { headers: getAuthHeaders(token) })
      if (res.data?.success && res.data.data) {
        setChallengeMap((prev) => ({ ...prev, [platform]: res.data.data }))
      }
    } catch (err) {
      setVerifFeedback((p) => ({ ...p, [platform]: { type: 'err', text: err.response?.data?.error || 'No se pudo iniciar la verificación.' } }))
    } finally {
      setHandleBusy((p) => ({ ...p, [platform]: null }))
    }
  }

  const checkVerification = async (platform) => {
    setHandleBusy((p) => ({ ...p, [platform]: 'checking' }))
    setVerifFeedback((p) => ({ ...p, [platform]: null }))
    try {
      const res = await axios.post(`${apiUrl}/account/handles/${platform}/verify/check`, {}, { headers: getAuthHeaders(token) })
      const data = res.data?.data
      if (data?.verified) {
        setChallengeMap((prev) => {
          const copy = { ...prev }
          delete copy[platform]
          return copy
        })
        await refreshAccount()
        setVerifFeedback((p) => ({ ...p, [platform]: { type: 'ok', text: data.message || '¡Handle verificado con éxito!' } }))
      } else {
        setVerifFeedback((p) => ({ ...p, [platform]: { type: 'warn', text: data?.message || 'Aún no detectamos tu envío.' } }))
      }
    } catch (err) {
      setVerifFeedback((p) => ({ ...p, [platform]: { type: 'err', text: err.response?.data?.error || 'Error al comprobar.' } }))
    } finally {
      setHandleBusy((p) => ({ ...p, [platform]: null }))
    }
  }

  if (loading || !isAuthenticated || !account) {
    return (
      <div className="max-w-4xl mx-auto space-y-4">
        <Skeleton className="h-24 w-full rounded-xl" />
        <Skeleton className="h-64 w-full rounded-xl" />
      </div>
    )
  }

  const verifiablePlatforms = (platforms || []).filter((p) => p.verifiable)
  const otherPlatforms = (platforms || []).filter((p) => !p.verifiable)

  return (
    <div className="animate-fade-in max-w-4xl mx-auto space-y-6 pb-8">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-title-lg text-on-surface">Configuración de perfil</h1>
          <p className="text-body-sm text-muted">
            Cuenta <span className="font-semibold text-on-surface">@{account.username}</span> · Todos los campos son opcionales.
          </p>
        </div>
        <Link href={`/u/${account.username}`}>
          <Button variant="secondary" size="sm" className="gap-1.5">
            Ver mi perfil público <ExternalLink className="h-3.5 w-3.5" />
          </Button>
        </Link>
      </div>

      {/* One-time Welcome Banner (only right after registration; disappears on reload or close) */}
      {showWelcome && (
        <Card className="rounded-xl p-4 sm:p-5 border border-primary/40 bg-primary/5">
          <div className="flex items-start justify-between gap-3">
            <div className="flex items-start gap-3">
              <Sparkles className="h-5 w-5 text-primary shrink-0 mt-0.5" />
              <div>
                <h2 className="text-body-md font-semibold text-on-surface">¡Bienvenido a TrackingCF!</h2>
                <p className="text-body-sm text-muted mt-0.5">
                  Completa tu información personal, académica y tus handles de competidor si lo deseas. Ningún campo es obligatorio y puedes volver aquí cuando quieras.
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setShowWelcome(false)}
              aria-label="Cerrar bienvenida"
              className="p-1 rounded-md text-muted hover:text-on-surface hover:bg-surface-elevated transition-colors shrink-0"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </Card>
      )}

      {/* Tracking Status Banner */}
      <Card className="rounded-xl p-4 border border-hairline/60">
        {account.tracking_status === 'approved' && (
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2.5">
              <CheckCircle2 className="h-5 w-5 text-trading-up shrink-0" />
              <div>
                <p className="text-body-md font-semibold text-on-surface">Tracking activo</p>
                <p className="text-body-sm text-muted">
                  Tu cuenta está aprobada y vinculada al leaderboard de TrackingCF.
                </p>
              </div>
            </div>
            <Link href={`/u/${account.username}`}>
              <Button size="sm">Ver mi perfil y estadísticas</Button>
            </Link>
          </div>
        )}

        {account.tracking_status === 'pending_approval' && (
          <div className="flex items-start gap-2.5">
            <Clock className="h-5 w-5 text-amber-500 shrink-0 mt-0.5" />
            <div>
              <p className="text-body-md font-semibold text-on-surface">Tracking pendiente de aprobación</p>
              <p className="text-body-sm text-muted">
                Tu handle de Codeforces ya fue verificado. Un administrador activará tu tracking manualmente desde la consola de administración.
              </p>
            </div>
          </div>
        )}

        {account.tracking_status === 'rejected' && (
          <div className="flex items-start gap-2.5">
            <AlertTriangle className="h-5 w-5 text-trading-down shrink-0 mt-0.5" />
            <div>
              <p className="text-body-md font-semibold text-on-surface">Solicitud de tracking rechazada</p>
              <p className="text-body-sm text-muted">
                Un administrador rechazó la solicitud actual. Si actualizas y verificas tu handle nuevamente, podrá ser revisada otra vez.
              </p>
            </div>
          </div>
        )}

        {(!account.tracking_status || account.tracking_status === 'none') && (
          <div className="flex items-start gap-2.5">
            <ShieldCheck className="h-5 w-5 text-primary shrink-0 mt-0.5" />
            <div>
              <p className="text-body-md font-semibold text-on-surface">¿Quieres aparecer en el tracking?</p>
              <p className="text-body-sm text-muted">
                Guarda y verifica tu handle de <span className="font-medium text-on-surface">Codeforces</span> más abajo. Una vez verificado, tu solicitud quedará pendiente hasta que un administrador la apruebe manualmente.
              </p>
            </div>
          </div>
        )}
      </Card>

      {/* Section 1: Personal Info (independent save & visibility) */}
      <form
        onSubmit={(e) => {
          e.preventDefault()
          persistProfile(form, 'personal')
        }}
      >
        <Card className="rounded-xl p-5 border border-hairline/60 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <User className="h-4 w-4 text-primary" />
              <h2 className="text-title-sm text-on-surface">Información personal</h2>
              <span className="text-caption text-muted">· Opcional</span>
            </div>
            <VisibilityToggle
              checked={form.show_personal}
              disabled={savingSection === 'personal'}
              onChange={toggleVisibility('show_personal', 'personal')}
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <label className="block text-body-sm font-medium text-on-surface">Nombre</label>
              <input
                type="text"
                placeholder="Ej. Carlos"
                value={form.first_name}
                onChange={(e) => setForm((p) => ({ ...p, first_name: e.target.value }))}
                className="w-full h-10 rounded-lg bg-surface-elevated text-body border border-hairline/60 px-3 text-body-md placeholder:text-muted focus:outline-none focus:ring-2 focus:ring-primary/50"
              />
            </div>
            <div className="space-y-1.5">
              <label className="block text-body-sm font-medium text-on-surface">Apellidos</label>
              <input
                type="text"
                placeholder="Ej. Mendoza López"
                value={form.last_name}
                onChange={(e) => setForm((p) => ({ ...p, last_name: e.target.value }))}
                className="w-full h-10 rounded-lg bg-surface-elevated text-body border border-hairline/60 px-3 text-body-md placeholder:text-muted focus:outline-none focus:ring-2 focus:ring-primary/50"
              />
            </div>
          </div>

          <div className="space-y-1.5">
            <label className="block text-body-sm font-medium text-on-surface">Bio corta</label>
            <textarea
              rows={2}
              maxLength={300}
              placeholder="Cuéntanos brevemente sobre ti o tus metas en programación competitiva..."
              value={form.bio}
              onChange={(e) => setForm((p) => ({ ...p, bio: e.target.value }))}
              className="w-full rounded-lg bg-surface-elevated text-body border border-hairline/60 px-3 py-2 text-body-md placeholder:text-muted focus:outline-none focus:ring-2 focus:ring-primary/50"
            />
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
            <div>
              {personalFeedback && (
                <p className={`text-body-sm ${personalFeedback.type === 'ok' ? 'text-trading-up' : 'text-trading-down'}`}>
                  {personalFeedback.text}
                </p>
              )}
            </div>
            <Button type="submit" disabled={savingSection === 'personal'}>
              {savingSection === 'personal' ? 'Guardando...' : 'Guardar información personal'}
            </Button>
          </div>
        </Card>
      </form>

      {/* Section 2: Academic Info (independent save & visibility) */}
      <form
        onSubmit={(e) => {
          e.preventDefault()
          persistProfile(form, 'academic')
        }}
      >
        <Card className="rounded-xl p-5 border border-hairline/60 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <GraduationCap className="h-4 w-4 text-primary" />
              <h2 className="text-title-sm text-on-surface">Información académica</h2>
              <span className="text-caption text-muted">· Opcional</span>
            </div>
            <VisibilityToggle
              checked={form.show_academic}
              disabled={savingSection === 'academic'}
              onChange={toggleVisibility('show_academic', 'academic')}
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <label className="block text-body-sm font-medium text-on-surface">Universidad</label>
              <input
                type="text"
                placeholder="Ej. Universidad Nacional de Ingeniería"
                value={form.university}
                onChange={(e) => setForm((p) => ({ ...p, university: e.target.value }))}
                className="w-full h-10 rounded-lg bg-surface-elevated text-body border border-hairline/60 px-3 text-body-md placeholder:text-muted focus:outline-none focus:ring-2 focus:ring-primary/50"
              />
            </div>
            <div className="space-y-1.5">
              <label className="block text-body-sm font-medium text-on-surface">Carrera profesional</label>
              <input
                type="text"
                placeholder="Ej. Ciencias de la Computación"
                value={form.career}
                onChange={(e) => setForm((p) => ({ ...p, career: e.target.value }))}
                className="w-full h-10 rounded-lg bg-surface-elevated text-body border border-hairline/60 px-3 text-body-md placeholder:text-muted focus:outline-none focus:ring-2 focus:ring-primary/50"
              />
            </div>
            <div className="space-y-1.5">
              <label className="block text-body-sm font-medium text-on-surface">Año de ingreso</label>
              <input
                type="number"
                min="1970"
                max="2100"
                placeholder="Ej. 2022"
                value={form.admission_year}
                onChange={(e) => setForm((p) => ({ ...p, admission_year: e.target.value }))}
                className="w-full h-10 rounded-lg bg-surface-elevated text-body border border-hairline/60 px-3 text-body-md placeholder:text-muted focus:outline-none focus:ring-2 focus:ring-primary/50"
              />
            </div>
            <div className="space-y-1.5">
              <label className="block text-body-sm font-medium text-on-surface">Año de egreso (o estimado)</label>
              <input
                type="number"
                min="1970"
                max="2100"
                placeholder="Ej. 2027"
                value={form.graduation_year}
                onChange={(e) => setForm((p) => ({ ...p, graduation_year: e.target.value }))}
                className="w-full h-10 rounded-lg bg-surface-elevated text-body border border-hairline/60 px-3 text-body-md placeholder:text-muted focus:outline-none focus:ring-2 focus:ring-primary/50"
              />
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
            <div>
              {academicFeedback && (
                <p className={`text-body-sm ${academicFeedback.type === 'ok' ? 'text-trading-up' : 'text-trading-down'}`}>
                  {academicFeedback.text}
                </p>
              )}
            </div>
            <Button type="submit" disabled={savingSection === 'academic'}>
              {savingSection === 'academic' ? 'Guardando...' : 'Guardar información académica'}
            </Button>
          </div>
        </Card>
      </form>

      {/* Section 3: Competitor Handles — Verifiable */}
      <Card className="rounded-xl p-5 border border-hairline/60 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Code2 className="h-4 w-4 text-primary" />
            <h2 className="text-title-sm text-on-surface">Información de competidor · Jueces verificables</h2>
          </div>
          <div className="flex items-center gap-2">
            <VisibilityToggle
              checked={form.show_handles}
              disabled={savingSection === 'handles_visibility'}
              onChange={toggleVisibility('show_handles', 'handles_visibility')}
            />
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2">
          <p className="text-body-sm text-muted">
            Cuando está en público, primero se muestran tus handles verificados y al final los jueces sin verificación automática.
          </p>
          <span className="inline-flex items-center gap-1.5 text-caption text-muted">
            <VerifiedBadge verified size="sm" /> Solo verificados muestran insignia
          </span>
        </div>

        {handlesVisibilityFeedback && (
          <p className={`text-body-sm ${handlesVisibilityFeedback.type === 'ok' ? 'text-trading-up' : 'text-trading-down'}`}>
            {handlesVisibilityFeedback.text}
          </p>
        )}

        <div className="space-y-3">
          {verifiablePlatforms.map((p) => {
            const saved = handlesByPlatform[p.platform]
            const currentVal = handleInputs[p.platform] ?? ''
            const busy = handleBusy[p.platform]
            const challenge = challengeMap[p.platform]
            const feedback = verifFeedback[p.platform]
            const isDirty = saved ? saved.handle !== currentVal.trim() : currentVal.trim().length > 0

            return (
              <div key={p.platform} className="rounded-xl bg-surface-elevated/50 border border-hairline/50 p-4 space-y-3">
                <div className="flex flex-wrap items-center gap-2 justify-between">
                  <div className="flex items-center gap-2">
                    <span className="text-body-md font-semibold text-on-surface">{p.label}</span>
                    {saved?.is_verified && (
                      <span className="inline-flex items-center gap-1 text-caption text-primary font-medium">
                        <VerifiedBadge verified size="sm" /> Verificado
                      </span>
                    )}
                    {p.platform === 'CODEFORCES' && (
                      <span className="rounded-sm bg-primary/10 text-primary px-1.5 py-0.5 text-[11px] font-medium">
                        Requerido para tracking
                      </span>
                    )}
                  </div>
                  {saved && (
                    <button
                      type="button"
                      onClick={() => deleteHandle(p.platform)}
                      disabled={Boolean(busy)}
                      className="inline-flex items-center gap-1 text-caption text-muted hover:text-trading-down transition-colors"
                    >
                      <Trash2 className="h-3.5 w-3.5" /> Quitar
                    </button>
                  )}
                </div>

                <div className="flex flex-wrap gap-2">
                  <input
                    type="text"
                    placeholder={`Tu handle en ${p.label}`}
                    value={currentVal}
                    onChange={(e) => setHandleInputs((prev) => ({ ...prev, [p.platform]: e.target.value }))}
                    className="flex-1 min-w-[200px] h-10 rounded-lg bg-surface-card text-body border border-hairline/60 px-3 text-body-md placeholder:text-muted focus:outline-none focus:ring-2 focus:ring-primary/50"
                  />
                  <Button
                    type="button"
                    variant={isDirty ? 'default' : 'secondary'}
                    disabled={Boolean(busy) || !currentVal.trim()}
                    onClick={() => saveHandle(p.platform)}
                    className="h-10"
                  >
                    {busy === 'saving' ? 'Guardando...' : 'Guardar'}
                  </Button>
                  {saved && !saved.is_verified && !isDirty && !challenge && (
                    <Button
                      type="button"
                      variant="default"
                      disabled={Boolean(busy)}
                      onClick={() => startVerification(p.platform)}
                      className="h-10 gap-1.5"
                    >
                      <ShieldCheck className="h-4 w-4" />
                      {busy === 'starting' ? 'Generando...' : 'Verificar propiedad'}
                    </Button>
                  )}
                </div>

                {challenge && !saved?.is_verified && (
                  <div className="rounded-lg bg-surface-card border border-primary/40 p-3.5 space-y-2.5">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="text-body-sm font-semibold text-on-surface">
                        Reto de verificación · {p.label}
                      </span>
                      <span className="inline-flex items-center gap-1 font-mono text-caption text-primary">
                        <Clock className="h-3.5 w-3.5" /> Expira en {formatCountdown(challenge.expires_at, nowMs)}
                      </span>
                    </div>

                    {p.verification_mode === 'profile_token' && challenge.verification_token ? (() => {
                      const info = PROFILE_TOKEN_INSTRUCTIONS[p.platform] || {
                        field: 'perfil público',
                        url: p.profile_url_prefix ? `${p.profile_url_prefix}${challenge.handle}` : '#',
                        linkLabel: `Abrir ${p.label}`,
                      }
                      return (
                        <>
                          <p className="text-body-sm text-body">
                            Pega temporalmente el siguiente código en el campo <span className="font-semibold text-on-surface">{info.field}</span> de tu cuenta <span className="font-mono font-semibold text-on-surface">{challenge.handle}</span>, guarda los cambios y presiona <span className="font-semibold text-on-surface">Comprobar perfil</span>. Después de verificar puedes borrarlo.
                          </p>

                          <div className="flex flex-wrap items-center justify-between gap-2 rounded-lg bg-surface-elevated border border-hairline/60 px-3.5 py-2.5">
                            <span className="font-mono text-title-sm tracking-wider font-bold text-primary select-all">
                              {challenge.verification_token}
                            </span>
                            <Button
                              type="button"
                              size="sm"
                              variant="secondary"
                              onClick={() => copyToken(p.platform, challenge.verification_token)}
                              className="h-8 gap-1.5"
                            >
                              {copiedPlatform === p.platform ? (
                                <>
                                  <Check className="h-3.5 w-3.5 text-trading-up" /> Copiado
                                </>
                              ) : (
                                <>
                                  <Copy className="h-3.5 w-3.5" /> Copiar código
                                </>
                              )}
                            </Button>
                          </div>

                          <div className="flex flex-wrap items-center gap-2 pt-1">
                            <Button
                              type="button"
                              size="sm"
                              disabled={Boolean(busy)}
                              onClick={() => checkVerification(p.platform)}
                              className="gap-1.5"
                            >
                              <CheckCircle2 className="h-3.5 w-3.5" />
                              {busy === 'checking' ? 'Comprobando...' : 'Comprobar perfil'}
                            </Button>
                            <a href={info.url} target="_blank" rel="noopener noreferrer">
                              <Button type="button" size="sm" variant="secondary" className="gap-1.5">
                                {info.linkLabel} <ExternalLink className="h-3.5 w-3.5" />
                              </Button>
                            </a>
                          </div>
                        </>
                      )
                    })() : challenge.problem ? (
                      <>
                        <p className="text-body-sm text-body">
                          Envía <span className="font-semibold text-on-surface">cualquier submission</span> (por ejemplo un <span className="font-mono">Compilation Error</span>) al siguiente problema desde tu cuenta <span className="font-mono font-semibold text-on-surface">{challenge.handle}</span>:
                        </p>

                        <a
                          href={challenge.problem.problem_url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="flex items-center justify-between rounded-lg bg-surface-elevated hover:bg-primary/10 border border-hairline/60 px-3 py-2.5 transition-colors"
                        >
                          <div>
                            <span className="block text-body-md font-semibold text-primary">
                              {challenge.problem.problem_name}
                            </span>
                            <span className="text-caption font-mono text-muted">
                              {challenge.problem.contest_id ? `${challenge.problem.contest_id} / ` : ''}{challenge.problem.problem_code}
                            </span>
                          </div>
                          <ExternalLink className="h-4 w-4 text-primary shrink-0" />
                        </a>

                        <div className="flex flex-wrap gap-2 pt-1">
                          <Button
                            type="button"
                            size="sm"
                            disabled={Boolean(busy)}
                            onClick={() => checkVerification(p.platform)}
                            className="gap-1.5"
                          >
                            <CheckCircle2 className="h-3.5 w-3.5" />
                            {busy === 'checking' ? 'Comprobando...' : 'Comprobar envío'}
                          </Button>
                          <Button
                            type="button"
                            size="sm"
                            variant="secondary"
                            disabled={Boolean(busy)}
                            onClick={() => startVerification(p.platform)}
                            className="gap-1.5"
                          >
                            <RefreshCw className="h-3.5 w-3.5" />
                            Cambiar problema
                          </Button>
                        </div>
                      </>
                    ) : null}
                  </div>
                )}

                {feedback && (
                  <p className={`text-body-sm ${
                    feedback.type === 'ok' ? 'text-trading-up'
                      : feedback.type === 'warn' ? 'text-amber-500'
                      : 'text-trading-down'
                  }`}>
                    {feedback.text}
                  </p>
                )}
              </div>
            )
          })}
        </div>
      </Card>

      {/* Section 4: Competitor Handles — Non-verifiable */}
      <Card className="rounded-xl p-5 border border-hairline/60 space-y-4">
        <div>
          <h2 className="text-title-sm text-on-surface">Otros jueces (sin verificación automática)</h2>
          <p className="text-body-sm text-muted mt-0.5">
            Estos handles se muestran al final en tu perfil público (si los handles están visibles), sin insignia de verificación automática.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {otherPlatforms.map((p) => {
            const saved = handlesByPlatform[p.platform]
            const currentVal = handleInputs[p.platform] ?? ''
            const busy = handleBusy[p.platform]
            const feedback = verifFeedback[p.platform]
            return (
              <div key={p.platform} className="rounded-xl bg-surface-elevated/50 border border-hairline/50 p-3.5 space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-body-sm font-semibold text-on-surface">{p.label}</span>
                  {saved && (
                    <button
                      type="button"
                      onClick={() => deleteHandle(p.platform)}
                      disabled={Boolean(busy)}
                      className="text-caption text-muted hover:text-trading-down transition-colors"
                    >
                      Quitar
                    </button>
                  )}
                </div>
                <div className="flex gap-2">
                  <input
                    type="text"
                    placeholder={`Handle en ${p.label}`}
                    value={currentVal}
                    onChange={(e) => setHandleInputs((prev) => ({ ...prev, [p.platform]: e.target.value }))}
                    className="flex-1 min-w-0 h-9 rounded-lg bg-surface-card text-body border border-hairline/60 px-2.5 text-body-sm placeholder:text-muted focus:outline-none focus:ring-2 focus:ring-primary/50"
                  />
                  <Button
                    type="button"
                    size="sm"
                    variant="secondary"
                    disabled={Boolean(busy) || !currentVal.trim()}
                    onClick={() => saveHandle(p.platform)}
                    className="h-9"
                  >
                    {busy === 'saving' ? '...' : 'Guardar'}
                  </Button>
                </div>
                {feedback && (
                  <p className={`text-caption ${feedback.type === 'ok' ? 'text-trading-up' : 'text-trading-down'}`}>
                    {feedback.text}
                  </p>
                )}
              </div>
            )
          })}
        </div>
      </Card>
    </div>
  )
}

export default function ConfiguracionPage() {
  return (
    <Suspense fallback={<div className="max-w-4xl mx-auto space-y-4"><Skeleton className="h-40 w-full rounded-xl" /></div>}>
      <ConfiguracionInner />
    </Suspense>
  )
}
