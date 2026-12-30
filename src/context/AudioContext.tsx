import { createContext, useContext, useRef, useState, type ReactNode } from 'react'
import { playlist } from '../data/playlist'

function useAudioState() {
  const player = useRef<HTMLAudioElement>(null)
  const indexRef = useRef(0)
  const [currentTrackIndex, setCurrentTrackIndex] = useState(0)
  const [isPlaying, setPlaying] = useState(false)
  const [isMuted, setMuted] = useState(false)
  const [isOpen, setOpen] = useState(false)
  const [error, setError] = useState('')

  function playAt(index: number) {
    const audio = player.current
    const next = (index + playlist.length) % playlist.length
    indexRef.current = next
    setCurrentTrackIndex(next)
    const track = playlist[next]
    if (!audio || !track.audioSrc) {
      audio?.pause()
      setError('Add an authorized audio file to play this track here.')
      setOpen(true)
      return
    }
    setError('')
    if (audio.getAttribute('src') !== track.audioSrc) audio.src = track.audioSrc
    audio.muted = false
    setMuted(false)
    void audio.play().catch(() => {
      setError('Playback could not start. Check the audio file and try again.')
      setOpen(true)
    })
  }

  function togglePlay() {
    if (player.current && !player.current.paused) player.current.pause()
    else playAt(indexRef.current)
  }

  function toggleMute() {
    const audio = player.current
    if (!audio || audio.paused) {
      playAt(indexRef.current)
      return
    }
    audio.muted = !audio.muted
    setMuted(audio.muted)
  }

  return {
    player, currentTrackIndex, currentTrack: playlist[currentTrackIndex], isPlaying, isMuted,
    isOpen, setOpen, error, togglePlay, toggleMute,
    next: () => playAt(indexRef.current + 1),
    previous: () => playAt(indexRef.current - 1),
    onPlay: () => setPlaying(true),
    onPause: () => setPlaying(false),
  }
}

const AudioContext = createContext<ReturnType<typeof useAudioState> | null>(null)

export function AudioProvider({ children }: { children: ReactNode }) {
  const audio = useAudioState()
  return (
    <AudioContext.Provider value={audio}>
      <audio ref={audio.player} preload="none" onPlay={audio.onPlay} onPause={audio.onPause} onEnded={audio.next} />
      {children}
    </AudioContext.Provider>
  )
}

export function useAudio() {
  const context = useContext(AudioContext)
  if (!context) throw new Error('useAudio requires AudioProvider')
  return context
}
