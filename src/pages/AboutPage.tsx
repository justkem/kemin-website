import { ArrowUpRight } from 'lucide-react'
import FruitCanvasGrid from '../components/FruitCanvasGrid'
import { profile } from '../data/profile'

export default function AboutPage() {
  return (
    <section className="about-page" aria-labelledby="about-title">
      <div className="about-copy">
        <header className="about-page-header">
          <img className="about-fruit-icon" src="/assets/lemon-nav.png" alt="" />
          <h1 id="about-title">About Me</h1>
        </header>
        <div className="about-bio">
          {profile.aboutParagraphs.map((paragraph) => <p key={paragraph}>{paragraph}</p>)}
        </div>
        {(profile.email || profile.linkedinUrl || profile.githubUrl) && (
          <nav className="about-links" aria-label="Contact and profile links">
            {profile.email && (
              <a href={`mailto:${profile.email}`}>
                Email <ArrowUpRight size={15} aria-hidden="true" />
              </a>
            )}
            {profile.linkedinUrl && (
              <a href={profile.linkedinUrl} target="_blank" rel="noopener noreferrer">
                LinkedIn <ArrowUpRight size={15} aria-hidden="true" />
              </a>
            )}
            {profile.githubUrl && (
              <a href={profile.githubUrl} target="_blank" rel="noopener noreferrer">
                GitHub <ArrowUpRight size={15} aria-hidden="true" />
              </a>
            )}
          </nav>
        )}
      </div>
      <FruitCanvasGrid />
    </section>
  )
}
