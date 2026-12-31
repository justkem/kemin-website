import type { PlaylistSeed, ResolvedTrack } from '../data/playlist'

interface ItunesResultItem {
  trackId?: number
  trackName?: string
  artistName?: string
  artworkUrl100?: string
  trackViewUrl?: string
  previewUrl?: string
  kind?: string
}

const sleep = (ms: number) => new Promise<void>((resolve) => setTimeout(resolve, ms))
const cache = new Map<string, Promise<ResolvedTrack | null>>()
let queue: Promise<unknown> = Promise.resolve()
let lastRequest = 0
let callbackId = 0

// Apple's JSONP response also works on static hosts without a CORS proxy.
function request(url: URL): Promise<ItunesResultItem[]> {
  return new Promise((resolve, reject) => {
    const name = `__itunesCallback${++callbackId}`
    const globals = window as unknown as Record<string, unknown>
    const script = document.createElement('script')
    const cleanup = () => {
      clearTimeout(timeout)
      script.remove()
      delete globals[name]
    }
    const timeout = window.setTimeout(() => {
      cleanup()
      reject(new Error('iTunes request timed out'))
    }, 15000)
    globals[name] = (data: { results?: ItunesResultItem[] }) => {
      cleanup()
      resolve(data.results ?? [])
    }
    script.onerror = () => {
      cleanup()
      reject(new Error('iTunes request failed'))
    }
    url.searchParams.set('callback', name)
    script.src = url.toString()
    document.head.appendChild(script)
  })
}

export function resolveItunesTrack(seed: PlaylistSeed, country = 'US'): Promise<ResolvedTrack | null> {
  const key = JSON.stringify([country, seed])
  const cached = cache.get(key)
  if (cached) return cached
  const result = queue.then(async () => {
    await sleep(Math.max(0, 3100 - (Date.now() - lastRequest)))
    const url = new URL(`https://itunes.apple.com/${seed.itunesTrackId ? 'lookup' : 'search'}`)
    url.search = new URLSearchParams(seed.itunesTrackId
      ? { id: String(seed.itunesTrackId), entity: 'song', country }
      : { term: seed.query, entity: 'song', media: 'music', limit: '5', country }).toString()
    lastRequest = Date.now()
    const items = await request(url)
    const match = items.find((item) => item.kind === 'song' && item.previewUrl)
    if (!match?.previewUrl) return null
    return {
      id: seed.id, title: match.trackName ?? seed.fallbackTitle,
      artist: match.artistName ?? seed.fallbackArtist, artworkUrl: match.artworkUrl100,
      trackViewUrl: match.trackViewUrl, previewUrl: match.previewUrl,
    }
  }).catch(() => null)
  queue = result
  cache.set(key, result)
  return result
}

export async function resolvePlaylistPreviews(
  seeds: PlaylistSeed[], country = 'US',
  onTrack?: (seed: PlaylistSeed, track: ResolvedTrack | null) => void,
): Promise<ResolvedTrack[]> {
  const tracks: ResolvedTrack[] = []
  for (const seed of seeds) {
    const track = await resolveItunesTrack(seed, country)
    if (track) tracks.push(track)
    onTrack?.(seed, track)
  }
  return tracks
}
