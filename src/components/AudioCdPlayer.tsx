import { Pause, Play, SkipBack, SkipForward } from 'lucide-react'
import { useEffect, useRef } from 'react'
import { useAudio } from '../context/AudioContext'

export function MobileCdTile() {
  const audio = useAudio()
  return (
    <button className="home-mobile-tile home-mobile-cd glass-surface" type="button" onClick={() => { audio.togglePlay(); audio.setOpen(true) }} aria-label={audio.isPlaying ? 'Pause music and show player' : 'Play music and show player'}>
      <img className={audio.isPlaying ? 'cd-spin' : ''} src="/assets/cd.png" alt="" />
      <span className="cd-marquee"><span>{audio.currentTrack.title} — {audio.currentTrack.artist}</span></span>
    </button>
  )
}

export default function AudioCdPlayer() {
  const audio = useAudio()
  const container = useRef<HTMLElement>(null)
  const { isOpen, setOpen } = audio
  useEffect(() => {
    if (!isOpen) return
    function dismiss(event: PointerEvent) {
      if (!container.current?.contains(event.target as Node)) setOpen(false)
    }
    function onKeyDown(event: KeyboardEvent) {
      if (event.key === 'Escape') setOpen(false)
    }
    document.addEventListener('pointerdown', dismiss)
    document.addEventListener('keydown', onKeyDown)
    return () => {
      document.removeEventListener('pointerdown', dismiss)
      document.removeEventListener('keydown', onKeyDown)
    }
  }, [isOpen, setOpen])
  return (
    <aside ref={container} className={`audio-cd glass-surface${audio.isOpen ? ' is-open' : ''}`} onMouseEnter={() => audio.setOpen(true)} onMouseLeave={() => audio.setOpen(false)}
      onBlur={(event) => { if (!event.currentTarget.contains(event.relatedTarget)) audio.setOpen(false) }}>
      <button className="audio-cd-disc" type="button" aria-label={audio.isPlaying ? 'Pause music' : 'Play music'}
        aria-expanded={audio.isOpen} onFocus={() => audio.setOpen(true)} onClick={audio.togglePlay}>
        <img className={audio.isPlaying ? 'cd-spin' : ''} src="/assets/cd.png" alt="" />
      </button>
      <div className="audio-cd-details" inert={!audio.isOpen}>
      <div className="audio-cd-panel">
        <strong>{audio.currentTrack.title}</strong>
        <span>{audio.currentTrack.artist}</span>
        <div className="audio-actions">
          <button type="button" aria-label="Previous track" onClick={audio.previous}><SkipBack size={20} /></button>
          <button type="button" aria-label={audio.isPlaying ? 'Pause' : 'Play'} onClick={audio.togglePlay}>{audio.isPlaying ? <Pause size={20} /> : <Play size={20} />}</button>
          <button type="button" aria-label="Next track" onClick={audio.next}><SkipForward size={20} /></button>
        </div>
        {audio.error && <p role="status">{audio.error}</p>}
        {audio.currentTrack.trackViewUrl && (
          <a className="apple-track-link" href={audio.currentTrack.trackViewUrl} target="_blank" rel="noopener noreferrer">
            {audio.currentTrack.artworkUrl && <img src={audio.currentTrack.artworkUrl} alt="" />}
            Open in Apple Music ↗
          </a>
        )}
      </div>
      </div>
    </aside>
  )
}
