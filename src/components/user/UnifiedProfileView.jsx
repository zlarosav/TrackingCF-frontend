'use client'

import Link from 'next/link'
import Image from 'next/image'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Card } from '@/components/ui/card'
import { ArrowLeft, User, Medal, Calendar, Flame } from 'lucide-react'
import StreakBadge from '@/components/StreakBadge'
import { VerifiedBadge } from '@/components/VerifiedBadge'
import { getRatingColorClass } from '@/lib/utils'
import UserTabs from '@/components/user/UserTabs'

export default function UnifiedProfileView({
  accountProfile = null,
  user = null,
  submissions = [],
  stats = null,
  defaultTab = 'general',
}) {
  const hasTracking = Boolean(user && user.handle)
  const hasAccount = Boolean(accountProfile && accountProfile.has_account !== false && accountProfile.username)
  const cfHandle = user?.handle || accountProfile?.tracked_handle || null
  const cfAccountHandle = (accountProfile?.handles || []).find((h) => h.platform === 'CODEFORCES')
  const effectiveCFHandle = cfHandle || cfAccountHandle?.handle || null
  const cfVerified = Boolean(user?.cf_verified || cfAccountHandle?.is_verified)
  const avatarUrl = user?.avatar_url || accountProfile?.avatar_url || null

  const displayTitle = user?.handle
    ? user.handle
    : accountProfile?.username
    ? `@${accountProfile.username}`
    : 'Usuario'

  return (
    <div className="animate-fade-in space-y-5 max-w-5xl mx-auto">
      {/* Unified profile header (clean: avatar, streak, rating, rank, CF button — judges live in General tab) */}
      <Card className="rounded-xl overflow-hidden">
        <div className="bg-gradient-to-r from-primary/10 to-transparent h-1" />
        <div className="p-5">
          <div className="flex items-start gap-4">
            <Link href="/">
              <Button variant="secondary" size="icon" className="h-8 w-8 shrink-0 mt-1">
                <ArrowLeft className="h-3.5 w-3.5" />
              </Button>
            </Link>

            <div className="relative shrink-0">
              {avatarUrl ? (
                <div className="h-16 w-16 overflow-hidden rounded-full ring-2 ring-surface-elevated">
                  <Image
                    src={avatarUrl}
                    alt={displayTitle}
                    width={64}
                    height={64}
                    className="h-full w-full object-cover"
                    unoptimized
                  />
                </div>
              ) : accountProfile?.username ? (
                <div className="flex h-16 w-16 items-center justify-center rounded-full bg-primary/10 text-primary text-title-lg font-bold ring-2 ring-surface-elevated">
                  {accountProfile.username.charAt(0).toUpperCase()}
                </div>
              ) : (
                <div className="flex h-16 w-16 items-center justify-center rounded-full bg-surface-elevated ring-2 ring-surface-elevated">
                  <User className="h-8 w-8 text-muted" />
                </div>
              )}
              {hasTracking && (
                <div className="absolute -bottom-1 -right-1">
                  <StreakBadge streak={user?.current_streak} isActive={user?.streak_active} />
                </div>
              )}
            </div>

            <div className="min-w-0 flex-1">
              <div className="flex flex-wrap items-center gap-2">
                <h1
                  className={`text-title-lg text-on-surface ${
                    hasTracking ? getRatingColorClass(user?.rating)?.replace('font-', '') || '' : ''
                  }`}
                >
                  {displayTitle}
                </h1>
                {effectiveCFHandle && <VerifiedBadge verified={cfVerified} size="md" />}
                {hasAccount && user?.handle && (
                  <span className="text-body-sm text-muted">@{accountProfile.username}</span>
                )}
                {user?.rating && (
                  <Badge variant="secondary" className="font-medium text-caption">
                    {user.rank}
                  </Badge>
                )}
                {effectiveCFHandle && (
                  <a
                    href={`https://codeforces.com/profile/${effectiveCFHandle}`}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    <Button variant="default" size="sm" className="h-8 gap-1.5 px-3 text-body-sm">
                      <Image src="/codeforces.svg" alt="" width={14} height={14} className="h-3.5 w-3.5" />
                      Codeforces
                    </Button>
                  </a>
                )}
              </div>

              <div className="flex flex-wrap items-center gap-3 text-body-sm text-muted mt-1.5">
                {user?.rating && (
                  <>
                    <span className="inline-flex items-center gap-1">
                      <Medal className="h-3.5 w-3.5 text-primary" />
                      <span className="font-semibold text-primary">{user.rating}</span>
                    </span>
                    <span className="text-surface-elevated">|</span>
                  </>
                )}
                {hasTracking ? (
                  <span className="inline-flex items-center gap-1">
                    <Calendar className="h-3.5 w-3.5" />
                    {user?.last_submission_time
                      ? new Date(user.last_submission_time).toLocaleDateString()
                      : 'Sin actividad'}
                  </span>
                ) : accountProfile?.created_at ? (
                  <span className="inline-flex items-center gap-1">
                    <Calendar className="h-3.5 w-3.5" />
                    Miembro desde {new Date(accountProfile.created_at).toLocaleDateString()}
                  </span>
                ) : null}
                {hasTracking && user?.current_streak > 0 && (
                  <>
                    <span className="text-surface-elevated">|</span>
                    <span className="inline-flex items-center gap-1">
                      <Flame className="h-3.5 w-3.5 text-orange-500" />
                      <span className="text-orange-500">{user.current_streak}d racha</span>
                    </span>
                  </>
                )}
              </div>
            </div>
          </div>
        </div>
      </Card>

      {/* Stats row (when tracking is active) */}
      {hasTracking && stats?.generalStats && (
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          {[
            { label: 'Score', value: stats.generalStats.total_score || 0, isYellow: true },
            { label: 'Envíos', value: stats.generalStats.total_submissions || 0, isGreen: true },
            { label: 'Rating max', value: user?.rating || '—', isYellow: true },
            { label: '1200+', value: stats.generalStats.count_1200_plus || 0, isGreen: true },
          ].map(({ label, value, isYellow, isGreen }) => (
            <Card key={label} className="flex flex-col p-3 rounded-xl">
              <span className="text-caption text-muted">{label}</span>
              <span
                className={`text-title-lg mt-0.5 ${
                  isYellow ? 'text-primary' : isGreen ? 'text-trading-up' : 'text-on-surface'
                }`}
              >
                {value}
              </span>
            </Card>
          ))}
        </div>
      )}

      <UserTabs
        user={user}
        accountProfile={accountProfile}
        submissions={submissions}
        stats={stats}
        handle={cfHandle}
        hasTracking={hasTracking}
        defaultTab={defaultTab}
      />
    </div>
  )
}
