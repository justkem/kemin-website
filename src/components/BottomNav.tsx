import type { MouseEvent } from 'react'
import { House, Moon, Sun } from 'lucide-react'
import type { Theme } from '../context/ThemeContext'

type Page = 'home' | 'about' | 'experience'

type Props = {
  activePage: Page
  onNavigate: (event: MouseEvent<HTMLAnchorElement>, path: string) => void
  theme: Theme
  onToggleTheme: () => void
}

const resumeUrl = 'https://drive.google.com/file/d/1Ea3SRMtgO_5ykWLQ0RsfomeAKFF0qSxl/view?usp=sharing'

const destinations = [
  { label: 'Home', path: '/', page: 'home', icon: 'home' },
  { label: 'About Me', path: '/about', page: 'about', icon: '/assets/lemon-nav.png' },
  { label: 'Experience', path: '/experience', page: 'experience', icon: '/assets/grapefruit-nav.png' },
] as const

export default function BottomNav({ activePage, onNavigate, theme, onToggleTheme }: Props) {
  return (
    <div className="dock-wrap">
      <button
        className="theme-toggle glass-surface"
        type="button"
        onClick={onToggleTheme}
        aria-label={`Switch to ${theme === 'light' ? 'dark' : 'light'} mode`}
        title={`Switch to ${theme === 'light' ? 'dark' : 'light'} mode`}
      >
        {theme === 'light' ? <Moon size={18} strokeWidth={1.8} /> : <Sun size={18} strokeWidth={1.8} />}
      </button>
      <nav className="bottom-nav glass-surface" aria-label="Main navigation">
        {destinations.map((destination, index) => (
          <span className="nav-item-wrap" key={destination.page}>
            {index === 1 && <span className="dock-divider" aria-hidden="true" />}
            <a
              className={`nav-item${activePage === destination.page ? ' is-active' : ''}`}
              href={destination.path}
              aria-label={destination.label}
              aria-current={activePage === destination.page ? 'page' : undefined}
              onClick={(event) => onNavigate(event, destination.path)}
            >
              {destination.icon === 'home' ? (
                <House size={23} strokeWidth={1.65} aria-hidden="true" />
              ) : (
                <img src={destination.icon} alt="" />
              )}
              <span className="nav-label">{destination.label}</span>
            </a>
          </span>
        ))}
        <span className="nav-item-wrap">
          <a
            className="nav-item"
            href={resumeUrl}
            target="_blank"
            rel="noopener noreferrer"
            aria-label="Resume (opens in a new tab)"
            title="Resume"
          >
            <img src="/assets/lime-nav.png" alt="" />
            <span className="nav-label">Resume</span>
          </a>
        </span>
      </nav>
    </div>
  )
}
