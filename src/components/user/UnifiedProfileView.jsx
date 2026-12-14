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

const PLATFORM_DISPLAY = {
  CODEFORCES: { label: 'Codeforces', icon: '/codeforces.svg', url: (h) => `https://codeforces.com/profile/${h}` },
  ATCODER: { label: 'AtCoder', icon: '/atcoder.svg', url: (h) => `https://atcoder.jp/users/${h}` },
  CODECHEF: { label: 'CodeChef', icon: '/codechef.svg', url: (h) => `https://www.codechef.com/users/${h}` },
  LEETCODE: { label: 'LeetCode', icon: '/leetcode.svg', url: (h) => `https://leetcode.com/u/${h}` },
  VJUDGE: { label: 'VJudge', url: (h) => `https://vjudge.net/user/${h}` },
  USACO: { label: 'USACO', url: null },
  BLITZCODING: { label: 'Blitzcoding', url: (h) => `https://blitzcoding.com/${h}` },
  KATTIS: { label: 'Kattis', url: (h) => `https://open.kattis.com/users/${h}` },
  SPOJ: { label: 'SPOJ', url: (h) => `https://www.spoj.com/users/${h}` },
  CSES: { label: 'CSES', url: null },
}

export default function UnifiedProfileView({
  accountProfile = null,
  user = null,
  submissions = [],
  stats = null,
  defaultTab = 'general',
}) {
  const hasTracking = Boolean(user && user.handle)
  const cfHandle = user?.handle || accountProfile?.tracked_handle || null
  const cfAccountHandle = (accountProfile?.handles || []).find((h) => h.platform === 'CODEFORCES')
  const effectiveCFHandle = cfHandle || cfAccountHandle?.handle || null
  const cfVerified = Boolean(user?.cf_verified || cfAccountHandle?.is_verified)

  const displayTitle = accountProfile?.username
    ? (user?.handle || `@${accountProfile.username}`)
    : (user?.handle || 'Usuario')

  const showHandles = accountProfile ? accountProfile.show_handles !== false : true

  const headerHandles = showHandles
    ? (accountProfile?.handles && accountProfile.handles.length > 0
        ? accountProfile.handles
            .filter((h) => !(effectiveCFHandle && h.platform === 'CODEFORCES'))
            .map((h) => {
              const meta = PLATFORM_DISPLAY[h.platform] || { label: h.platform, url: null }
              return {
                key: h.platform,
                label: meta.label,
                handle: h.handle,
                icon: meta.icon,
                url: meta.url ? meta.url(h.handle) : null,
                verified: Boolean(h.is_verified),
              }
            })
        : user?.public_handles && user.public_handles.length > 0
        ? user.public_handles
            .filter((h) => h.platform !== 'CODEFORCES')
            .map((h) => {
              const meta = PLATFORM_DISPLAY[h.platform] || { label: h.platform, url: null }
              return {
                key: h.platform,
                label: meta.label,
                handle: h.handle,
                icon: meta.icon,
                url: meta.url ? meta.url(h.handle) : null,
                verified: Boolean(h.is_verified),
              }
            })
        : [
            user?.atcoder_handle && { key: 'ATCODER', label: 'AtCoder', handle: user.atcoder_handle, icon: '/atcoder.svg', url: `https://atcoder.jp/users/${user.atcoder_handle}`, verified: false },
            user?.codechef_handle && { key: 'CODECHEF', label: 'CodeChef', handle: user.codechef_handle, icon: '/codechef.svg', url: `https://www.codechef.com/users/${user.codechef_handle}`, verified: false },
            user?.leetcode_handle && { key: 'LEETCODE', label: 'LeetCode', handle: user.leetcode_handle, icon: '/leetcode.svg', url: `https://leetcode.com/u/${user.leetcode_handle}`, verified: false },
          ].filter(Boolean))
    : []

  return (
    <div className="animate-fade-in space-y-5 max-w-5xl mx-auto">
      {/* Unified profile header */}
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
              {user?.avatar_url ? (
                <div className="h-16 w-16 overflow-hidden rounded-full ring-2 ring-surface-elevated">
                  <Image
                    src={user.avatar_url}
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
                {accountProfile?.username && user?.handle && (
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

              {headerHandles.length > 0 && (
                <div className="flex flex-wrap gap-1.5 mt-2">
                  {headerHandles.map(({ key, label, handle: h, icon, url, verified }) => {
                    const pill = (
                      <span className="inline-flex items-center gap-1 rounded-sm bg-surface-elevated px-2 py-0.5 text-[11px] text-muted hover:text-on-surface transition-colors">
                        {icon ? (
                          <img src={icon} alt={label} className="h-3 w-3 object-contain" />
                        ) : (
                          <span className="font-medium text-on-surface/70">{label}:</span>
                        )}
                        <span>{h}</span>
                        <VerifiedBadge verified={verified} size="xs" />
                      </span>
                    )
                    return url ? (
                      <a key={key} href={url} target="_blank" rel="noopener noreferrer">
                        {pill}
                      </a>
                    ) : (
                      <span key={key}>{pill}</span>
                    )
                  })}
                </div>
              )}
            </div>
          </div>
        </div>
      </Card>

      {/* Stats row (only when tracking is active) */}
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
