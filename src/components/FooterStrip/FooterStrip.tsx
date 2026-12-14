import { BlameEmblem } from '../BlameEmblem'
import { HERO_CONTENT, type LanguageCode } from '../../data/heroData'
import { useLanguage } from '../../i18n'
import styles from './FooterStrip.module.css'

export interface FooterStripProps {
  language: LanguageCode
  onSelectLanguage: (lang: LanguageCode) => void
}

export function FooterStrip({ language, onSelectLanguage }: FooterStripProps) {
  const { t } = useLanguage()
  const { languages } = HERO_CONTENT.footer

  return (
    <footer className={styles.footer} data-hud="footer">
      <div className={styles.left}>
        <BlameEmblem size="footer" />
        <span className={styles.divider} aria-hidden="true" />
        <p className={styles.credits}>
          <span>{t.footer.portalLabel}</span>
          <span className={styles.slashes} aria-hidden="true">//</span>
          <span>{t.footer.credit}</span>
        </p>
      </div>

      <div className={styles.right}>
        <div
          className={styles.languageGroup}
          role="group"
          aria-label={t.footer.languageAria}
        >
          <span className={styles.langLabel}>{t.footer.languageLabel}</span>
          {languages.map((lang) => {
            const isActive = lang === language
            return (
              <button
                key={lang}
                type="button"
                className={`${styles.langBtn} ${isActive ? styles.langActive : ''}`}
                aria-pressed={isActive}
                onClick={() => onSelectLanguage(lang)}
              >
                {lang}
              </button>
            )
          })}
        </div>

        <span className={styles.divider} aria-hidden="true" />

        <div className={styles.socials} aria-label={t.footer.socialsAria}>
          <a href="#x" className={styles.socialLink} aria-label="X">
            <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
              <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
            </svg>
          </a>
          <a href="#youtube" className={styles.socialLink} aria-label="YouTube">
            <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
              <path d="M23.5 6.2a3.01 3.01 0 0 0-2.12-2.13C19.5 3.55 12 3.55 12 3.55s-7.5 0-9.38.52A3.01 3.01 0 0 0 .5 6.2 31.4 31.4 0 0 0 0 12a31.4 31.4 0 0 0 .5 5.8 3.01 3.01 0 0 0 2.12 2.13c1.88.52 9.38.52 9.38.52s7.5 0 9.38-.52a3.01 3.01 0 0 0 2.12-2.13A31.4 31.4 0 0 0 24 12a31.4 31.4 0 0 0-.5-5.8ZM9.6 15.6V8.4l6.28 3.6-6.28 3.6Z" />
            </svg>
          </a>
          <a href="#discord" className={styles.socialLink} aria-label="Discord">
            <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
              <path d="M20.32 4.37A19.8 19.8 0 0 0 15.42 2.8a.07.07 0 0 0-.08.04c-.21.38-.45.87-.61 1.26a18.3 18.3 0 0 0-5.46 0 12.6 12.6 0 0 0-.62-1.26.08.08 0 0 0-.08-.04A19.7 19.7 0 0 0 3.68 4.37a.07.07 0 0 0-.03.03C.53 9.05-.32 13.58.1 18.06a.08.08 0 0 0 .03.06 19.9 19.9 0 0 0 6 3.03.08.08 0 0 0 .08-.03c.46-.63.87-1.3 1.23-2a.08.08 0 0 0-.04-.11 13.1 13.1 0 0 1-1.87-.9.08.08 0 0 1-.01-.13c.13-.09.25-.19.37-.29a.08.08 0 0 1 .08-.01c3.93 1.8 8.18 1.8 12.06 0a.08.08 0 0 1 .08.01c.12.1.24.2.37.29a.08.08 0 0 1-.01.13c-.6.35-1.22.65-1.87.9a.08.08 0 0 0-.04.11c.36.7.77 1.37 1.23 2a.08.08 0 0 0 .08.03 19.8 19.8 0 0 0 6.01-3.03.08.08 0 0 0 .03-.05c.5-5.18-.84-9.68-3.55-13.66a.06.06 0 0 0-.03-.03ZM8.02 15.33c-1.18 0-2.16-1.08-2.16-2.42 0-1.33.96-2.42 2.16-2.42 1.21 0 2.18 1.1 2.16 2.42 0 1.34-.96 2.42-2.16 2.42Zm7.97 0c-1.18 0-2.16-1.08-2.16-2.42 0-1.33.96-2.42 2.16-2.42 1.21 0 2.18 1.1 2.16 2.42 0 1.34-.95 2.42-2.16 2.42Z" />
            </svg>
          </a>
        </div>
      </div>
    </footer>
  )
}
