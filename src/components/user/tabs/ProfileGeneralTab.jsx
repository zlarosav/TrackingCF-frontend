'use client'

import { User, GraduationCap, Code2, ExternalLink, Info, Globe, Link2, Github, Linkedin, Instagram } from 'lucide-react'
import { Card } from '@/components/ui/card'
import { VerifiedBadge } from '@/components/VerifiedBadge'
import { JudgePlatformIcon } from '@/components/JudgePlatformIcon'

const PLATFORM_META = {
  CODEFORCES: { label: 'Codeforces', url: (h) => `https://codeforces.com/profile/${h}` },
  ATCODER: { label: 'AtCoder', url: (h) => `https://atcoder.jp/users/${h}` },
  CODECHEF: { label: 'CodeChef', url: (h) => `https://www.codechef.com/users/${h}` },
  LEETCODE: { label: 'LeetCode', url: (h) => `https://leetcode.com/u/${h}` },
  VJUDGE: { label: 'VJudge', url: (h) => `https://vjudge.net/user/${h}` },
  USACO: { label: 'USACO', url: null },
  BLITZCODING: { label: 'Blitzcoding', url: (h) => `https://blitzcoding.com/${h}` },
  KATTIS: { label: 'Kattis', url: (h) => `https://open.kattis.com/users/${h}` },
  SPOJ: { label: 'SPOJ', url: (h) => `https://www.spoj.com/users/${h}` },
  CSES: { label: 'CSES', url: null },
}

function XSocialIcon({ className = 'h-4 w-4' }) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden="true">
      <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
    </svg>
  )
}

function displayHost(rawUrl) {
  try {
    const u = new URL(rawUrl)
    const path = u.pathname === '/' ? '' : u.pathname.replace(/\/$/, '')
    return `${u.hostname.replace(/^www\./, '')}${path}`
  } catch (_) {
    return rawUrl
  }
}

export default function ProfileGeneralTab({ accountProfile, user }) {
  const showPersonal = accountProfile ? accountProfile.show_personal !== false : false
  const showAcademic = accountProfile ? accountProfile.show_academic !== false : false
  const showHandles = accountProfile ? accountProfile.show_handles !== false : true
  const showSocials = accountProfile ? accountProfile.show_socials !== false : false

  const fullName = showPersonal && accountProfile
    ? [accountProfile.first_name, accountProfile.last_name].filter(Boolean).join(' ')
    : ''
  const bio = showPersonal && accountProfile?.bio ? accountProfile.bio : ''
  const hasPersonal = Boolean(fullName || bio)

  const hasAcademic = Boolean(
    showAcademic && accountProfile && (
      accountProfile.university ||
      accountProfile.career ||
      accountProfile.admission_year ||
      accountProfile.graduation_year
    )
  )

  let handles = []
  if (showHandles) {
    if (accountProfile?.handles && accountProfile.handles.length > 0) {
      handles = accountProfile.handles
    } else if (user?.public_handles && user.public_handles.length > 0) {
      handles = user.public_handles
    } else if (user) {
      handles = [
        user.handle && { platform: 'CODEFORCES', handle: user.handle, is_verified: Boolean(user.cf_verified) },
        user.atcoder_handle && { platform: 'ATCODER', handle: user.atcoder_handle, is_verified: false },
        user.codechef_handle && { platform: 'CODECHEF', handle: user.codechef_handle, is_verified: false },
        user.leetcode_handle && { platform: 'LEETCODE', handle: user.leetcode_handle, is_verified: false },
      ].filter(Boolean)
    }
  }

  const sl = showSocials && accountProfile?.social_links ? accountProfile.social_links : null
  const socialItems = []
  if (sl) {
    if (sl.github) socialItems.push({ key: 'github', label: 'GitHub', url: sl.github, icon: <Github className="h-4 w-4 text-on-surface" /> })
    if (sl.linkedin) socialItems.push({ key: 'linkedin', label: 'LinkedIn', url: sl.linkedin, icon: <Linkedin className="h-4 w-4 text-sky-500" /> })
    if (sl.instagram) socialItems.push({ key: 'instagram', label: 'Instagram', url: sl.instagram, icon: <Instagram className="h-4 w-4 text-pink-500" /> })
    if (sl.x) socialItems.push({ key: 'x', label: 'X', url: sl.x, icon: <XSocialIcon className="h-3.5 w-3.5 text-on-surface" /> })
    if (sl.website) socialItems.push({ key: 'website', label: 'Sitio web', url: sl.website, icon: <Globe className="h-4 w-4 text-primary" /> })
    for (const [idx, c] of (sl.custom || []).entries()) {
      if (c?.url) {
        socialItems.push({
          key: `custom_${idx}`,
          label: c.label || 'Enlace',
          url: c.url,
          icon: <Link2 className="h-4 w-4 text-primary" />,
        })
      }
    }
  }

  const hasAny = hasPersonal || hasAcademic || handles.length > 0 || socialItems.length > 0

  if (!hasAny) {
    return (
      <Card className="rounded-xl p-8 border border-hairline/60 text-center">
        <Info className="h-8 w-8 text-muted mx-auto mb-2 opacity-60" />
        <p className="text-body-md text-on-surface font-medium">Sin información pública visible</p>
        <p className="text-body-sm text-muted mt-1">
          Este usuario aún no ha compartido información pública en su perfil.
        </p>
      </Card>
    )
  }

  return (
    <div className="space-y-4">
      {hasPersonal && (
        <Card className="rounded-xl p-5 border border-hairline/60">
          <div className="flex items-center gap-2 mb-3">
            <User className="h-4 w-4 text-primary" />
            <h2 className="text-title-sm text-on-surface">Información personal</h2>
          </div>
          <div className="space-y-2.5">
            {fullName && (
              <div className="rounded-lg bg-surface-elevated/60 p-3">
                <span className="block text-caption text-muted">Nombre completo</span>
                <span className="text-body-md font-medium text-on-surface">{fullName}</span>
              </div>
            )}
            {bio && (
              <div className="rounded-lg bg-surface-elevated/60 p-3">
                <span className="block text-caption text-muted">Bio</span>
                <p className="text-body-md text-body whitespace-pre-wrap mt-0.5">{bio}</p>
              </div>
            )}
          </div>
        </Card>
      )}

      {hasAcademic && (
        <Card className="rounded-xl p-5 border border-hairline/60">
          <div className="flex items-center gap-2 mb-3">
            <GraduationCap className="h-4 w-4 text-primary" />
            <h2 className="text-title-sm text-on-surface">Información académica</h2>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-body-sm">
            {accountProfile.university && (
              <div className="rounded-lg bg-surface-elevated/60 p-3">
                <span className="block text-caption text-muted">Universidad</span>
                <span className="font-medium text-on-surface">{accountProfile.university}</span>
              </div>
            )}
            {accountProfile.career && (
              <div className="rounded-lg bg-surface-elevated/60 p-3">
                <span className="block text-caption text-muted">Carrera profesional</span>
                <span className="font-medium text-on-surface">{accountProfile.career}</span>
              </div>
            )}
            {accountProfile.admission_year && (
              <div className="rounded-lg bg-surface-elevated/60 p-3">
                <span className="block text-caption text-muted">Año de ingreso</span>
                <span className="font-medium text-on-surface">{accountProfile.admission_year}</span>
              </div>
            )}
            {accountProfile.graduation_year && (
              <div className="rounded-lg bg-surface-elevated/60 p-3">
                <span className="block text-caption text-muted">Año de egreso</span>
                <span className="font-medium text-on-surface">{accountProfile.graduation_year}</span>
              </div>
            )}
          </div>
        </Card>
      )}

      {socialItems.length > 0 && (
        <Card className="rounded-xl p-5 border border-hairline/60">
          <div className="flex items-center gap-2 mb-3">
            <Link2 className="h-4 w-4 text-primary" />
            <h2 className="text-title-sm text-on-surface">Redes y enlaces</h2>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            {socialItems.map((item) => (
              <a
                key={item.key}
                href={item.url}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center justify-between rounded-lg bg-surface-elevated/60 hover:bg-surface-elevated border border-hairline/40 px-3.5 py-2.5 transition-colors"
              >
                <div className="flex items-center gap-2.5 min-w-0">
                  <span className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-md bg-surface-card border border-hairline/40">
                    {item.icon}
                  </span>
                  <div className="min-w-0">
                    <span className="block text-[11px] uppercase tracking-wider text-muted">{item.label}</span>
                    <span className="block text-body-sm font-medium text-on-surface truncate">
                      {displayHost(item.url)}
                    </span>
                  </div>
                </div>
                <ExternalLink className="h-3.5 w-3.5 text-muted shrink-0" />
              </a>
            ))}
          </div>
        </Card>
      )}

      {handles.length > 0 && (
        <Card className="rounded-xl p-5 border border-hairline/60">
          <div className="flex items-center gap-2 mb-3">
            <Code2 className="h-4 w-4 text-primary" />
            <h2 className="text-title-sm text-on-surface">Handles de competidor</h2>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            {handles.map((h) => {
              const meta = PLATFORM_META[h.platform] || { label: h.platform, url: null }
              const href = meta.url ? meta.url(h.handle) : null
              const card = (
                <div className="flex items-center justify-between rounded-lg bg-surface-elevated/60 hover:bg-surface-elevated border border-hairline/40 px-3.5 py-2.5 transition-colors">
                  <div className="flex items-center gap-2.5 min-w-0">
                    <JudgePlatformIcon platform={h.platform} label={meta.label} size="md" />
                    <div className="min-w-0">
                      <span className="block text-[11px] uppercase tracking-wider text-muted">{meta.label}</span>
                      <span className="inline-flex items-center gap-1.5 text-body-md font-semibold text-on-surface truncate">
                        {h.handle}
                        <VerifiedBadge verified={Boolean(h.is_verified)} size="sm" />
                      </span>
                    </div>
                  </div>
                  {href && <ExternalLink className="h-3.5 w-3.5 text-muted shrink-0" />}
                </div>
              )
              return href ? (
                <a key={h.platform} href={href} target="_blank" rel="noopener noreferrer">
                  {card}
                </a>
              ) : (
                <div key={h.platform}>{card}</div>
              )
            })}
          </div>
        </Card>
      )}
    </div>
  )
}
