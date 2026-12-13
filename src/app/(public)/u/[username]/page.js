'use client'

export const runtime = 'edge'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import axios from 'axios'
import { ArrowLeft, User, GraduationCap, Code2, ExternalLink, Activity, Calendar } from 'lucide-react'
import { Card } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Skeleton } from '@/components/ui/skeleton'
import { VerifiedBadge } from '@/components/VerifiedBadge'

const PLATFORM_META = {
  CODEFORCES: { label: 'Codeforces', url: (h) => `https://codeforces.com/profile/${h}`, icon: '/codeforces.svg' },
  ATCODER: { label: 'AtCoder', url: (h) => `https://atcoder.jp/users/${h}`, icon: '/atcoder.svg' },
  CODECHEF: { label: 'CodeChef', url: (h) => `https://www.codechef.com/users/${h}`, icon: '/codechef.svg' },
  VJUDGE: { label: 'VJudge', url: (h) => `https://vjudge.net/user/${h}` },
  LEETCODE: { label: 'LeetCode', url: (h) => `https://leetcode.com/u/${h}`, icon: '/leetcode.svg' },
  USACO: { label: 'USACO', url: null },
  BLITZCODING: { label: 'Blitzcoding', url: (h) => `https://blitzcoding.com/${h}` },
  KATTIS: { label: 'Kattis', url: (h) => `https://open.kattis.com/users/${h}` },
  SPOJ: { label: 'SPOJ', url: (h) => `https://www.spoj.com/users/${h}` },
  CSES: { label: 'CSES', url: null },
}

export default function PublicAccountProfilePage({ params }) {
  const { username } = params
  const [profile, setProfile] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    const API = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001/api'
    let active = true
    setLoading(true)
    setError('')
    axios.get(`${API}/profiles/${encodeURIComponent(username)}`)
      .then((res) => {
        if (!active) return
        if (res.data?.success) setProfile(res.data.data)
        else setError('Perfil no encontrado')
      })
      .catch((err) => {
        if (!active) return
        setError(err.response?.data?.error || 'Perfil no encontrado')
      })
      .finally(() => {
        if (active) setLoading(false)
      })
    return () => { active = false }
  }, [username])

  if (loading) {
    return (
      <div className="max-w-3xl mx-auto space-y-4">
        <Skeleton className="h-40 w-full rounded-xl" />
        <Skeleton className="h-32 w-full rounded-xl" />
      </div>
    )
  }

  if (error || !profile) {
    return (
      <Card className="max-w-lg mx-auto rounded-xl p-8 text-center">
        <User className="h-10 w-10 text-muted mx-auto mb-3" />
        <h1 className="text-title-md text-on-surface mb-1">Perfil no encontrado</h1>
        <p className="text-body-sm text-muted mb-4">{error || 'La cuenta solicitada no existe.'}</p>
        <Link href="/">
          <Button variant="secondary" size="sm">
            <ArrowLeft className="mr-1.5 h-3.5 w-3.5" /> Volver al inicio
          </Button>
        </Link>
      </Card>
    )
  }

  const fullName = [profile.first_name, profile.last_name].filter(Boolean).join(' ')
  const hasAcademic = profile.university || profile.career || profile.admission_year || profile.graduation_year
  const handles = profile.handles || []

  return (
    <div className="animate-fade-in max-w-3xl mx-auto space-y-5">
      <Card className="rounded-xl overflow-hidden border border-hairline/60">
        <div className="bg-gradient-to-r from-primary/15 to-transparent h-1.5" />
        <div className="p-6">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div className="flex items-start gap-4">
              <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-full bg-primary/10 text-primary text-title-lg font-bold ring-2 ring-surface-elevated">
                {profile.username?.charAt(0)?.toUpperCase() || 'U'}
              </div>
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <h1 className="text-title-lg text-on-surface">
                    {fullName || `@${profile.username}`}
                  </h1>
                  {fullName && (
                    <span className="text-body-sm text-muted">@{profile.username}</span>
                  )}
                </div>
                {profile.bio && (
                  <p className="text-body-md text-body mt-1.5 max-w-xl">{profile.bio}</p>
                )}
                <div className="flex flex-wrap items-center gap-3 mt-2 text-caption text-muted">
                  <span className="inline-flex items-center gap-1">
                    <Calendar className="h-3.5 w-3.5" />
                    Miembro desde {new Date(profile.created_at).toLocaleDateString()}
                  </span>
                  {profile.tracking_status === 'approved' && profile.tracked_handle && (
                    <Badge variant="secondary" className="text-trading-up bg-trading-up/10 border-trading-up/30">
                      Tracking activo
                    </Badge>
                  )}
                </div>
              </div>
            </div>

            {profile.tracking_status === 'approved' && profile.tracked_handle && (
              <Link href={`/user/${profile.tracked_handle}`}>
                <Button size="sm" className="gap-1.5">
                  <Activity className="h-4 w-4" /> Ver estadísticas de tracking
                </Button>
              </Link>
            )}
          </div>
        </div>
      </Card>

      {hasAcademic && (
        <Card className="rounded-xl p-5 border border-hairline/60">
          <div className="flex items-center gap-2 mb-3">
            <GraduationCap className="h-4 w-4 text-primary" />
            <h2 className="text-title-sm text-on-surface">Información académica</h2>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-body-sm">
            {profile.university && (
              <div className="rounded-lg bg-surface-elevated/60 p-3">
                <span className="block text-caption text-muted">Universidad</span>
                <span className="font-medium text-on-surface">{profile.university}</span>
              </div>
            )}
            {profile.career && (
              <div className="rounded-lg bg-surface-elevated/60 p-3">
                <span className="block text-caption text-muted">Carrera profesional</span>
                <span className="font-medium text-on-surface">{profile.career}</span>
              </div>
            )}
            {profile.admission_year && (
              <div className="rounded-lg bg-surface-elevated/60 p-3">
                <span className="block text-caption text-muted">Año de ingreso</span>
                <span className="font-medium text-on-surface">{profile.admission_year}</span>
              </div>
            )}
            {profile.graduation_year && (
              <div className="rounded-lg bg-surface-elevated/60 p-3">
                <span className="block text-caption text-muted">Año de egreso</span>
                <span className="font-medium text-on-surface">{profile.graduation_year}</span>
              </div>
            )}
          </div>
        </Card>
      )}

      <Card className="rounded-xl p-5 border border-hairline/60">
        <div className="flex items-center gap-2 mb-3">
          <Code2 className="h-4 w-4 text-primary" />
          <h2 className="text-title-sm text-on-surface">Handles de competidor</h2>
        </div>

        {handles.length === 0 ? (
          <p className="text-body-sm text-muted">Este usuario aún no ha agregado handles públicos.</p>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            {handles.map((h) => {
              const meta = PLATFORM_META[h.platform] || { label: h.platform, url: null }
              const href = meta.url ? meta.url(h.handle) : null
              const content = (
                <div className="flex items-center justify-between rounded-lg bg-surface-elevated/60 hover:bg-surface-elevated border border-hairline/40 px-3.5 py-2.5 transition-colors">
                  <div className="flex items-center gap-2.5 min-w-0">
                    {meta.icon && (
                      <img src={meta.icon} alt={meta.label} className="h-4 w-4 object-contain shrink-0" />
                    )}
                    <div className="min-w-0">
                      <span className="block text-[11px] uppercase tracking-wider text-muted">{meta.label}</span>
                      <span className="inline-flex items-center gap-1.5 text-body-md font-semibold text-on-surface truncate">
                        {h.handle}
                        <VerifiedBadge verified={h.is_verified} size="sm" />
                      </span>
                    </div>
                  </div>
                  {href && <ExternalLink className="h-3.5 w-3.5 text-muted shrink-0" />}
                </div>
              )
              return href ? (
                <a key={h.platform} href={href} target="_blank" rel="noopener noreferrer">
                  {content}
                </a>
              ) : (
                <div key={h.platform}>{content}</div>
              )
            })}
          </div>
        )}
      </Card>
    </div>
  )
}
