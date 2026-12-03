import { doc, getDoc, setDoc } from 'firebase/firestore'
import { db } from './config'

const COLLECTION = 'portfolio'
// Dokumen lama: semua data (termasuk gambar base64) di satu dokumen.
// Akibatnya cepat menembus batas 1 MB Firestore dan penyimpanan gagal.
const LEGACY_DOC_ID = 'data'

// Satu dokumen per kategori supaya batas 1 MB tidak cepat tercapai.
const CATEGORY_DOC_IDS = {
  photos: 'photos',
  videos: 'videos',
  designs: 'designs',
  content: 'content',
  websites: 'websites',
} as const

type Category = keyof typeof CATEGORY_DOC_IDS

export interface ProjectData {
  photos: any[]
  videos: any[]
  designs: any[]
  content: any[]
  websites: any[]
}

const CATEGORIES = Object.keys(CATEGORY_DOC_IDS) as Category[]

const emptyProjects = (): ProjectData => ({
  photos: [],
  videos: [],
  designs: [],
  content: [],
  websites: [],
})

// Cache isi dokumen yang terakhir dibaca/ditulis. Dipakai agar saveProjects
// hanya menulis kategori yang benar-benar berubah.
let savedSnapshot: Record<Category, string> | null = null

function snapshotOf(data: ProjectData): Record<Category, string> {
  const snapshot = {} as Record<Category, string>
  for (const key of CATEGORIES) snapshot[key] = JSON.stringify(data[key] ?? [])
  return snapshot
}

function itemsFrom(raw: any, key: Category): any[] {
  if (!raw) return []
  // Format baru: { items: [...] }. Format lama: { [key]: [...] }.
  if (Array.isArray(raw.items)) return raw.items
  if (Array.isArray(raw[key])) return raw[key]
  return []
}

export async function getProjects(): Promise<ProjectData | null> {
  const results = await Promise.all(
    CATEGORIES.map(async key => {
      try {
        const snap = await getDoc(doc(db, COLLECTION, CATEGORY_DOC_IDS[key]))
        return { key, exists: snap.exists(), items: snap.exists() ? itemsFrom(snap.data(), key) : [] }
      } catch {
        // Misalnya Firestore Rules belum mengizinkan dokumen ini.
        return { key, exists: false, items: [] }
      }
    }),
  )

  const missing = results.some(r => !r.exists)

  let legacy: ProjectData | null = null
  if (missing) {
    try {
      const legacySnap = await getDoc(doc(db, COLLECTION, LEGACY_DOC_ID))
      if (legacySnap.exists()) legacy = legacySnap.data() as ProjectData
    } catch {
      legacy = null
    }
  }

  if (!results.some(r => r.exists) && !legacy) return null

  const data = emptyProjects()
  for (const r of results) {
    data[r.key] = r.exists ? r.items : Array.isArray(legacy?.[r.key]) ? legacy![r.key] : []
  }

  // Kalau masih ada kategori yang belum punya dokumen sendiri, paksa save
  // berikutnya menulis ulang semua kategori (migrasi dari dokumen lama).
  savedSnapshot = missing ? null : snapshotOf(data)
  return data
}

export async function saveProjects(data: ProjectData): Promise<void> {
  const snapshot = snapshotOf(data)
  const changed = CATEGORIES.filter(key => !savedSnapshot || savedSnapshot[key] !== snapshot[key])

  if (changed.length === 0) return

  await Promise.all(
    changed.map(key =>
      setDoc(doc(db, COLLECTION, CATEGORY_DOC_IDS[key]), { items: data[key] ?? [] }),
    ),
  )

  if (!savedSnapshot) savedSnapshot = {} as Record<Category, string>
  for (const key of changed) savedSnapshot[key] = snapshot[key]
}
