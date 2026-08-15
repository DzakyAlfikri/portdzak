import { useLanguage } from '../i18n'
import './LanguageToggle.css'

export default function LanguageToggle({ className = '' }: { className?: string }) {
  const { lang, setLang } = useLanguage()

  return (
    <div className={`lang-toggle ${className}`.trim()} role="group" aria-label="Language">
      <button
        type="button"
        className={`lang-toggle-btn ${lang === 'id' ? 'active' : ''}`}
        onClick={() => setLang('id')}
        aria-pressed={lang === 'id'}
      >
        ID
      </button>
      <button
        type="button"
        className={`lang-toggle-btn ${lang === 'en' ? 'active' : ''}`}
        onClick={() => setLang('en')}
        aria-pressed={lang === 'en'}
      >
        EN
      </button>
    </div>
  )
}
