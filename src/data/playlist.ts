export interface PlaylistSeed {
  id: string
  query: string
  fallbackTitle: string
  fallbackArtist: string
  itunesTrackId?: number
}

export interface ResolvedTrack {
  id: string
  title: string
  artist: string
  artworkUrl?: string
  trackViewUrl?: string
  previewUrl: string
}

const entries = [
  ['Moonlight Ariana Grande', 'Moonlight', 'Ariana Grande'],
  ['Honeymoon Avenue Ariana Grande', 'Honeymoon Avenue', 'Ariana Grande'],
  ['Hong Kong The Weeknd', 'Hong Kong', 'The Weeknd'],
  ['Hype Boy NewJeans', 'Hype Boy', 'NewJeans'],
  ['Red Flavor Red Velvet', 'Red Flavor', 'Red Velvet'],
  ['Love Me Back fromis_9', 'Love Me Back', 'fromis_9'],
  ['C U Girl Steve Lacy', 'C U Girl', 'Steve Lacy'],
  ['Attracted to You PinkPantheress', 'Attracted to You', 'PinkPantheress'],
  ['Disillusioned Daniel Caesar', 'Disillusioned', 'Daniel Caesar'],
  ['危险派对 Yitai Wang', '危险派对', 'Yitai Wang'],
  ['曖 Shi Shi OZI', '曖', 'Shi Shi & ØZI'],
  ['Playdate EXO-CBX', 'Playdate', 'EXO-CBX'],
  ['Love Between Kali Uchis', 'Love Between…', 'Kali Uchis'],
  ['All I Did Was Dream Of You beabadoobee', 'All I Did Was Dream Of You', 'beabadoobee'],
  ['Syndrome CIKI', 'Syndrome', 'CIKI'],
  ['Girl so confusing Charli xcx Lorde', 'Girl, so confusing', 'Charli xcx & Lorde'],
  ['Restless MELODYDAY', 'Restless', 'MELODYDAY'],
  ['What You Know Two Door Cinema Club', 'What You Know', 'Two Door Cinema Club'],
  ['Something Good Can Work Two Door Cinema Club', 'Something Good Can Work', 'Two Door Cinema Club'],
]

export const PLAYLIST_SEEDS: PlaylistSeed[] = entries.map(([query, fallbackTitle, fallbackArtist], index) => ({
  id: `track-${String(index + 1).padStart(2, '0')}`,
  query, fallbackTitle, fallbackArtist,
}))
