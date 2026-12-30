import { Pause, Play, SkipBack, SkipForward, X } from 'lucide-react'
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
  return (
    <aside className="audio-cd" onMouseEnter={() => audio.setOpen(true)} onMouseLeave={() => audio.setOpen(false)}
      onBlur={(event) => { if (!event.currentTarget.contains(event.relatedTarget)) audio.setOpen(false) }}>
      <button className="audio-cd-disc" type="button" aria-label={audio.isPlaying ? 'Pause music' : 'Play music'}
        aria-expanded={audio.isOpen} onFocus={() => audio.setOpen(true)} onClick={audio.togglePlay}>
        <img className={audio.isPlaying ? 'cd-spin' : ''} src="/assets/cd.png" alt="" />
      </button>
      {audio.isOpen && <div className="audio-cd-panel glass-surface">
        <button className="audio-close" type="button" aria-label="Close player" onClick={() => audio.setOpen(false)}><X size={18} /></button>
        <small>now playing...</small>
        <strong>{audio.currentTrack.title}</strong>
        <span>{audio.currentTrack.artist}</span>
        <div className="audio-actions">
          <button type="button" aria-label="Previous track" onClick={audio.previous}><SkipBack size={20} /></button>
          <button type="button" aria-label={audio.isPlaying ? 'Pause' : 'Play'} onClick={audio.togglePlay}>{audio.isPlaying ? <Pause size={20} /> : <Play size={20} />}</button>
          <button type="button" aria-label="Next track" onClick={audio.next}><SkipForward size={20} /></button>
        </div>
        {audio.error && <p role="status">{audio.error}</p>}
        <a href={`https://www.youtube.com/watch?v=${audio.currentTrack.videoId}`} target="_blank" rel="noopener noreferrer">Open track on YouTube ↗</a>
      </div>}
    </aside>
  )
}
