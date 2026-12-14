type LogoMarkProps = {
  className?: string
  variant?: 'color' | 'mono'
}

/**
 * Mark Akar: bentuk geometris abstrak — satu pangkal yang membelah
 * menjadi tiga cabang utama (Flow, Hierarchy, Network).
 */
export function LogoMark({ className, variant = 'color' }: LogoMarkProps) {
  const trunkColor = variant === 'mono' ? 'currentColor' : 'var(--color-primary)'
  const branchColor = variant === 'mono' ? 'currentColor' : 'var(--color-primary)'
  const accentColor = variant === 'mono' ? 'currentColor' : 'var(--color-accent)'

  return (
    <svg
      className={className}
      viewBox="0 0 32 32"
      fill="none"
      aria-hidden="true"
      focusable="false"
    >
      <path
        d="M16 30 C15.2 26.5 15.4 23 16.2 19.5"
        stroke={trunkColor}
        strokeWidth="2.4"
        strokeLinecap="round"
      />
      <path
        d="M15.9 20 C13.2 18.2 10.4 15.4 9 9.5"
        stroke={branchColor}
        strokeWidth="2.2"
        strokeLinecap="round"
      />
      <path
        d="M16.4 19.5 C16.4 14.5 16.4 9.5 16.4 4.5"
        stroke={accentColor}
        strokeWidth="2.4"
        strokeLinecap="round"
      />
      <path
        d="M16.6 20 C19 18.2 21.8 15.4 23.4 9.5"
        stroke={branchColor}
        strokeWidth="2.2"
        strokeLinecap="round"
      />
    </svg>
  )
}
