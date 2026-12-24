import { Moon, Sun, Volume2, VolumeX } from 'lucide-react'
import type { Theme } from '../context/ThemeContext'

type Props = {
  theme: Theme
  onToggleTheme: () => void
  showSound: boolean
  soundEnabled: boolean
  onToggleSound: () => void
}

export default function TopControls({
  theme,
  onToggleTheme,
  showSound,
  soundEnabled,
  onToggleSound,
}: Props) {
  return (
    <div className={`top-controls${showSound ? ' has-sound' : ''}`} aria-label="Display controls">
      <button
        className="top-control theme-control"
        type="button"
        onClick={onToggleTheme}
        aria-label={`Switch to ${theme === 'light' ? 'dark' : 'light'} mode`}
        title={`Switch to ${theme === 'light' ? 'dark' : 'light'} mode`}
      >
        {theme === 'light' ? <Sun size={25} strokeWidth={1.8} /> : <Moon size={24} strokeWidth={1.8} />}
      </button>
      {showSound && (
        <button
          className="top-control sound-control"
          type="button"
          onClick={onToggleSound}
          aria-label={`Sound ${soundEnabled ? 'on' : 'off'}`}
          aria-pressed={soundEnabled}
          title={`Sound ${soundEnabled ? 'on' : 'off'}`}
        >
          {soundEnabled ? <Volume2 size={25} strokeWidth={1.8} /> : <VolumeX size={25} strokeWidth={1.8} />}
        </button>
      )}
    </div>
  )
}
