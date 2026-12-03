import { useState, useEffect, useRef } from 'react'
import portherofix from './assets/portherofix.png'
import helloport from './assets/helloport.png'
import GradientBlinds from './GradientBlinds'
import ProfileCard from './ProfileCard'
import ExperienceSection from './components/ExperienceSection'
import FotoVideoGallery from './components/FotoVideoGallery'
import AdminPanel from './components/AdminPanel'
import LanguageToggle from './components/LanguageToggle'
import { getProjects } from './firebase/services'
import { useLanguage } from './i18n'
import './App.css'

// ── Page type ────────────────────────────────────────────
type Page = 'home' | 'foto-video' | 'desain-content' | 'website' | 'admin'

// ── Category Page Component ───────────────────────────────
function CategoryPage({ page, onBack }: { page: Exclude<Page, 'home' | 'admin'>; onBack: () => void }) {
  const { t } = useLanguage()
  const [designs, setDesigns] = useState<any[]>([])
  const [contents, setContents] = useState<any[]>([])
  const [websites, setWebsites] = useState<any[]>([])
  const [fvCount, setFvCount] = useState(0)
  const [activeWebsite, setActiveWebsite] = useState<any | null>(null)
  const [dcTab, setDcTab] = useState<'design' | 'content'>('design')

  useEffect(() => {
    getProjects().then(data => {
      if (!data) return
      if (data.designs) setDesigns(data.designs)
      if (data.content) setContents(data.content)
      if (data.websites) setWebsites(data.websites)
      if (data.photos || data.videos) {
        setFvCount((data.photos?.length || 0) + (data.videos?.length || 0))
      }
    }).catch(() => {})
  }, [])

  const info: Record<string, { title: string; sub: string; count: string }> = {
    'foto-video':     { title: t.work.catFotoLabel, sub: t.work.catFotoSub, count: `${fvCount} ${t.cat.projects}` },
    'desain-content': { title: t.work.catDesignLabel, sub: t.work.catDesignSub, count: `${designs.length + contents.length} ${t.cat.projects}` },
    'website':        { title: t.work.catWebLabel, sub: t.work.catWebSub, count: `${websites.length} ${t.cat.projects}` },
  }
  const current = info[page]

  return (
    <main id="portfolio-root">
      <section className="catpage-hero">
        <div className="container">
          <button className="catpage-hero-back" onClick={onBack} aria-label={t.cat.backAria}>←</button>
          <div className="catpage-hero-top">
            <div>
              <p className="catpage-eyebrow">{current.count}</p>
              <h1 className="catpage-title">{current.title}</h1>
              <p className="catpage-sub">{current.sub}</p>
            </div>
            <LanguageToggle className="light" />
          </div>
        </div>
      </section>

      <section className="catpage-content-sec">
        <div className="container">
          {page === 'foto-video' && <FotoVideoGallery />}

          {page === 'desain-content' && (
            <>
              <div className="fv-subnav-wrapper dc-subnav">
                <div className="fv-tabs-menu">
                  <button
                    className={`fv-tab-btn ${dcTab === 'design' ? 'active' : ''}`}
                    onClick={() => setDcTab('design')}
                  >
                    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                      <path d="M12 19l7-7 3 3-7 7-3-3z" />
                      <path d="M18 13l-1.5-7.5L2 2l3.5 14.5L13 18l5-5z" />
                      <path d="M2 2l7.586 7.586" />
                      <circle cx="11" cy="11" r="2" />
                    </svg>
                    <span>{t.dc.design}</span>
                    <span className="fv-tab-badge">{designs.length}</span>
                  </button>
                  <button
                    className={`fv-tab-btn ${dcTab === 'content' ? 'active' : ''}`}
                    onClick={() => setDcTab('content')}
                  >
                    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                      <rect x="2" y="2" width="20" height="20" rx="5" ry="5" />
                      <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
                      <line x1="17.5" y1="6.5" x2="17.51" y2="6.5" />
                    </svg>
                    <span>{t.dc.content}</span>
                    <span className="fv-tab-badge">{contents.length}</span>
                  </button>
                </div>
              </div>

              {dcTab === 'design' ? (
                <div className="design-stack">
                  {designs.map((item: any, i: number) => {
                    const ig = item.instagramUrl?.match(/(?:instagram\.com\/(?:p|reel|tv)\/)([a-zA-Z0-9_-]+)/)
                    return (
                      <div key={item.id || i} className="design-full-item">
                        {item.img ? (
                          <img
                            src={item.img}
                            alt={item.title || `Design ${i + 1}`}
                            className="design-full-img"
                            loading="lazy"
                          />
                        ) : ig ? (
                          <div className="design-full-embed">
                            <iframe
                              src={`https://www.instagram.com/p/${ig[1]}/embed/`}
                              className="ig-embed"
                              title={`Instagram ${item.title || 'Design'}`}
                              loading="lazy"
                              scrolling="no"
                              allowTransparency
                              allowFullScreen
                            />
                          </div>
                        ) : (
                          <div className="design-full-placeholder">
                            <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
                              <rect x="3" y="3" width="18" height="18" rx="5" ry="5" />
                              <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
                              <line x1="17.5" y1="6.5" x2="17.51" y2="6.5" />
                            </svg>
                          </div>
                        )}
                      </div>
                    )
                  })}
                </div>
              ) : (
                <div className="generic-grid">
                  {contents.map((item: any, i: number) => {
                    const ig = item.instagramUrl?.match(/(?:instagram\.com\/(?:p|reel|tv)\/)([a-zA-Z0-9_-]+)/)
                    return (
                      <div key={item.id || i} className="generic-card generic-card-content">
                        <div className="generic-card-img-wrap">
                          {ig ? (
                            <div className="ig-embed-wrap">
                              <iframe
                                src={`https://www.instagram.com/p/${ig[1]}/embed/`}
                                className="ig-embed"
                                title={`Instagram ${item.title}`}
                                loading="lazy"
                                scrolling="no"
                                allowTransparency
                                allowFullScreen
                              />
                            </div>
                          ) : item.img ? (
                            <img src={item.img} alt={item.title} className="generic-card-img" />
                          ) : (
                            <div className="generic-card-placeholder">
                              <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
                                <rect x="3" y="3" width="18" height="18" rx="5" ry="5" />
                                <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
                                <line x1="17.5" y1="6.5" x2="17.51" y2="6.5" />
                              </svg>
                            </div>
                          )}
                          <span className="generic-card-tag">{item.cat}</span>
                        </div>
                        <div className="generic-card-body">
                          <h3 className="generic-card-title">{item.title}</h3>
                          <p className="generic-card-desc">{item.desc}</p>
                        </div>
                      </div>
                    )
                  })}
                </div>
              )}
            </>
          )}

          {page === 'website' && (
            <div className="generic-grid">
              {websites.map((item: any, i: number) => (
                <div key={item.id || i} className="generic-card generic-card-clickable" onClick={() => setActiveWebsite(item)} role="button" tabIndex={0} onKeyDown={(e) => { if (e.key === 'Enter') setActiveWebsite(item) }}>
                  <div className="generic-card-img-wrap">
                    <img src={item.img} alt={item.title} className="generic-card-img" />
                    <span className="generic-card-tag">{item.cat}</span>
                    {item.year && <span className="generic-card-year">{item.year}</span>}
                    <span className="generic-card-view">{t.cat.viewDetail}</span>
                  </div>
                  <div className="generic-card-body">
                    <h3 className="generic-card-title generic-card-title--clamp">{item.title}</h3>
                    <p className="generic-card-desc generic-card-desc--clamp">{item.desc}</p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </section>

      {activeWebsite && (
        <div className="web-modal-backdrop" onClick={() => setActiveWebsite(null)}>
          <div className="web-modal-card" onClick={e => e.stopPropagation()}>
            <button className="web-modal-close" onClick={() => setActiveWebsite(null)} aria-label={t.cat.close}>✕</button>
            <div className="web-modal-img-wrap">
              <img src={activeWebsite.img} alt={activeWebsite.title} className="web-modal-img" />
            </div>
            <div className="web-modal-content">
              <div className="web-modal-badges">
                <span className="web-modal-tag">{activeWebsite.cat}</span>
                {activeWebsite.year && <span className="web-modal-year">{activeWebsite.year}</span>}
              </div>
              <h2 className="web-modal-title">{activeWebsite.title}</h2>
              <p className="web-modal-desc">{activeWebsite.desc}</p>
            </div>
          </div>
        </div>
      )}
    </main>
  )
}

// ── Main App ──────────────────────────────────────────────
function App() {
  const { t } = useLanguage()
  const [page, setPage] = useState<Page>(() => {
    const hash = window.location.hash.replace('#', '') as Page
    if (['foto-video', 'desain-content', 'website', 'admin'].includes(hash)) return hash
    return 'home'
  })
  const [showAdminBtn, setShowAdminBtn] = useState(false)
  const [formName, setFormName] = useState('')
  const [formEmail, setFormEmail] = useState('')
  const [formMessage, setFormMessage] = useState('')
  const sentinelRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const el = sentinelRef.current
    if (!el) return
    const observer = new IntersectionObserver(([entry]) => {
      setShowAdminBtn(entry.isIntersecting)
    }, { threshold: 0.5 })
    observer.observe(el)
    return () => observer.disconnect()
  }, [])

  useEffect(() => {
    const hash = page === 'home' ? '' : page
    window.location.hash = hash
  }, [page])

  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if (e.ctrlKey && e.shiftKey && (e.key === 'A' || e.key === 'a')) {
        e.preventDefault()
        setPage(p => p === 'admin' ? 'home' : 'admin')
      }
    }
    window.addEventListener('keydown', handler)
    return () => window.removeEventListener('keydown', handler)
  }, [])

  const goHomeToWork = () => {
    setPage('home')
    setTimeout(() => {
      document.getElementById('work')?.scrollIntoView({ behavior: 'smooth' })
    }, 50)
  }

  const handleContactSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    const text = t.contact.waMessage
      .replace('{name}', formName)
      .replace('{email}', formEmail)
      .replace('{message}', formMessage)
    window.open(`https://wa.me/6285602486339?text=${encodeURIComponent(text)}`, '_blank')
  }

  if (page === 'admin') {
    return <AdminPanel onBack={goHomeToWork} />
  }

  if (page !== 'home') {
    return <CategoryPage page={page as Exclude<Page, 'home' | 'admin'>} onBack={goHomeToWork} />
  }

  const categories: { key: Exclude<Page, 'home' | 'admin'>; label: string; sub: string; num: string }[] = [
    { key: 'foto-video',     label: t.work.catFotoLabel,     sub: t.work.catFotoSub,     num: '01' },
    { key: 'desain-content', label: t.work.catDesignLabel,   sub: t.work.catDesignSub,   num: '02' },
    { key: 'website',        label: t.work.catWebLabel,      sub: t.work.catWebSub,      num: '03' },
  ]

  return (
    <main id="portfolio-root">
      {/* ─── HERO ─────────────────────────────────────────── */}
      <section id="hero">
        <div id="hero-gradient-bg">
          <GradientBlinds
            dpr={1}
            gradientColors={['#0a0a0a', '#2a2a2a', '#111111', '#3a3a3a', '#0f0f0f']}
            angle={0}
            noise={0.18}
            blindCount={8}
            blindMinWidth={50}
            spotlightRadius={0.38}
            spotlightSoftness={1.2}
            spotlightOpacity={0.9}
            mouseDampening={0.18}
            distortAmount={30}
            shineDirection="left"
            mixBlendMode="normal"
          />
        </div>

        <nav id="hero-nav">
          <img src={portherofix} alt="JK." id="nav-logo" />
          <ul id="nav-links">
            <li><a href="#about">{t.nav.about}</a></li>
            <li><a href="#work">{t.nav.work}</a></li>
            <li><a href="#contact">{t.nav.contact}</a></li>
          </ul>
          <LanguageToggle />
        </nav>

        <div id="hero-inner">
          <div id="hero-text">
            <p id="hero-eyebrow">{t.hero.eyebrow}</p>
            <h1 id="hero-title">
              <span className="title-thin">{t.hero.title1}</span>
              <span className="title-bold">{t.hero.title2}</span>
              <span className="title-outline">{t.hero.title3}</span>
            </h1>
            <p id="hero-desc">
              {t.hero.desc}
            </p>
            <div id="hero-cta">
              <a href="#work" id="btn-primary">{t.hero.btnPrimary}</a>
              <a href="https://drive.google.com/uc?export=download&id=1ni8KT7SIAwz84Xlaz1IZz669dvpszkRZ" target="_blank" rel="noopener noreferrer" id="btn-cv" download>{t.hero.downloadCV}</a>
              <div className="hero-socials">
                <a href="https://www.tiktok.com/@zdzdak" target="_blank" rel="noopener noreferrer" className="social-link" aria-label="TikTok">
                  <svg width="22" height="22" viewBox="0 0 24 24" fill="currentColor">
                    <path d="M19.59 6.69a4.83 4.83 0 0 1-3.77-4.25V2h-3.45v13.67a2.89 2.89 0 0 1-5.2 1.74 2.89 2.89 0 0 1 2.31-4.64 2.93 2.93 0 0 1 .88.13V9.4a6.84 6.84 0 0 0-1-.05A6.33 6.33 0 0 0 5 20.1a6.34 6.34 0 0 0 10.86-4.43v-7a8.16 8.16 0 0 0 4.77 1.52v-3.4a4.85 4.85 0 0 1-1-.1z"/>
                  </svg>
                </a>
                <a href="https://www.instagram.com/dzaaaaaak/" target="_blank" rel="noopener noreferrer" className="social-link" aria-label="Instagram">
                  <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
                    <rect x="2" y="2" width="20" height="20" rx="5" ry="5"></rect>
                    <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z"></path>
                    <line x1="17.5" y1="6.5" x2="17.51" y2="6.5"></line>
                  </svg>
                </a>
                <a href="https://www.linkedin.com/in/dzakyalfikri" target="_blank" rel="noopener noreferrer" className="social-link" aria-label="LinkedIn">
                  <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M16 8a6 6 0 0 1 6 6v7h-4v-7a2 2 0 0 0-2-2 2 2 0 0 0-2 2v7h-4v-7a6 6 0 0 1 6-6z"></path>
                    <rect x="2" y="9" width="4" height="12"></rect>
                    <circle cx="4" cy="4" r="2"></circle>
                  </svg>
                </a>
              </div>
            </div>
          </div>

          <div id="hero-image-block" style={{ pointerEvents: 'none' }}>
            <ProfileCard
              avatarUrl={portherofix}
              name="Jaki"
              title={t.hero.profileTitle}
              handle="jakidesign"
              status={t.hero.profileStatus}
              contactText={t.hero.profileContact}
              showUserInfo={false}
              enableTilt={false}
              enableMobileTilt={false}
              behindGlowEnabled={false}
              behindGlowColor="#ffffff"
              behindGlowSize="100%"
              miniAvatarUrl=""
              innerGradient="linear-gradient(145deg, rgba(20,20,20,0.9) 0%, rgba(50,50,50,0.6) 100%)"
              onContactClick={() => window.location.href = '#contact'}
            />
          </div>
        </div>

        <div id="hero-bottom">
          <div id="hero-scroll-hint">
            <span id="scroll-line"></span>
            <span id="scroll-text">{t.hero.scroll}</span>
          </div>
          <div id="hero-stats">
            <div className="stat">
              <span className="stat-num">3+</span>
              <span className="stat-label">{t.hero.statYears}</span>
            </div>
            <div className="stat-divider"></div>
            <div className="stat">
              <span className="stat-num">40+</span>
              <span className="stat-label">{t.hero.statProjects}</span>
            </div>
            <div className="stat-divider"></div>
            <div className="stat">
              <span className="stat-num">15+</span>
              <span className="stat-label">{t.hero.statClients}</span>
            </div>
          </div>
        </div>
      </section>

      {/* ─── ABOUT ─────────────────────────────────────────── */}
      <section id="about" className="about-section">
        <div className="about-img-wrap">
          <img src={helloport} alt="Dzaky Alfikri" className="about-img" />
        </div>

        <div className="container">
          <div className="about-bottom">
            <div className="about-name">{t.about.name}</div>
            <div className="about-desc">
              <p className="about-text">
                {t.about.text}
              </p>
            </div>
          </div>

          <div className="apps-scroll mt-12">
            <div className="apps-track">
              {[
                { name: 'CapCut', desc: t.about.apps[0], icon: 'https://cdn.jsdelivr.net/gh/devicons/devicon@latest/icons/figma/figma-original.svg' },
                { name: 'Canva', desc: t.about.apps[1], icon: 'https://cdn.jsdelivr.net/gh/devicons/devicon@latest/icons/canva/canva-original.svg' },
                { name: 'Lightroom', desc: t.about.apps[2], icon: 'https://cdn.jsdelivr.net/gh/devicons/devicon@latest/icons/photoshop/photoshop-plain.svg' },
                { name: 'Premiere Pro', desc: t.about.apps[3], icon: 'https://cdn.jsdelivr.net/gh/devicons/devicon@latest/icons/premierepro/premierepro-plain.svg' },
                { name: 'Figma', desc: t.about.apps[4], icon: 'https://cdn.jsdelivr.net/gh/devicons/devicon@latest/icons/figma/figma-original.svg' },
                { name: 'VS Code', desc: t.about.apps[5], icon: 'https://cdn.jsdelivr.net/gh/devicons/devicon@latest/icons/vscode/vscode-original.svg' },
                { name: 'Photoshop', desc: t.about.apps[6], icon: 'https://cdn.jsdelivr.net/gh/devicons/devicon@latest/icons/photoshop/photoshop-plain.svg' },
                { name: 'Notion', desc: t.about.apps[7], icon: 'https://cdn.jsdelivr.net/gh/devicons/devicon@latest/icons/notion/notion-original.svg' },
              ].map((app, i) => (
                <div key={i} className="app-card">
                  <div className="app-icon-wrap">
                    <img src={app.icon} alt={app.name} className="app-icon" />
                  </div>
                  <h3 className="app-name">{app.name}</h3>
                  <span className="app-desc">{app.desc}</span>
                </div>
              ))}
              {[
                { name: 'CapCut', desc: t.about.apps[0], icon: 'https://cdn.jsdelivr.net/gh/devicons/devicon@latest/icons/figma/figma-original.svg' },
                { name: 'Canva', desc: t.about.apps[1], icon: 'https://cdn.jsdelivr.net/gh/devicons/devicon@latest/icons/canva/canva-original.svg' },
                { name: 'Lightroom', desc: t.about.apps[2], icon: 'https://cdn.jsdelivr.net/gh/devicons/devicon@latest/icons/photoshop/photoshop-plain.svg' },
                { name: 'Premiere Pro', desc: t.about.apps[3], icon: 'https://cdn.jsdelivr.net/gh/devicons/devicon@latest/icons/premierepro/premierepro-plain.svg' },
                { name: 'Figma', desc: t.about.apps[4], icon: 'https://cdn.jsdelivr.net/gh/devicons/devicon@latest/icons/figma/figma-original.svg' },
                { name: 'VS Code', desc: t.about.apps[5], icon: 'https://cdn.jsdelivr.net/gh/devicons/devicon@latest/icons/vscode/vscode-original.svg' },
                { name: 'Photoshop', desc: t.about.apps[6], icon: 'https://cdn.jsdelivr.net/gh/devicons/devicon@latest/icons/photoshop/photoshop-plain.svg' },
                { name: 'Notion', desc: t.about.apps[7], icon: 'https://cdn.jsdelivr.net/gh/devicons/devicon@latest/icons/notion/notion-original.svg' },
              ].map((app, i) => (
                <div key={`dup-${i}`} className="app-card">
                  <div className="app-icon-wrap">
                    <img src={app.icon} alt={app.name} className="app-icon" />
                  </div>
                  <h3 className="app-name">{app.name}</h3>
                  <span className="app-desc">{app.desc}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* ─── EXPERIENCE ─────────────────────────────────────────── */}
      <ExperienceSection />

      {/* ─── MY PROJECTS ──────────────────────────────────────── */}
      <section id="work" className="section-padding work-section">
        <div className="container">

          <div className="work-header">
            <p className="work-eyebrow">{t.work.eyebrow}</p>
            <h2 className="work-title">{t.work.titleRow1}<br /><span className="work-title-outline">{t.work.titleRow2}</span></h2>
          </div>

          <div className="work-list">
            {categories.map((cat, i) => (
              <button
                key={cat.key}
                className="work-row"
                onClick={() => setPage(cat.key)}
                aria-label={t.work.ariaLabel.replace('{label}', cat.label)}
              >
                <span className="work-row-num">{cat.num}</span>
                <span className="work-row-label">{cat.label}</span>
                <span className="work-row-sub">{cat.sub}</span>
                <span className="work-row-arrow">→</span>
                {i < categories.length - 1 && <span className="work-row-line" />}
              </button>
            ))}
          </div>

        </div>
      </section>

      {/* ─── CONTACT ──────────────────────────────────────── */}
      <section id="contact" className="section-padding">
        <div id="contact-gradient-bg">
          <GradientBlinds
            dpr={1}
            gradientColors={['#0a0a0a', '#2a2a2a', '#111111', '#3a3a3a', '#0f0f0f']}
            angle={0}
            noise={0.18}
            blindCount={8}
            blindMinWidth={50}
            spotlightRadius={0.38}
            spotlightSoftness={1.2}
            spotlightOpacity={0.9}
            mouseDampening={0.18}
            distortAmount={30}
            shineDirection="left"
            mixBlendMode="normal"
          />
        </div>
        <div className="container" style={{ position: 'relative', zIndex: 1 }}>
          <div className="contact-grid">
            <div className="contact-left">
              <h2 className="contact-heading">{t.contact.heading1}<br />{t.contact.heading2}</h2>
              <p className="contact-desc">
                {t.contact.desc}
              </p>
              <div className="contact-socials">
                <a href="https://www.tiktok.com/@zdzdak" target="_blank" rel="noopener noreferrer" className="social-link" aria-label="TikTok">
                  <svg width="22" height="22" viewBox="0 0 24 24" fill="currentColor">
                    <path d="M19.59 6.69a4.83 4.83 0 0 1-3.77-4.25V2h-3.45v13.67a2.89 2.89 0 0 1-5.2 1.74 2.89 2.89 0 0 1 2.31-4.64 2.93 2.93 0 0 1 .88.13V9.4a6.84 6.84 0 0 0-1-.05A6.33 6.33 0 0 0 5 20.1a6.34 6.34 0 0 0 10.86-4.43v-7a8.16 8.16 0 0 0 4.77 1.52v-3.4a4.85 4.85 0 0 1-1-.1z"/>
                  </svg>
                </a>
                <a href="https://www.instagram.com/dzaaaaaak/" target="_blank" rel="noopener noreferrer" className="social-link" aria-label="Instagram">
                  <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
                    <rect x="2" y="2" width="20" height="20" rx="5" ry="5"></rect>
                    <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z"></path>
                    <line x1="17.5" y1="6.5" x2="17.51" y2="6.5"></line>
                  </svg>
                </a>
                <a href="https://www.linkedin.com/in/dzakyalfikri" target="_blank" rel="noopener noreferrer" className="social-link" aria-label="LinkedIn">
                  <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M16 8a6 6 0 0 1 6 6v7h-4v-7a2 2 0 0 0-2-2 2 2 0 0 0-2 2v7h-4v-7a6 6 0 0 1 6-6z"></path>
                    <rect x="2" y="9" width="4" height="12"></rect>
                    <circle cx="4" cy="4" r="2"></circle>
                  </svg>
                </a>
                <a href="https://wa.me/6285602486339" target="_blank" rel="noopener noreferrer" className="social-link" aria-label="WhatsApp">
                  <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8v.5z"></path>
                  </svg>
                </a>
              </div>
            </div>
            <form className="contact-form" onSubmit={handleContactSubmit}>
              <div className="form-group">
                <input type="text" id="name" placeholder={t.contact.name} className="form-input" value={formName} onChange={e => setFormName(e.target.value)} required />
              </div>
              <div className="form-group">
                <input type="email" id="email" placeholder={t.contact.email} className="form-input" value={formEmail} onChange={e => setFormEmail(e.target.value)} required />
              </div>
              <div className="form-group">
                <textarea id="message" placeholder={t.contact.message} className="form-input form-textarea" rows={5} value={formMessage} onChange={e => setFormMessage(e.target.value)} required></textarea>
              </div>
              <button type="submit" className="form-btn">{t.contact.send}</button>
            </form>
          </div>
        </div>
      </section>

      <div ref={sentinelRef} style={{ height: 1 }} />
      {showAdminBtn && (
        <button className="admin-float-btn" onClick={() => setPage('admin')} title="Admin Panel">
          <img src={portherofix} alt="Admin" className="admin-float-avatar" />
        </button>
      )}
    </main>
  )
}

export default App
