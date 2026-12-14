'use client'

export const runtime = 'edge'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import { apiClient } from '@/lib/api'
import { Button } from '@/components/ui/button'
import { Skeleton } from '@/components/ui/skeleton'
import { Card } from '@/components/ui/card'
import { ArrowLeft, Award } from 'lucide-react'
import UnifiedProfileView from '@/components/user/UnifiedProfileView'

export default function UserPage({ params }) {
  const { handle } = params
  const [user, setUser] = useState(null)
  const [submissions, setSubmissions] = useState([])
  const [stats, setStats] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  useEffect(() => {
    let active = true
    async function fetchData() {
      try {
        setLoading(true)
        setError(null)
        const [userRes, submissionsRes, statsRes] = await Promise.all([
          apiClient.getUser(handle),
          apiClient.getSubmissions(handle, { limit: 1000 }),
          apiClient.getStats(handle),
        ])
        if (!active) return
        if (userRes.success) setUser(userRes.data)
        else throw new Error('User not found')
        if (submissionsRes.success) setSubmissions(submissionsRes.data.submissions || [])
        if (statsRes.success) setStats(statsRes.data)
      } catch (err) {
        if (!active) return
        setError('Error al cargar los datos del usuario')
        console.error(err)
      } finally {
        if (active) setLoading(false)
      }
    }
    fetchData()
    return () => {
      active = false
    }
  }, [handle])

  if (loading && !user) {
    return (
      <div className="max-w-5xl mx-auto space-y-4">
        <Skeleton className="h-40 w-full rounded-xl" />
        <Skeleton className="h-12 w-full rounded-xl" />
        <Skeleton className="h-80 w-full rounded-xl" />
      </div>
    )
  }

  if (error || !user) {
    return (
      <Card className="max-w-lg mx-auto rounded-xl p-6 text-center">
        <Award className="h-10 w-10 text-muted mx-auto mb-3" />
        <p className="text-body-md text-muted mb-3">{error || 'Usuario no encontrado'}</p>
        <Link href="/">
          <Button variant="secondary" size="sm">
            <ArrowLeft className="mr-1 h-3 w-3" /> Volver
          </Button>
        </Link>
      </Card>
    )
  }

  return (
    <UnifiedProfileView
      accountProfile={user.account_profile || null}
      user={user}
      submissions={submissions}
      stats={stats}
      defaultTab="general"
    />
  )
}
