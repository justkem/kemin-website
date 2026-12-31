import { createContext, useContext, useEffect, useRef, useState, type ReactNode } from 'react'
import { PLAYLIST_SEEDS, type ResolvedTrack } from '../data/playlist'
import { resolveItunesTrack, resolvePlaylistPreviews } from '../services/itunes'

type DisplayTrack = Omit<ResolvedTrack, 'previewUrl'> & { previewUrl?: string }

function useAudioState() {
  const player = useRef<HTMLAudioElement>(null)
  const indexRef = useRef(0)
  const failed = useRef(new Set<number>())
  const requestRef = useRef(0)
  const [tracks, setTracks] = useState<Record<string, ResolvedTrack>>({})
  const [currentTrackIndex, setCurrentTrackIndex] = useState(0)
  const [isPlaying, setPlaying] = useState(false)
  const [isMuted, setMuted] = useState(false)
  const [isOpen, setOpen] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => {
    let cancelled = false
    void resolvePlaylistPreviews(PLAYLIST_SEEDS, 'US', (_, track) => {
      if (!cancelled && track) setTracks((current) => ({ ...current, [track.id]: track }))
    })
    return () => { cancelled = true }
  }, [])

  const seed = PLAYLIST_SEEDS[currentTrackIndex]
  const currentTrack: DisplayTrack = tracks[seed.id] ?? {
    id: seed.id, title: seed.fallbackTitle, artist: seed.fallbackArtist,
  }

  async function playAt(index: number) {
    const next = (index + PLAYLIST_SEEDS.length) % PLAYLIST_SEEDS.length
    const request = ++requestRef.current
    indexRef.current = next
    setCurrentTrackIndex(next)
    setError('')
    const selected = PLAYLIST_SEEDS[next]
    const audio = player.current
    if (!audio) return
    let track = tracks[selected.id]
    if (!track) {
      audio.pause()
      setError('Loading preview…')
      setOpen(true)
      const resolved = await resolveItunesTrack(selected)
      if (request !== requestRef.current) return
      if (resolved) {
        setTracks((current) => ({ ...current, [resolved.id]: resolved }))
        track = resolved
        setError('')
      } else {
        skipBroken(next)
        return
      }
    }
    if (audio.getAttribute('src') !== track.previewUrl) audio.src = track.previewUrl
    audio.muted = false
    setMuted(false)
    try {
      await audio.play()
    } catch (cause) {
      if (request !== requestRef.current) return
      if (cause instanceof DOMException && cause.name === 'NotAllowedError') {
        setError('Tap play to start the preview.')
        setOpen(true)
      } else if (!(cause instanceof DOMException && cause.name === 'AbortError')) {
        skipBroken(next)
      }
    }
  }

  function skipBroken(index: number) {
    failed.current.add(index)
    for (let offset = 1; offset < PLAYLIST_SEEDS.length; offset++) {
      const next = (index + offset) % PLAYLIST_SEEDS.length
      if (!failed.current.has(next)) {
        void playAt(next)
        return
      }
    }
    setError('No playable previews are available.')
    setOpen(true)
  }

  function togglePlay() {
    const audio = player.current
    if (audio && !audio.paused) {
      ++requestRef.current
      audio.pause()
    } else void playAt(indexRef.current)
  }

  function toggleMute() {
    const audio = player.current
    if (!audio) return
    if (audio.paused) {
      audio.muted = false
      setMuted(false)
      void playAt(indexRef.current)
      return
    }
    audio.muted = !audio.muted
    setMuted(audio.muted)
    if (!audio.muted && audio.paused) void playAt(indexRef.current)
  }

  function changeTrack(delta: number) {
    void playAt(indexRef.current + delta)
  }

  return {
    player, currentTrackIndex, currentTrack, isPlaying, isMuted, isOpen, setOpen, error,
    togglePlay, toggleMute, next: () => changeTrack(1), previous: () => changeTrack(-1),
    onPlay: () => { setPlaying(true); setError('') },
    onPause: () => setPlaying(false),
    onEnded: () => changeTrack(1),
    onError: () => skipBroken(indexRef.current),
  }
}

const AudioContext = createContext<ReturnType<typeof useAudioState> | null>(null)

export function AudioProvider({ children }: { children: ReactNode }) {
  const audio = useAudioState()
  return (
    <AudioContext.Provider value={audio}>
      <audio ref={audio.player} preload="metadata" onPlay={audio.onPlay} onPause={audio.onPause}
        onEnded={audio.onEnded} onError={audio.onError} />
      {children}
    </AudioContext.Provider>
  )
}

export function useAudio() {
  const context = useContext(AudioContext)
  if (!context) throw new Error('useAudio requires AudioProvider')
  return context
}
