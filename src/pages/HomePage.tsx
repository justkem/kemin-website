import type { MouseEvent } from 'react'

type Props = {
  onNavigate: (event: MouseEvent<HTMLAnchorElement>, path: string) => void
}

const fruitLinks = [
  { label: 'About Me', image: '/assets/lemon-nav.png', href: '/about' },
  { label: 'Experience', image: '/assets/grapefruit-nav.png', href: '/experience' },
  {
    label: 'Resume',
    image: '/assets/lime-nav.png',
    href: 'https://drive.google.com/file/d/1Ea3SRMtgO_5ykWLQ0RsfomeAKFF0qSxl/view?usp=sharing',
    external: true,
  },
]

export default function HomePage({ onNavigate }: Props) {
  return (
    <section className="home-page" aria-labelledby="home-name">
      <header className="home-intro">
        <p className="home-greeting">Nice to meet you! I'm</p>
        <h1 className="home-name" id="home-name">Kemin Li</h1>
        <p className="home-tagline">
          a full-stack software{' '}
          <br className="home-desktop-break" />
          engineer.
        </p>
      </header>

      <div className="home-fruit-cluster" aria-label="Explore the website">
        {fruitLinks.map((fruit, index) => (
          <a
            className={`home-fruit-link home-fruit-link-${index + 1}`}
            key={fruit.label}
            href={fruit.href}
            target={'external' in fruit && fruit.external ? '_blank' : undefined}
            rel={'external' in fruit && fruit.external ? 'noopener noreferrer' : undefined}
            onClick={'external' in fruit && fruit.external ? undefined : (event) => onNavigate(event, fruit.href)}
          >
            <img src={fruit.image} alt="" />
            <span>{fruit.label}</span>
          </a>
        ))}
      </div>

      <div className="home-cd-placeholder" aria-label="CD player placeholder">
        <img src="/assets/cd.png" alt="" />
      </div>

      <div className="home-mobile-tiles" aria-label="Explore the website">
        {fruitLinks.map((fruit) => (
          <a
            className="home-mobile-tile glass-surface"
            key={fruit.label}
            href={fruit.href}
            target={'external' in fruit && fruit.external ? '_blank' : undefined}
            rel={'external' in fruit && fruit.external ? 'noopener noreferrer' : undefined}
            onClick={'external' in fruit && fruit.external ? undefined : (event) => onNavigate(event, fruit.href)}
          >
            <img src={fruit.image} alt="" />
            <span>{fruit.label}</span>
          </a>
        ))}
        <div className="home-mobile-tile home-mobile-cd glass-surface" aria-label="CD player placeholder">
          <img src="/assets/cd.png" alt="" />
          <span>example song</span>
        </div>
      </div>
    </section>
  )
}
