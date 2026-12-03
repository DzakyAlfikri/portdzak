import { useState, useEffect } from 'react'
import { getProjects, saveProjects } from '../firebase/services'
import { useLanguage } from '../i18n'
import LanguageToggle from './LanguageToggle'
import './AdminPanel.css'

const ADMIN_PASSWORD = 'jaki2026'

interface DesignProject {
  id: string
  title: string
  cat: string
  img: string
  desc: string
  instagramUrl?: string
}

type ContentType = 'design' | 'content'

interface WebsiteProject {
  id: string
  title: string
  cat: string
  img: string
  year?: string
  desc: string
}

interface PhotoItem {
  id: string
  title: string
  category: string
  src: string
  date?: string
  description?: string
  aspect?: 'tall' | 'square' | 'wide' | 'portrait'
}

interface VideoItem {
  id: string
  title: string
  category: string
  duration: string
  thumbnail: string
  videoUrl: string
  description?: string
}

type AdminTab = 'foto-video' | 'desain' | 'website'

function getInstagramShortcode(url: string): string | null {
  const m = url.match(/(?:instagram\.com\/(?:p|reel|tv)\/)([a-zA-Z0-9_-]+)/)
  return m ? m[1] : null
}

function getThumbnail(url: string): string {
  const yt = url.match(/(?:youtube\.com\/watch\?v=|youtu\.be\/|youtube\.com\/embed\/)([a-zA-Z0-9_-]{11})/)
  if (yt) return `https://img.youtube.com/vi/${yt[1]}/hqdefault.jpg`
  return ''
}

function compressImage(file: File, maxDim = 1280, quality = 0.75): Promise<string> {
  // Batas aman agar satu gambar tidak menghabiskan kuota dokumen Firestore.
  const MAX_DATA_URL_LENGTH = 260000
  return new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.onload = () => {
      const img = new Image()
      img.onload = () => {
        const canvas = document.createElement('canvas')
        const ctx = canvas.getContext('2d')
        if (!ctx) { reject(new Error('Canvas tidak didukung')); return }

        const render = (dim: number, q: number, type: string) => {
          const scale = Math.min(1, dim / Math.max(img.width, img.height))
          canvas.width = Math.max(1, Math.round(img.width * scale))
          canvas.height = Math.max(1, Math.round(img.height * scale))
          ctx.clearRect(0, 0, canvas.width, canvas.height)
          ctx.drawImage(img, 0, 0, canvas.width, canvas.height)
          try {
            return canvas.toDataURL(type, q)
          } catch {
            return canvas.toDataURL('image/jpeg', q)
          }
        }

        let out = render(maxDim, quality, 'image/webp')
        if (out.length > MAX_DATA_URL_LENGTH) out = render(maxDim, quality, 'image/jpeg')
        for (let q = 0.6; q >= 0.4 && out.length > MAX_DATA_URL_LENGTH; q -= 0.1) {
          out = render(maxDim, q, 'image/jpeg')
        }
        for (let dim = 960; dim >= 640 && out.length > MAX_DATA_URL_LENGTH; dim -= 160) {
          out = render(dim, 0.55, 'image/jpeg')
        }
        resolve(out)
      }
      img.onerror = () => reject(new Error('Gagal membaca gambar'))
      img.src = reader.result as string
    }
    reader.onerror = () => reject(new Error('Gagal membaca file'))
    reader.readAsDataURL(file)
  })
}

export default function AdminPanel({ onBack }: { onBack: () => void }) {
  const { t } = useLanguage()
  const [locked, setLocked] = useState(true)
  const [password, setPassword] = useState('')
  const [pwError, setPwError] = useState('')

  useEffect(() => {
    if (sessionStorage.getItem('jaki_admin_auth') === 'true') setLocked(false)
  }, [])

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault()
    if (password === ADMIN_PASSWORD) {
      setLocked(false)
      sessionStorage.setItem('jaki_admin_auth', 'true')
      setPwError('')
    } else {
      setPwError(t.admin.error)
    }
  }

  const handleLogout = () => {
    sessionStorage.removeItem('jaki_admin_auth')
    setLocked(true)
    setPassword('')
  }

  const [activeTab, setActiveTab] = useState<AdminTab>('foto-video')
  const [photos, setPhotos] = useState<PhotoItem[]>([])
  const [videos, setVideos] = useState<VideoItem[]>([])
  const [designs, setDesigns] = useState<DesignProject[]>([])
  const [contents, setContents] = useState<DesignProject[]>([])
  const [websites, setWebsites] = useState<WebsiteProject[]>([])
  const [loaded, setLoaded] = useState(false)
  const [saveError, setSaveError] = useState('')
  const [editing, setEditing] = useState<{ type: 'photo' | 'video' | 'design' | 'content' | 'website'; id: string } | null>(null)

  // Load from Firestore on mount
  useEffect(() => {
    getProjects().then(data => {
      if (!data) return
      if (data.photos) setPhotos(data.photos)
      if (data.videos) setVideos(data.videos)
      if (data.designs) setDesigns(data.designs)
      if (data.content) setContents(data.content)
      if (data.websites) setWebsites(data.websites)
    }).catch(() => {}).finally(() => setLoaded(true))
  }, [])

  useEffect(() => {
    if (!loaded) return
    saveProjects({ photos, videos, designs, content: contents, websites })
      .then(() => setSaveError(''))
      .catch(err => {
        console.error(err)
        setSaveError(t.admin.saveFailed)
      })
  }, [photos, videos, designs, contents, websites, loaded])

  /* ── FOTO & VIDEO FORM ── */
  const [fvType, setFvType] = useState<'foto' | 'video'>('foto')
  const [fvTitle, setFvTitle] = useState('')
  const [fvCategory, setFvCategory] = useState('Dokumentasi')
  const [fvSrc, setFvSrc] = useState('')
  const [fvAspect, setFvAspect] = useState<'tall' | 'square' | 'wide' | 'portrait'>('portrait')
  const [fvDuration, setFvDuration] = useState('02:00')
  const [fvVideoUrl, setFvVideoUrl] = useState('')
  const [fvDesc, setFvDesc] = useState('')

  const photoCats = ['Dokumentasi', 'Portrait', 'Event', 'Street', 'Nature', 'Lifestyle']
  const videoCats = ['Aftermovie', 'Cinematic', 'Commercial', 'Dokumenter', 'Teaser', 'Company Profile']

  const [uploading, setUploading] = useState(false)

  const handleFvFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return
    setUploading(true)
    try {
      const dataUrl = await compressImage(file)
      setFvSrc(dataUrl)
    } catch (err: any) {
      alert(t.admin.alertImgFailed + err.message)
    } finally {
      e.target.value = ''
      setUploading(false)
    }
  }

  const startEditPhoto = (p: PhotoItem) => {
    setEditing({ type: 'photo', id: p.id })
    setFvType('foto')
    setFvTitle(p.title)
    setFvCategory(p.category)
    setFvSrc(p.src)
    setFvAspect(p.aspect || 'portrait')
    setFvDesc(p.description || '')
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  const startEditVideo = (v: VideoItem) => {
    setEditing({ type: 'video', id: v.id })
    setFvType('video')
    setFvTitle(v.title)
    setFvCategory(v.category)
    setFvSrc(v.thumbnail)
    setFvDuration(v.duration)
    setFvVideoUrl(v.videoUrl)
    setFvDesc(v.description || '')
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  const cancelEdit = () => {
    setEditing(null)
    setFvTitle(''); setFvSrc(''); setFvVideoUrl(''); setFvDesc('')
  }

  const handleFvSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (fvType === 'foto') {
      if (!fvTitle || !fvSrc) { alert(t.admin.alertTitleImg); return }
      if (editing?.type === 'photo') {
        setPhotos(photos.map(p => p.id === editing.id ? { ...p, title: fvTitle, category: fvCategory, src: fvSrc, description: fvDesc, aspect: fvAspect } : p))
        cancelEdit()
        return
      }
      setPhotos([{ id: 'p_' + Date.now(), title: fvTitle, category: fvCategory, src: fvSrc, date: new Date().getFullYear().toString(), description: fvDesc, aspect: fvAspect }, ...photos])
      setFvTitle(''); setFvSrc(''); setFvDesc('')
    } else {
      if (!fvTitle || !fvVideoUrl) { alert(t.admin.alertTitleVideo); return }
      const thumb = fvSrc || getThumbnail(fvVideoUrl)
      if (editing?.type === 'video') {
        setVideos(videos.map(v => v.id === editing.id ? { ...v, title: fvTitle, category: fvCategory, duration: fvDuration, thumbnail: thumb, videoUrl: fvVideoUrl, description: fvDesc } : v))
        cancelEdit()
        return
      }
      setVideos([{ id: 'v_' + Date.now(), title: fvTitle, category: fvCategory, duration: fvDuration, thumbnail: thumb, videoUrl: fvVideoUrl, description: fvDesc }, ...videos])
      setFvTitle(''); setFvSrc(''); setFvVideoUrl(''); setFvDesc('')
    }
  }

  /* ── DESAIN & CONTENT FORM ── */
  const [dcType, setDcType] = useState<ContentType>('design')
  const [dTitle, setDTitle] = useState('')
  const [dCat, setDCat] = useState('Branding')
  const [dImg, setDImg] = useState('')
  const [dDesc, setDDesc] = useState('')
  const [dInstagramUrl, setDInstagramUrl] = useState('')
  const contentCats = ['Social Media', 'Instagram Feed', 'Konten Edukasi', 'Konten Promosi', 'Carousel', 'Story']

  const handleDFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return
    setUploading(true)
    try {
      const dataUrl = await compressImage(file)
      setDImg(dataUrl)
    } catch (err: any) {
      alert(t.admin.alertImgFailed + err.message)
    } finally {
      e.target.value = ''
      setUploading(false)
    }
  }

  const startEditDesign = (d: DesignProject) => {
    setEditing({ type: 'design', id: d.id })
    setDcType('design')
    setDTitle(d.title)
    setDCat(d.cat)
    setDImg(d.img)
    setDDesc(d.desc)
    setDInstagramUrl(d.instagramUrl || '')
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  const startEditContent = (c: DesignProject) => {
    setEditing({ type: 'content', id: c.id })
    setDcType('content')
    setDTitle(c.title)
    setDCat(c.cat)
    setDImg(c.img)
    setDDesc(c.desc)
    setDInstagramUrl(c.instagramUrl || '')
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  const cancelEditDesign = () => {
    setEditing(null)
    setDTitle(''); setDImg(''); setDDesc(''); setDInstagramUrl('')
  }

  const handleDSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (dcType === 'design' && !dImg) { alert(t.admin.alertDesignImg); return }
    if (dcType === 'content' && !dTitle) { alert(t.admin.alertTitleImg); return }
    const data = { title: dTitle, cat: dCat, img: dImg, desc: dDesc, instagramUrl: dInstagramUrl }
    if (dcType === 'design') {
      if (editing?.type === 'design') {
        setDesigns(designs.map(d => d.id === editing.id ? { ...d, ...data, id: d.id } : d))
        cancelEditDesign()
        return
      }
      setDesigns([...designs, { id: 'd_' + Date.now(), ...data }])
    } else {
      if (editing?.type === 'content') {
        setContents(contents.map(c => c.id === editing.id ? { ...c, ...data, id: c.id } : c))
        cancelEditDesign()
        return
      }
      setContents([{ id: 'c_' + Date.now(), ...data }, ...contents])
    }
    setDTitle(''); setDImg(''); setDDesc(''); setDInstagramUrl('')
    setDCat(dcType === 'design' ? 'Branding' : 'Social Media')
  }

  /* ── WEBSITE FORM ── */
  const [wTitle, setWTitle] = useState('')
  const [wCat, setWCat] = useState('Web Development')
  const [wImg, setWImg] = useState('')
  const [wYear, setWYear] = useState('')
  const [wDesc, setWDesc] = useState('')
  const wCats = ['Web Development', 'UI/UX Design', 'Frontend', 'Full Stack', 'Mobile']

  const handleWFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return
    setUploading(true)
    try {
      const dataUrl = await compressImage(file)
      setWImg(dataUrl)
    } catch (err: any) {
      alert(t.admin.alertImgFailed + err.message)
    } finally {
      e.target.value = ''
      setUploading(false)
    }
  }

  const startEditWebsite = (w: WebsiteProject) => {
    setEditing({ type: 'website', id: w.id })
    setWTitle(w.title)
    setWCat(w.cat)
    setWImg(w.img)
    setWYear(w.year || '')
    setWDesc(w.desc)
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  const cancelEditWebsite = () => {
    setEditing(null)
    setWTitle(''); setWImg(''); setWYear(''); setWDesc('')
  }

  const handleWSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (!wTitle || !wImg) { alert(t.admin.alertTitleImg); return }
    if (editing?.type === 'website') {
      setWebsites(websites.map(w => w.id === editing.id ? { ...w, title: wTitle, cat: wCat, img: wImg, year: wYear, desc: wDesc } : w))
      cancelEditWebsite()
      return
    }
    setWebsites([{ id: 'w_' + Date.now(), title: wTitle, cat: wCat, img: wImg, year: wYear, desc: wDesc }, ...websites])
    setWTitle(''); setWImg(''); setWYear(''); setWDesc('')
  }

  /* ── GLOBAL ACTIONS ── */
  const handleExportAll = () => {
    const data = { photos, videos, designs, content: contents, websites }
    const a = document.createElement('a')
    a.href = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify(data, null, 2))
    a.download = "portfolio_all_projects.json"
    a.click()
  }

  const handleImportJSON = () => {
    const input = document.createElement('input')
    input.type = 'file'
    input.accept = '.json'
    input.onchange = (e: any) => {
      const file = e.target.files?.[0]
      if (!file) return
      const reader = new FileReader()
      reader.onload = () => {
        try {
          const data = JSON.parse(reader.result as string)
          if (data.photos) setPhotos(data.photos)
          if (data.videos) setVideos(data.videos)
          if (data.designs) setDesigns(data.designs)
          if (data.content) setContents(data.content)
          if (data.websites) setWebsites(data.websites)
          alert(t.admin.alertImportOk)
        } catch { alert(t.admin.alertImportBad) }
      }
      reader.readAsText(file)
    }
    input.click()
  }

  const handleResetAll = () => {
    if (!confirm(t.admin.confirmReset)) return
    setPhotos([]); setVideos([])
    setDesigns([]); setContents([])
    setWebsites([])
  }

  if (locked) {
    return (
      <div className="admin-lock-screen">
        <div className="admin-lock-card">
          <h1 className="admin-lock-title">{t.admin.title}</h1>
          <p className="admin-lock-sub">{t.admin.lockSub}</p>
          <form onSubmit={handleLogin} className="admin-lock-form">
            <input
              type="password"
              placeholder={t.admin.password}
              value={password}
              onChange={e => setPassword(e.target.value)}
              className="admin-lock-input"
              autoFocus
            />
            {pwError && <p className="admin-lock-error">{pwError}</p>}
            <button type="submit" className="admin-lock-btn">{t.admin.open}</button>
          </form>
          <button className="admin-lock-back" onClick={onBack}>{t.admin.backHome}</button>
        </div>
      </div>
    )
  }

  return (
    <div className="admin-dashboard">
      <div className="admin-header">
        <div className="admin-header-left">
          <button className="admin-nav-back" onClick={onBack}>{t.admin.home}</button>
          <h1 className="admin-title">{t.admin.title}</h1>
        </div>
        <div className="admin-header-right">
          <LanguageToggle />
          <button className="admin-logout-btn" onClick={handleLogout}>{t.admin.logout}</button>
        </div>
      </div>

      {saveError && <div className="admin-save-error" role="alert">{saveError}</div>}

      <div className="admin-tabs">
        {(['foto-video', 'desain', 'website'] as AdminTab[]).map(tab => (
          <button key={tab} className={`admin-tab ${activeTab === tab ? 'active' : ''}`} onClick={() => setActiveTab(tab)}>
            {tab === 'foto-video' ? t.admin.tabFotoVideo : tab === 'desain' ? t.admin.tabDesain : t.admin.tabWebsite}
          </button>
        ))}
        <button className="admin-tab export-tab" onClick={handleExportAll}>{t.admin.exportAll}</button>
        <button className="admin-tab import-tab" onClick={handleImportJSON}>{t.admin.importJson}</button>
        <button className="admin-tab reset-tab" onClick={handleResetAll}>{t.admin.reset}</button>
      </div>

      <div className="admin-content">
        {/* ── FOTO & VIDEO ── */}
        {activeTab === 'foto-video' && (
          <div className="admin-section">
            <form onSubmit={handleFvSubmit} className="admin-form">
              <div className="admin-form-row">
                <div className="admin-form-group">
                  <label>{t.admin.type}</label>
                  <div className="admin-type-group">
                    <button type="button" className={`admin-type-btn ${fvType === 'foto' ? 'active' : ''}`} onClick={() => { setFvType('foto'); setFvCategory('Dokumentasi') }}>{t.admin.foto}</button>
                    <button type="button" className={`admin-type-btn ${fvType === 'video' ? 'active' : ''}`} onClick={() => { setFvType('video'); setFvCategory('Aftermovie') }}>{t.admin.video}</button>
                  </div>
                </div>
                <div className="admin-form-group">
                  <label>{t.admin.category}</label>
                  <select value={fvCategory} onChange={e => setFvCategory(e.target.value)}>
                    {(fvType === 'foto' ? photoCats : videoCats).map(c => <option key={c}>{c}</option>)}
                  </select>
                </div>
              </div>
              <div className="admin-form-group">
                <label>{t.admin.titleField}</label>
                <input type="text" required placeholder={t.admin.titlePlaceholder} value={fvTitle} onChange={e => setFvTitle(e.target.value)} />
              </div>
              {fvType === 'foto' ? (
                <>
                  <div className="admin-form-group">
                    <label>{t.admin.image}</label>
                    <input type="file" accept="image/*" onChange={handleFvFile} />
                    <input type="text" placeholder={t.admin.orUrl} value={fvSrc} onChange={e => setFvSrc(e.target.value)} style={{ marginTop: 8 }} />
                    {fvSrc && <img src={fvSrc} alt="preview" className="admin-preview" />}
                  </div>
                  <div className="admin-form-group">
                    <label>{t.admin.aspect}</label>
                    <select value={fvAspect} onChange={e => setFvAspect(e.target.value as any)}>
                      <option value="tall">Tall (3:4)</option>
                      <option value="portrait">Portrait</option>
                      <option value="square">Square (1:1)</option>
                      <option value="wide">Wide</option>
                    </select>
                  </div>
                </>
              ) : (
                <>
                  <div className="admin-form-row">
                    <div className="admin-form-group">
                      <label>{t.admin.videoUrl}</label>
                      <input type="text" required placeholder="https://youtube.com/... atau https://...mp4" value={fvVideoUrl} onChange={e => setFvVideoUrl(e.target.value)} />
                    </div>
                    <div className="admin-form-group">
                      <label>{t.admin.duration}</label>
                      <input type="text" placeholder="02:30" value={fvDuration} onChange={e => setFvDuration(e.target.value)} />
                    </div>
                  </div>
                  <div className="admin-form-group">
                    <label>{t.admin.cover}</label>
                    <input type="file" accept="image/*" onChange={handleFvFile} />
                    <input type="text" placeholder={t.admin.orCoverUrl} value={fvSrc} onChange={e => setFvSrc(e.target.value)} style={{ marginTop: 8 }} />
                    {fvSrc && <img src={fvSrc} alt="preview" className="admin-preview" />}
                  </div>
                </>
              )}
              <div className="admin-form-group">
                <label>{t.admin.desc}</label>
                <textarea rows={3} placeholder={t.admin.descPlaceholder} value={fvDesc} onChange={e => setFvDesc(e.target.value)} />
              </div>
              <div className="admin-form-actions">
                {editing && (editing.type === 'photo' || editing.type === 'video') && (
                  <button type="button" className="admin-cancel" onClick={cancelEdit}>{t.admin.cancelEdit}</button>
                )}
                <button type="submit" className="admin-submit" disabled={uploading}>{uploading ? t.admin.processing : editing ? t.admin.saveChanges : t.admin.addProject}</button>
              </div>
            </form>

            <div className="admin-list">
              <h3>{t.admin.photos} ({photos.length})</h3>
              <div className="admin-items">
                {photos.map(p => (
                  <div key={p.id} className="admin-item">
                    <img src={p.src} alt={p.title} />
                    <div><strong>{p.title}</strong><span>{p.category}</span></div>
                    <button className="admin-edit-btn" onClick={() => startEditPhoto(p)}>{t.admin.edit}</button>
                    <button onClick={() => setPhotos(photos.filter(x => x.id !== p.id))}>{t.admin.delete}</button>
                  </div>
                ))}
              </div>
              <h3>{t.admin.videos} ({videos.length})</h3>
              <div className="admin-items">
                {videos.map(v => (
                  <div key={v.id} className="admin-item">
                    <img src={v.thumbnail} alt={v.title} />
                    <div><strong>{v.title}</strong><span>{v.category} ({v.duration})</span></div>
                    <button className="admin-edit-btn" onClick={() => startEditVideo(v)}>{t.admin.edit}</button>
                    <button onClick={() => setVideos(videos.filter(x => x.id !== v.id))}>{t.admin.delete}</button>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* ── DESAIN & CONTENT ── */}
        {activeTab === 'desain' && (
          <div className="admin-section">
            <form onSubmit={handleDSubmit} className="admin-form">
              <div className="admin-form-group">
                <label>{t.admin.type}</label>
                <div className="admin-type-group">
                  <button type="button" className={`admin-type-btn ${dcType === 'design' ? 'active' : ''}`} onClick={() => { setDcType('design'); setDCat('Branding'); setEditing(null) }}>🎨 {t.dc.design}</button>
                  <button type="button" className={`admin-type-btn ${dcType === 'content' ? 'active' : ''}`} onClick={() => { setDcType('content'); setDCat('Social Media'); setEditing(null) }}>📱 {t.dc.content}</button>
                </div>
              </div>
              {dcType === 'content' && (
                <>
                  <div className="admin-form-group">
                    <label>{t.admin.titleField}</label>
                    <input type="text" required placeholder={t.admin.titlePlaceholder} value={dTitle} onChange={e => setDTitle(e.target.value)} />
                  </div>
                  <div className="admin-form-group">
                    <label>{t.admin.category}</label>
                    <select value={dCat} onChange={e => setDCat(e.target.value)}>
                      {contentCats.map(c => <option key={c}>{c}</option>)}
                    </select>
                  </div>
                </>
              )}
              <div className="admin-form-group">
                <label>{t.admin.image} {dcType === 'content' && <em className="admin-opt">(opsional)</em>}</label>
                <input type="file" accept="image/*" onChange={handleDFile} />
                <input type="text" placeholder={t.admin.orUrl} value={dImg} onChange={e => setDImg(e.target.value)} style={{ marginTop: 8 }} />
                {dImg && <img src={dImg} alt="preview" className="admin-preview" />}
              </div>
              {dcType === 'content' && (
                <>
                  <div className="admin-form-group">
                    <label>{t.admin.desc}</label>
                    <textarea rows={3} placeholder={t.admin.descPlaceholder} value={dDesc} onChange={e => setDDesc(e.target.value)} />
                  </div>
                  <div className="admin-form-group">
                    <label>Instagram URL <em className="admin-opt">(opsional)</em></label>
                    <input type="text" placeholder="https://www.instagram.com/p/..." value={dInstagramUrl} onChange={e => setDInstagramUrl(e.target.value)} />
                    {dInstagramUrl && !getInstagramShortcode(dInstagramUrl) && <p className="admin-error-text">URL Instagram tidak valid, gunakan format: https://www.instagram.com/p/{'{shortcode}'}/</p>}
                  </div>
                </>
              )}
              <div className="admin-form-actions">
                {(editing?.type === 'design' || editing?.type === 'content') && (
                  <button type="button" className="admin-cancel" onClick={cancelEditDesign}>{t.admin.cancelEdit}</button>
                )}
                <button type="submit" className="admin-submit" disabled={uploading}>{uploading ? t.admin.processing : (editing?.type === 'design' || editing?.type === 'content') ? t.admin.saveChanges : t.admin.addProject}</button>
              </div>
            </form>

            <div className="admin-list">
              <h3>{t.dc.design} ({designs.length})</h3>
              <div className="admin-items">
                {designs.map(d => (
                  <div key={d.id} className="admin-item">
                    <img src={d.img} alt={d.title || 'Desain'} />
                    <div><strong>{d.title || 'Desain'}</strong><span>{d.cat || 'Design'}</span></div>
                    <button className="admin-edit-btn" onClick={() => startEditDesign(d)}>{t.admin.edit}</button>
                    <button onClick={() => setDesigns(designs.filter(x => x.id !== d.id))}>{t.admin.delete}</button>
                  </div>
                ))}
              </div>
              <h3>{t.dc.content} ({contents.length})</h3>
              <div className="admin-items">
                {contents.map(c => (
                  <div key={c.id} className="admin-item">
                    <img src={c.img} alt={c.title} />
                    <div><strong>{c.title}</strong><span>{c.cat}</span></div>
                    <button className="admin-edit-btn" onClick={() => startEditContent(c)}>{t.admin.edit}</button>
                    <button onClick={() => setContents(contents.filter(x => x.id !== c.id))}>{t.admin.delete}</button>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* ── WEBSITE ── */}
        {activeTab === 'website' && (
          <div className="admin-section">
            <form onSubmit={handleWSubmit} className="admin-form">
              <div className="admin-form-group">
                <label>{t.admin.titleField}</label>
                <input type="text" required placeholder={t.admin.titlePlaceholder} value={wTitle} onChange={e => setWTitle(e.target.value)} />
              </div>
              <div className="admin-form-group">
                <label>{t.admin.category}</label>
                <select value={wCat} onChange={e => setWCat(e.target.value)}>
                  {wCats.map(c => <option key={c}>{c}</option>)}
                </select>
              </div>
              <div className="admin-form-group">
                <label>{t.admin.year}</label>
                <input type="text" placeholder={t.admin.yearPlaceholder} value={wYear} onChange={e => setWYear(e.target.value)} />
              </div>
              <div className="admin-form-group">
                <label>{t.admin.image}</label>
                <input type="file" accept="image/*" onChange={handleWFile} />
                <input type="text" placeholder={t.admin.orUrl} value={wImg} onChange={e => setWImg(e.target.value)} style={{ marginTop: 8 }} />
                {wImg && <img src={wImg} alt="preview" className="admin-preview" />}
              </div>
              <div className="admin-form-group">
                <label>{t.admin.desc}</label>
                <textarea rows={3} placeholder={t.admin.descPlaceholder} value={wDesc} onChange={e => setWDesc(e.target.value)} />
              </div>
              <div className="admin-form-actions">
                {editing?.type === 'website' && (
                  <button type="button" className="admin-cancel" onClick={cancelEditWebsite}>{t.admin.cancelEdit}</button>
                )}
                <button type="submit" className="admin-submit" disabled={uploading}>{uploading ? t.admin.processing : editing?.type === 'website' ? t.admin.saveChanges : t.admin.addProject}</button>
              </div>
            </form>

            <div className="admin-list">
              <h3>{t.admin.website} ({websites.length})</h3>
              <div className="admin-items">
                {websites.map(w => (
                  <div key={w.id} className="admin-item">
                    <img src={w.img} alt={w.title} />
                    <div><strong>{w.title}</strong><span>{w.cat}{w.year ? ` · ${w.year}` : ''}</span></div>
                    <button className="admin-edit-btn" onClick={() => startEditWebsite(w)}>{t.admin.edit}</button>
                    <button onClick={() => setWebsites(websites.filter(x => x.id !== w.id))}>{t.admin.delete}</button>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
