import { createContext, useContext, useEffect, useState, type ReactNode } from 'react'

export type Lang = 'id' | 'en'

const en = {
  nav: {
    about: 'About',
    work: 'Work',
    contact: 'Contact',
  },
  hero: {
    eyebrow: 'Visual & Digital',
    title1: 'CREATIVE',
    title2: 'MEDIA',
    title3: '& DEVELOPER',
    desc: 'From precise visual editing to functional and responsive websites, focused on delivering valuable digital work with meticulous detail.',
    btnPrimary: 'View Work',
    btnSecondary: 'Get in Touch ↗',
    downloadCV: 'Download CV',
    scroll: 'SCROLL',
    statYears: 'Years Exp.',
    statProjects: 'Projects',
    statClients: 'Clients',
    profileStatus: 'Open to Work',
    profileContact: 'Contact Me',
    profileTitle: 'Creative Designer',
  },
  about: {
    name: "Hi, I'm Dzaky Alfikri",
    text: 'An Informatics student at Jenderal Soedirman University focused on Creative Media and Digital Content Production. Experienced in multimedia content production, social media management, and visual branding development for organizations and events. Combining technical skills in technology with creativity in photography, videography, design, and UI/UX to produce relevant, engaging, and impactful content.',
    apps: [
      'Video Editing',
      'Graphic Design',
      'Photo Editing',
      'Video Production',
      'UI/UX Design',
      'Development',
      'Image Editing',
      'Project Management',
    ],
  },
  exp: {
    eyebrow: 'CAREER & EXPERIENCE',
    title: 'Comprehensive Work & Creative Experience',
    readMore: 'Read More',
    prevAria: 'Previous Slide',
    nextAria: 'Next Slide',
    closeAria: 'Close modal',
    responsibilities: 'Responsibilities & Contributions:',
    skills: 'Skills & Tools:',
  },
  work: {
    eyebrow: 'Portfolio',
    titleRow1: 'MY',
    titleRow2: 'PROJECTS',
    catFotoLabel: 'Photo & Video',
    catFotoSub: 'Photography · Videography · Video Editing',
    catDesignLabel: 'Design & Content',
    catDesignSub: 'Graphic Design · Branding · Social Media',
    catWebLabel: 'Website',
    catWebSub: 'UI/UX Design · Frontend · Development',
    ariaLabel: 'View {label} projects',
  },
  contact: {
    heading1: "Let's get",
    heading2: 'in touch',
    desc: "Have a project in mind or just want to say hi? Drop me a message and I'll get back to you.",
    name: 'Name',
    email: 'Email',
    message: 'Message',
    send: 'Send Message',
    waMessage: 'Hello, my name is {name}.\nEmail: {email}\n\n{message}',
  },
  cat: {
    projects: 'Projects',
    viewDetail: 'View Details',
    close: 'Close',
    backAria: 'Back to home',
  },
  fv: {
    foto: 'Photos',
    video: 'Videos',
    all: 'All',
    viewPhoto: 'View Photo',
    openVideo: 'Open Video',
    close: 'Close',
  },
  dc: {
    design: 'Design',
    content: 'Content',
  },
  admin: {
    title: 'Admin Panel',
    lockSub: 'Enter password to manage projects',
    password: 'Password',
    error: 'Wrong password!',
    open: 'Open Admin',
    backHome: '← Back to Home',
    home: '← Home',
    logout: 'Logout',
    tabFotoVideo: '📸 Photo & Video',
    tabDesain: '🎨 Design & Content',
    tabWebsite: '🌐 Website',
    exportAll: '📥 Export All',
    importJson: '📥 Import JSON',
    reset: '🔄 Reset',
    type: 'Type',
    foto: '📷 Photo',
    video: '🎬 Video',
    category: 'Category',
    titleField: 'Title',
    titlePlaceholder: 'Project title...',
    image: 'Image (file / URL)',
    orUrl: 'Or image URL...',
    aspect: 'Aspect Ratio (Masonry)',
    videoUrl: 'Video URL *',
    videoUrlPlaceholder: 'https://youtube.com/... atau https://...mp4',
    duration: 'Duration',
    cover: 'Cover (file / URL, optional, auto from YouTube if empty)',
    orCoverUrl: 'Or cover URL...',
    desc: 'Description',
    descPlaceholder: 'Description...',
    cancelEdit: '✕ Cancel Edit',
    processing: '⏳ Processing image...',
    saveChanges: '💾 Save Changes',
    addProject: '+ Add Project',
    edit: 'Edit',
    delete: 'Delete',
    year: 'Year',
    yearPlaceholder: 'e.g., 2026',
    alertTitleImg: 'Fill in Title and Image!',
    alertDesignImg: 'Upload the design image first!',
    alertTitleVideo: 'Fill in Title and Video URL!',
    alertImgFailed: 'Failed to process image: ',
    alertImportOk: 'Data imported successfully!',
    alertImportBad: 'Invalid JSON file!',
    saveFailed: 'Failed to save to Firebase. Check your connection and Firestore Rules.',
    confirmReset: 'Delete ALL project data?',
    photos: 'Photos',
    videos: 'Videos',
    designContent: 'Design & Content',
    website: 'Website',
  },
}

export type Translation = typeof en

const id: Translation = {
  nav: {
    about: 'Tentang',
    work: 'Karya',
    contact: 'Kontak',
  },
  hero: {
    eyebrow: 'Visual & Digital',
    title1: 'CREATIVE',
    title2: 'MEDIA',
    title3: '& DEVELOPER',
    desc: 'Dari editing visual yang presisi hingga website yang fungsional dan responsif serta fokus menghadirkan karya digital yang bernilai dengan detail yang matang.',
    btnPrimary: 'Lihat Karya',
    btnSecondary: 'Hubungi Saya ↗',
    downloadCV: 'Unduh CV',
    scroll: 'SCROLL',
    statYears: 'Tahun Pengalaman',
    statProjects: 'Proyek',
    statClients: 'Klien',
    profileStatus: 'Terbuka untuk Kerja',
    profileContact: 'Hubungi Saya',
    profileTitle: 'Desainer Kreatif',
  },
  about: {
    name: 'Halo, Saya Dzaky Alfikri',
    text: 'Mahasiswa Informatika Universitas Jenderal Soedirman dengan fokus pada Creative Media dan Digital Content Production. Berpengalaman dalam produksi konten multimedia, pengelolaan media sosial, serta pengembangan visual branding untuk organisasi dan event. Menggabungkan kemampuan teknis di bidang teknologi dengan kreativitas dalam fotografi, videografi, desain, dan UI/UX untuk menghasilkan konten yang relevan, engaging, dan berdampak.',
    apps: [
      'Edit Video',
      'Desain Grafis',
      'Edit Foto',
      'Produksi Video',
      'Desain UI/UX',
      'Pengembangan',
      'Edit Gambar',
      'Manajemen Proyek',
    ],
  },
  exp: {
    eyebrow: 'KARIR & PENGALAMAN',
    title: 'Pengalaman Kerja & Kreatif yang Komprehensif',
    readMore: 'Baca Selengkapnya',
    prevAria: 'Slide Sebelumnya',
    nextAria: 'Slide Berikutnya',
    closeAria: 'Tutup modal',
    responsibilities: 'Tanggung Jawab & Kontribusi:',
    skills: 'Keahlian & Tools:',
  },
  work: {
    eyebrow: 'Portofolio',
    titleRow1: 'KARYA',
    titleRow2: 'SAYA',
    catFotoLabel: 'Foto & Video',
    catFotoSub: 'Fotografi · Videografi · Editing Video',
    catDesignLabel: 'Desain & Content',
    catDesignSub: 'Desain Grafis · Branding · Media Sosial',
    catWebLabel: 'Website',
    catWebSub: 'Desain UI/UX · Frontend · Development',
    ariaLabel: 'Lihat proyek {label}',
  },
  contact: {
    heading1: 'Mari',
    heading2: 'Terhubung',
    desc: 'Punya proyek dalam pikiran atau sekadar ingin menyapa? Kirim pesan dan saya akan segera membalas.',
    name: 'Nama',
    email: 'Email',
    message: 'Pesan',
    send: 'Kirim Pesan',
    waMessage: 'Halo, saya {name}.\nEmail: {email}\n\n{message}',
  },
  cat: {
    projects: 'Proyek',
    viewDetail: 'Lihat Detail',
    close: 'Tutup',
    backAria: 'Kembali ke beranda',
  },
  fv: {
    foto: 'Foto',
    video: 'Video',
    all: 'Semua',
    viewPhoto: 'Lihat Foto',
    openVideo: 'Buka Video',
    close: 'Tutup',
  },
  dc: {
    design: 'Design',
    content: 'Content',
  },
  admin: {
    title: 'Admin Panel',
    lockSub: 'Masukkan password untuk mengelola proyek',
    password: 'Password',
    error: 'Password salah!',
    open: 'Buka Admin',
    backHome: '← Kembali ke Beranda',
    home: '← Beranda',
    logout: 'Logout',
    tabFotoVideo: '📸 Foto & Video',
    tabDesain: '🎨 Desain & Content',
    tabWebsite: '🌐 Website',
    exportAll: '📥 Ekspor Semua',
    importJson: '📥 Import JSON',
    reset: '🔄 Reset',
    type: 'Tipe',
    foto: '📷 Foto',
    video: '🎬 Video',
    category: 'Kategori',
    titleField: 'Judul',
    titlePlaceholder: 'Judul proyek...',
    image: 'Gambar (file / URL)',
    orUrl: 'Atau URL gambar...',
    aspect: 'Aspect Ratio (Masonry)',
    videoUrl: 'URL Video *',
    videoUrlPlaceholder: 'https://youtube.com/... atau https://...mp4',
    duration: 'Durasi',
    cover: 'Cover (file / URL, opsional, otomatis dari YouTube jika kosong)',
    orCoverUrl: 'Atau URL cover...',
    desc: 'Deskripsi',
    descPlaceholder: 'Deskripsi...',
    cancelEdit: '✕ Batal Edit',
    processing: '⏳ Memproses gambar...',
    saveChanges: '💾 Simpan Perubahan',
    addProject: '+ Tambah Proyek',
    edit: 'Edit',
    delete: 'Hapus',
    year: 'Tahun',
    yearPlaceholder: 'contoh: 2026',
    alertTitleImg: 'Isi Judul dan Gambar!',
    alertDesignImg: 'Upload gambar desain terlebih dahulu!',
    alertTitleVideo: 'Isi Judul dan URL Video!',
    alertImgFailed: 'Gagal memproses gambar: ',
    alertImportOk: 'Data berhasil diimport!',
    alertImportBad: 'File JSON tidak valid!',
    saveFailed: 'Gagal menyimpan ke Firebase. Periksa koneksi dan Firestore Rules.',
    confirmReset: 'Hapus SEMUA data proyek?',
    photos: 'Foto',
    videos: 'Video',
    designContent: 'Desain & Content',
    website: 'Website',
  },
}

export const translations = { id, en }

export interface LanguageContextValue {
  lang: Lang
  setLang: (l: Lang) => void
  t: Translation
}

const LanguageContext = createContext<LanguageContextValue>({
  lang: 'en',
  setLang: () => {},
  t: en,
})

export function LanguageProvider({ children }: { children: ReactNode }) {
  const [lang, setLang] = useState<Lang>(() => {
    try {
      const saved = localStorage.getItem('portfolio-lang')
      return saved === 'en' || saved === 'id' ? saved : 'en'
    } catch {
      return 'en'
    }
  })

  useEffect(() => {
    try {
      localStorage.setItem('portfolio-lang', lang)
    } catch {}
    document.documentElement.lang = lang
  }, [lang])

  return (
    <LanguageContext.Provider value={{ lang, setLang, t: translations[lang] }}>
      {children}
    </LanguageContext.Provider>
  )
}

export function useLanguage() {
  return useContext(LanguageContext)
}
