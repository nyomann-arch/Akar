import { ShieldCheck } from 'lucide-react'
import { LogoMark } from './Logo'

export function Navbar() {
  return (
    <header className="site-navbar">
      <div className="site-navbar__brand">
        <LogoMark className="site-navbar__mark" />
        <span className="site-navbar__wordmark">Akar</span>
      </div>
      <div className="site-navbar__meta">
        <ShieldCheck aria-hidden="true" />
        <span>Diproses langsung di browser</span>
      </div>
    </header>
  )
}
