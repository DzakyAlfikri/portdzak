import { useState, useRef } from 'react'
import GradientBlinds from '../GradientBlinds'
import { useLanguage } from '../i18n'
import './ExperienceSection.css'

type Bi = { id: string; en: string }

export interface Experience {
  id: number
  title: Bi
  company: string
  date: Bi
  type: Bi
  description: Bi
  fullDescription: Bi
  responsibilities: Bi[]
  skills: string[]
  accentBg?: string
  isHighlight?: boolean
}

const experiences: Experience[] = [
  {
    id: 1,
    title: { id: 'Graphic Designer & Video Editor', en: 'Graphic Designer & Video Editor' },
    company: 'Self-Employed',
    date: { id: 'Agu 2025 - Skrg', en: 'Aug 2025 - Now' },
    type: { id: 'Freelance', en: 'Freelance' },
    description: {
      id: 'Fokus pada produksi video kreatif, visual branding, dan desain grafis berkualitas tinggi untuk berbagai klien.',
      en: 'Focused on creative video production, visual branding, and high-quality graphic design for various clients.',
    },
    fullDescription: {
      id: 'Bekerja secara independen menangani proyek visual branding, editing video promosi, konten media sosial, dan materi pemasaran digital untuk berbagai klien individu maupun bisnis.',
      en: 'Working independently on visual branding projects, promotional video editing, social media content, and digital marketing materials for individual clients and businesses.',
    },
    responsibilities: [
      { id: 'Membuat video editing berkualitas tinggi untuk Reels, TikTok, dan YouTube', en: 'Producing high-quality video edits for Reels, TikTok, and YouTube' },
      { id: 'Merancang visual branding, logo, dan identitas grafis yang konsisten', en: 'Designing consistent visual branding, logos, and graphic identities' },
      { id: 'Mengelola workflow produksi media dari konsep hingga final rendering', en: 'Managing media production workflows from concept to final rendering' },
    ],
    skills: ['Premiere Pro', 'CapCut', 'Photoshop', 'Lightroom', 'Graphic Design'],
    isHighlight: true
  },
  {
    id: 2,
    title: { id: 'Wedding Content Creator', en: 'Wedding Content Creator' },
    company: 'Wedding Organizer',
    date: { id: 'Okt 2025 - Skrg', en: 'Oct 2025 - Now' },
    type: { id: 'Part-time', en: 'Part-time' },
    description: {
      id: 'Dokumentasi visual momen pernikahan secara estetik dan cinematic untuk pasangan & WO.',
      en: 'Aesthetic and cinematic visual documentation of wedding moments for couples & wedding organizers.',
    },
    fullDescription: {
      id: 'Spesialis pembuatan konten dokumentasi pernikahan reel/short video secara real-time dan cinematic, menangkap momen sakral dan resepsi dengan estetika tinggi.',
      en: 'Specialist in real-time, cinematic wedding documentation content (reel/short video), capturing sacred moments and receptions with high aesthetic quality.',
    },
    responsibilities: [
      { id: 'Pengambilan gambar & video dokumentasi momen pernikahan secara candid & cinematic', en: 'Capturing candid & cinematic wedding documentation photos and videos' },
      { id: 'Editing cepat (same-day edit) untuk dipublikasikan di Instagram Reels & TikTok', en: 'Same-day editing for publication on Instagram Reels & TikTok' },
      { id: 'Berkoordinasi dengan tim Wedding Organizer dan fotografer utama', en: 'Coordinating with the Wedding Organizer team and lead photographers' },
    ],
    skills: ['Videography', 'Color Grading', 'Mobile Editing', 'CapCut Pro', 'Storytelling']
  },
  {
    id: 3,
    title: { id: 'Intern IT System Owner', en: 'Intern IT System Owner' },
    company: 'PT PLN Nusantara Power',
    date: { id: 'Jul 2025 - Agu 2025', en: 'Jul 2025 - Aug 2025' },
    type: { id: 'Magang', en: 'Internship' },
    description: {
      id: 'Pengelolaan sistem IT, monitoring infrastruktur, dan dokumentasi sistem enterprise.',
      en: 'IT system management, infrastructure monitoring, and enterprise system documentation.',
    },
    fullDescription: {
      id: 'Magang industri di PT PLN Nusantara Power, bertanggung jawab mendokumentasikan, memantau, dan mendukung pemeliharaan sistem informasi operasional serta asistensi manajemen IT.',
      en: 'Industrial internship at PT PLN Nusantara Power, responsible for documenting, monitoring, and supporting the maintenance of operational information systems as well as assisting IT management.',
    },
    responsibilities: [
      { id: 'Monitoring kesehatan sistem aplikasi internal dan performa server', en: 'Monitoring the health of internal application systems and server performance' },
      { id: 'Penyusunan dokumentasi teknis dan standar operasional prosedur (SOP) IT', en: 'Preparing technical documentation and IT standard operating procedures (SOP)' },
      { id: 'Membantu analisis kebutuhan pengguna dan perbaikan bug awal', en: 'Assisting with user needs analysis and initial bug fixes' },
    ],
    skills: ['IT Operations', 'System Monitoring', 'Technical Docs', 'VS Code', 'Database']
  },
  {
    id: 4,
    title: { id: 'Staf Creative Media', en: 'Creative Media Staff' },
    company: 'Soedirman Digital School',
    date: { id: 'Mei 2025 - Okt 2025', en: 'May 2025 - Oct 2025' },
    type: { id: 'Organisasi', en: 'Organization' },
    description: {
      id: 'Perancangan aset visual, video promosi program, dan pengelolaan media sosial organisasi.',
      en: 'Visual asset design, program promotional videos, and organizational social media management.',
    },
    fullDescription: {
      id: 'Mengabdi sebagai Staf Creative Media di Soedirman Digital School, memimpin pembuatan desain poster, feeds Instagram, banner event, dan video promosi kegiatan pelatihan digital.',
      en: 'Serving as a Creative Media Staff at Soedirman Digital School, leading the creation of poster designs, Instagram feeds, event banners, and promotional videos for digital training activities.',
    },
    responsibilities: [
      { id: 'Merancang poster edukatif dan promosi kelas digital harian/mingguan', en: 'Designing educational and promotional posters for daily/weekly digital classes' },
      { id: 'Mengedit video recap kegiatan dan trailer program pelatihan', en: 'Editing activity recap videos and training program trailers' },
      { id: 'Menjaga konsistensi branding dan tone of voice visual organisasi', en: "Maintaining branding consistency and the organization's visual tone of voice" },
    ],
    skills: ['Canva', 'Photoshop', 'Social Media Admin', 'Figma', 'Content Strategy']
  },
  {
    id: 5,
    title: { id: 'Content Creator', en: 'Content Creator' },
    company: 'Purwokerto Healing',
    date: { id: 'Apr 2025 - Okt 2025', en: 'Apr 2025 - Oct 2025' },
    type: { id: 'Kontrak', en: 'Contract' },
    description: {
      id: 'Riset tren, liputan destinasi/kuliner lokal, dan pembuatan konten video viral.',
      en: 'Trend research, local destination/cuisine coverage, and viral video content creation.',
    },
    fullDescription: {
      id: 'Mengembangkan dan memproduksi konten seputar gaya hidup, kuliner, dan lokasi wisata menarik di Purwokerto yang terbukti meningkatkan keterlibatan audiens.',
      en: 'Developing and producing content about lifestyle, cuisine, and interesting tourist spots in Purwokerto that has proven to increase audience engagement.',
    },
    responsibilities: [
      { id: 'Melakukan riset tempat hits, kuliner, dan tren gaya hidup lokal', en: 'Researching trending spots, cuisine, and local lifestyle trends' },
      { id: 'Pengambilan video langsung di lapangan dan voiceover narasi', en: 'Filming on location and recording voiceover narration' },
      { id: 'Analisis performa konten dan optimasi strategi algoritma media sosial', en: 'Analyzing content performance and optimizing social media algorithm strategies' },
    ],
    skills: ['Content Creation', 'Copywriting', 'Video Editing', 'Analytics', 'Audience Growth']
  },
  {
    id: 6,
    title: { id: 'UI/UX Designer', en: 'UI/UX Designer' },
    company: 'FundEx x Rakamin Academy',
    date: { id: 'Mar 2025', en: 'Mar 2025' },
    type: { id: 'Proyek', en: 'Project' },
    description: {
      id: 'Redesain user interface & user experience platform investasi finansial digital.',
      en: 'Redesigning the user interface & user experience of a digital financial investment platform.',
    },
    fullDescription: {
      id: 'Proyek kolaborasi studi kasus perancangan antarmuka aplikasi investasi finansial, mencakup user research, wireframing, prototyping interaktif, serta usability testing.',
      en: 'Collaborative case-study project designing the interface of a financial investment app, covering user research, wireframing, interactive prototyping, and usability testing.',
    },
    responsibilities: [
      { id: 'Melakukan user research dan penyusunan user persona & journey map', en: 'Conducting user research and compiling user personas & journey maps' },
      { id: 'Membuat wireframe low-fidelity hingga hi-fidelity UI component system', en: 'Creating wireframes from low-fidelity to hi-fidelity UI component systems' },
      { id: 'Mengembangkan prototype interaktif dan melakukan usability testing', en: 'Developing interactive prototypes and conducting usability testing' },
    ],
    skills: ['Figma', 'UI/UX Design', 'Wireframing', 'Prototyping', 'User Research']
  }
]

export default function ExperienceSection() {
  const { t, lang } = useLanguage()
  const scrollContainerRef = useRef<HTMLDivElement>(null)
  const [selectedExp, setSelectedExp] = useState<Experience | null>(null)
  const [canScrollLeft, setCanScrollLeft] = useState(false)
  const [canScrollRight, setCanScrollRight] = useState(true)

  const checkScroll = () => {
    if (!scrollContainerRef.current) return
    const { scrollLeft, scrollWidth, clientWidth } = scrollContainerRef.current
    setCanScrollLeft(scrollLeft > 10)
    setCanScrollRight(scrollLeft + clientWidth < scrollWidth - 10)
  }

  const handleScroll = (direction: 'left' | 'right') => {
    if (!scrollContainerRef.current) return
    const cardWidth = 360
    const scrollAmount = direction === 'left' ? -cardWidth : cardWidth
    scrollContainerRef.current.scrollBy({ left: scrollAmount, behavior: 'smooth' })
    setTimeout(checkScroll, 350)
  }

  return (
    <section id="experience" className="exp-new-section">
      <div id="exp-gradient-bg">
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

      <div className="exp-new-container">
        {/* Header */}
        <div className="exp-new-header">
          <div className="exp-new-header-left">
            <span className="exp-new-eyebrow">{t.exp.eyebrow}</span>
            <h2 className="exp-new-title" title={t.exp.title}>
              {t.exp.title}
            </h2>
          </div>
          <div className="exp-new-nav">
            <button
              className={`exp-nav-btn ${!canScrollLeft ? 'disabled' : ''}`}
              onClick={() => handleScroll('left')}
              aria-label={t.exp.prevAria}
            >
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                <polyline points="15 18 9 12 15 6"></polyline>
              </svg>
            </button>
            <button
              className={`exp-nav-btn active ${!canScrollRight ? 'disabled' : ''}`}
              onClick={() => handleScroll('right')}
              aria-label={t.exp.nextAria}
            >
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                <polyline points="9 18 15 12 9 6"></polyline>
              </svg>
            </button>
          </div>
        </div>

        {/* Horizontal Card Track */}
        <div
          className="exp-cards-track"
          ref={scrollContainerRef}
          onScroll={checkScroll}
        >
          {experiences.map((exp) => (
            <div
              key={exp.id}
              className={`exp-card ${exp.isHighlight ? 'is-highlight' : ''}`}
            >
              {/* Card Header Pills */}
              <div className="exp-card-header">
                <div className="exp-card-badges">
                  <span className="exp-pill exp-pill-date">{exp.date[lang]}</span>
                  <span className="exp-pill exp-pill-type">{exp.type[lang]}</span>
                </div>
              </div>

              {/* Card Body */}
              <div className="exp-card-body">
                <h3 className="exp-card-title" title={exp.title[lang]}>{exp.title[lang]}</h3>
                <p className="exp-card-company">{exp.company}</p>
                <p className="exp-card-desc">{exp.description[lang]}</p>
              </div>

              {/* Card Footer Action Button */}
              <div className="exp-card-footer">
                <button
                  className="exp-read-more-btn"
                  onClick={() => setSelectedExp(exp)}
                >
                  <span>{t.exp.readMore}</span>
                  <div className="exp-btn-arrow">
                    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                      <line x1="5" y1="12" x2="19" y2="12"></line>
                      <polyline points="12 5 19 12 12 19"></polyline>
                    </svg>
                  </div>
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Detail Modal */}
      {selectedExp && (
        <div className="exp-modal-backdrop" onClick={() => setSelectedExp(null)}>
          <div className="exp-modal-card" onClick={(e) => e.stopPropagation()}>
            <button
              className="exp-modal-close"
              onClick={() => setSelectedExp(null)}
              aria-label={t.exp.closeAria}
            >
              ✕
            </button>
            <div className="exp-modal-header">
              <div className="exp-modal-badges">
                <span className="exp-modal-pill">{selectedExp.date[lang]}</span>
                <span className="exp-modal-pill accent">{selectedExp.company}</span>
              </div>
              <h2 className="exp-modal-title">{selectedExp.title[lang]}</h2>
            </div>
            <div className="exp-modal-body">
              <div className="exp-modal-content">
                <p className="exp-modal-desc">{selectedExp.fullDescription[lang]}</p>

                <div className="exp-modal-section">
                  <h4>{t.exp.responsibilities}</h4>
                  <ul>
                    {selectedExp.responsibilities.map((resp, idx) => (
                      <li key={idx}>
                        <span className="bullet">✦</span>
                        <span>{resp[lang]}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="exp-modal-section">
                  <h4>{t.exp.skills}</h4>
                  <div className="exp-modal-tags">
                    {selectedExp.skills.map((skill, idx) => (
                      <span key={idx} className="exp-skill-tag">{skill}</span>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </section>
  )
}
