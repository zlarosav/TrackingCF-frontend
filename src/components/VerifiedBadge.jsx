'use client'

export function VerifiedBadge({ verified = false, size = 'md', className = '' }) {
  if (!verified) return null

  const dims =
    size === 'xs'
      ? 'h-3 w-3'
      : size === 'sm'
      ? 'h-3.5 w-3.5'
      : size === 'lg'
      ? 'h-5 w-5'
      : 'h-4 w-4'

  return (
    <span
      title="Handle verificado"
      aria-label="Handle verificado"
      className={`inline-flex shrink-0 items-center justify-center align-middle ${className}`}
    >
      <svg
        viewBox="0 0 24 24"
        fill="none"
        className={dims}
        aria-hidden="true"
      >
        <defs>
          <linearGradient id="tcfVerifiedSeal" x1="2" y1="2" x2="22" y2="22" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#38BDF8" />
            <stop offset="55%" stopColor="#0EA5E9" />
            <stop offset="100%" stopColor="#0284C7" />
          </linearGradient>
        </defs>
        <path
          d="M12 1.75L14.66 3.55L17.88 3.63L18.96 6.66L21.52 8.61L20.6 11.7L21.52 14.79L18.96 16.74L17.88 19.77L14.66 19.85L12 21.65L9.34 19.85L6.12 19.77L5.04 16.74L2.48 14.79L3.4 11.7L2.48 8.61L5.04 6.66L6.12 3.63L9.34 3.55L12 1.75Z"
          fill="url(#tcfVerifiedSeal)"
        />
        <path
          d="M8.5 12.1L10.85 14.45L15.75 9.35"
          stroke="#FFFFFF"
          strokeWidth="2.2"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
    </span>
  )
}

export default VerifiedBadge
