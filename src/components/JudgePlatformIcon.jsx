'use client'

import { Terminal } from 'lucide-react'

const PLATFORM_ICON_SRC = {
  CODEFORCES: '/codeforces.svg',
  ATCODER: '/atcoder.svg',
  CODECHEF: '/codechef.svg',
  LEETCODE: '/leetcode.svg',
  BLITZCODING: '/blitzcoding.svg',
  USACO: '/usaco.png',
  SPOJ: '/spoj.svg',
  KATTIS: '/kattis.png',
}

export function JudgePlatformIcon({ platform, label, size = 'md', className = '' }) {
  const key = String(platform || '').toUpperCase()
  const src = PLATFORM_ICON_SRC[key]

  const boxDims =
    size === 'sm' ? 'h-5 w-5' : size === 'lg' ? 'h-8 w-8' : 'h-6 w-6'
  const imgDims =
    size === 'sm' ? 'h-4 w-4' : size === 'lg' ? 'h-6 w-6' : 'h-5 w-5'
  const fallbackDims =
    size === 'sm' ? 'h-3.5 w-3.5' : size === 'lg' ? 'h-5 w-5' : 'h-4 w-4'

  if (src) {
    return (
      <span
        className={`inline-flex shrink-0 items-center justify-center rounded-md bg-surface-elevated/80 p-0.5 ${boxDims} ${className}`}
      >
        <img
          src={src}
          alt={label || key}
          className={`${imgDims} object-contain`}
        />
      </span>
    )
  }

  // Generic judge icon for platforms without an official icon (e.g., VJudge, CSES)
  return (
    <span
      className={`inline-flex shrink-0 items-center justify-center rounded-md bg-primary/10 text-primary ${boxDims} ${className}`}
      title={label || key}
    >
      <Terminal className={fallbackDims} />
    </span>
  )
}

export default JudgePlatformIcon
