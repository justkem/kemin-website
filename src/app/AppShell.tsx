import { useEffect, useState, type MouseEvent } from 'react'
import BottomNav from '../components/BottomNav'
import { CanvasProvider } from '../context/CanvasContext'
import { ThemeContext, type Theme } from '../context/ThemeContext'
import AboutPage from '../pages/AboutPage'

type Page = 'home' | 'about' | 'experience'

const pageByPath: Record<string, Page> = {
  '/': 'home',
  '/about': 'about',
  '/experience': 'experience',
}

function pageForPath(pathname: string): Page {
  return pageByPath[pathname] ?? 'home'
}

export default function AppShell() {
  const [theme, setTheme] = useState<Theme>('light')
  const [page, setPage] = useState(() => pageForPath(window.location.pathname))

  useEffect(() => {
    document.documentElement.dataset.theme = theme
    document.querySelector('meta[name="theme-color"]')?.setAttribute(
      'content',
      theme === 'dark' ? '#000000' : '#ffffff',
    )
  }, [theme])

  useEffect(() => {
    const syncPage = () => setPage(pageForPath(window.location.pathname))
    window.addEventListener('popstate', syncPage)
    return () => window.removeEventListener('popstate', syncPage)
  }, [])

  function navigate(event: MouseEvent<HTMLAnchorElement>, path: string) {
    if (
      event.defaultPrevented ||
      event.button !== 0 ||
      event.metaKey ||
      event.ctrlKey ||
      event.shiftKey ||
      event.altKey
    ) {
      return
    }

    event.preventDefault()
    if (window.location.pathname !== path) window.history.pushState({}, '', path)
    setPage(pageForPath(path))
  }

  return (
    <CanvasProvider>
      <ThemeContext.Provider value={{ theme, setTheme }}>
        <div className="app-shell">
          <main className={`page-content${page === 'about' ? ' page-content-about' : ''}`} aria-live="polite">
            {page === 'home' && <PageIntro title="Kemin Li" detail="Personal website" />}
            {page === 'about' && <AboutPage />}
            {page === 'experience' && <PageIntro title="Experience" detail="Projects and experience." />}
          </main>
          <BottomNav
            activePage={page}
            onNavigate={navigate}
            theme={theme}
            onToggleTheme={() => setTheme((current) => (current === 'light' ? 'dark' : 'light'))}
          />
        </div>
      </ThemeContext.Provider>
    </CanvasProvider>
  )
}

function PageIntro({ title, detail }: { title: string; detail: string }) {
  return (
    <section className="page-intro">
      <p className="page-eyebrow">Nice to meet you!</p>
      <h1>{title}</h1>
      <p className="page-detail">{detail}</p>
    </section>
  )
}
