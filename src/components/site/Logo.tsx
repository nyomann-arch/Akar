type LogoMarkProps = {
  className?: string
  variant?: 'color' | 'mono'
}

/**
 * Mark Akar: pangkal tunggal yang bercabang ke dua arah —
 * satu cabang moss untuk struktur, satu cabang crimson untuk output.
 */
export function LogoMark({ className, variant = 'color' }: LogoMarkProps) {
  const mossColor = variant === 'mono' ? 'currentColor' : 'var(--color-accent)'
  const crimsonColor = variant === 'mono' ? 'currentColor' : 'var(--color-primary)'

  return (
    <svg
      className={className}
      viewBox="0 0 32 32"
      fill="none"
      aria-hidden="true"
      focusable="false"
    >
      <path
        d="M16 26.5V14.5"
        stroke={mossColor}
        strokeWidth="2.2"
        strokeLinecap="round"
      />
      <path
        d="M16 14.5C16 10.9 13.1 8.7 9.3 6.7"
        stroke={mossColor}
        strokeWidth="2"
        strokeLinecap="round"
      />
      <path
        d="M16 14.5C16 10.9 18.9 8.7 22.7 6.7"
        stroke={crimsonColor}
        strokeWidth="2"
        strokeLinecap="round"
      />
      <circle cx="16" cy="6" r="2" fill={mossColor} />
      <circle cx="8.7" cy="6.4" r="2" fill={mossColor} />
      <circle cx="23.3" cy="6.4" r="2" fill={crimsonColor} />
    </svg>
  )
}
