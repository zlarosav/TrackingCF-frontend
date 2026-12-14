'use client'

export const runtime = 'edge'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import axios from 'axios'
import { ArrowLeft, User } from 'lucide-react'
import { apiClient } from '@/lib/api'
import { Card } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Skeleton } from '@/components/ui/skeleton'
import UnifiedProfileView from '@/components/user/UnifiedProfileView'

export default function PublicAccountProfilePage({ params }) {
  const { username } = params
  const [accountProfile, setAccountProfile] = useState(null)
  const [trackedUser, setTrackedUser] = useState(null)
  const [submissions, setSubmissions] = useState([])
  const [stats, setStats] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    const API = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001/api'
    let active = true

    async function load() {
      setLoading(true)
      setError('')
      setTrackedUser(null)
      setSubmissions([])
      setStats(null)
      try {
        const res = await axios.get(`${API}/profiles/${encodeURIComponent(username)}`)
        if (!active) return
        if (!res.data?.success || !res.data.data) {
          setError('Perfil no encontrado')
          return
        }
        const prof = res.data.data
        setAccountProfile(prof)

        if (prof.tracked_handle) {
          const [userRes, submissionsRes, statsRes] = await Promise.all([
            apiClient.getUser(prof.tracked_handle).catch(() => null),
            apiClient.getSubmissions(prof.tracked_handle, { limit: 1000 }).catch(() => null),
            apiClient.getStats(prof.tracked_handle).catch(() => null),
          ])
          if (!active) return
          if (userRes?.success) setTrackedUser(userRes.data)
          if (submissionsRes?.success) setSubmissions(submissionsRes.data.submissions || [])
          if (statsRes?.success) setStats(statsRes.data)
        }
      } catch (err) {
        if (!active) return
        setError(err.response?.data?.error || 'Perfil no encontrado')
      } finally {
        if (active) setLoading(false)
      }
    }

    load()
    return () => {
      active = false
    }
  }, [username])

  if (loading) {
    return (
      <div className="max-w-5xl mx-auto space-y-4">
        <Skeleton className="h-40 w-full rounded-xl" />
        <Skeleton className="h-12 w-full rounded-xl" />
        <Skeleton className="h-80 w-full rounded-xl" />
      </div>
    )
  }

  if (error || !accountProfile) {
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

  return (
    <UnifiedProfileView
      accountProfile={accountProfile}
      user={trackedUser}
      submissions={submissions}
      stats={stats}
      defaultTab="general"
    />
  )
}
