export type Track = {
  videoId: string
  title: string
  artist: string
  audioSrc?: string
}

const videoIds = [
  'JC7826DhCjY', '_tJM74eZy04', 'hX9S94XsySk', 'T--6HBX2K4g',
  'BLavT7w4R9I', 'EE8655GDT9k', 't0fn0Q0DB0E', '9YvkFX3AML4',
  'DloZ1xZHCmo', 'pwDz3kZXV0I', 'Bt_va48LunY', 'ckp53B-DnPk',
  'dA-9qtVpySU', 'qV91x2YT9zI', 'QhMZe5HGBhc', '0q3K6FPzY18',
  'KxMO39Fjpgc', 'YXwYJyrKK5A', 'Wxu02vp_Vm0',
]

// Add authorized files in src/assets/audio named after their video IDs.
const audioFiles = import.meta.glob<string>('/src/assets/audio/*.{mp3,m4a,ogg,wav}', {
  eager: true,
  query: '?url',
  import: 'default',
})

export const playlist: Track[] = videoIds.map((videoId, index) => ({
  videoId,
  title: `Track ${index + 1}`,
  artist: 'Unknown artist',
  audioSrc: Object.entries(audioFiles).find(([path]) => path.split('/').pop()?.split('.')[0] === videoId)?.[1],
}))
