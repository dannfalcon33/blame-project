import { HudButton } from '../HudButton'
import { useLanguage } from '../../i18n'
import styles from './HeroCore.module.css'

export interface HeroCoreProps {
  onEnterSphere?: () => void
  onWatchTrailer?: () => void
}

function renderAlphabetChars(text: string, lineKey: string) {
  return text.split('').map((char, idx) => {
    if (char === ' ') {
      return (
        <span key={`${lineKey}-sp-${idx}`} className={styles.charSpace} aria-hidden="true">
          {'\u00A0'}
        </span>
      )
    }

    return (
      <span
        key={`${lineKey}-${idx}`}
        className={styles.charCell}
        data-hud="h1-char"
        data-target-char={char}
        aria-hidden="true"
      >
        <span className={styles.charGhost}>{char}</span>
        <span className={styles.charLive} data-hud="h1-char-live">
          A
        </span>
      </span>
    )
  })
}

export function HeroCore({ onEnterSphere, onWatchTrailer }: HeroCoreProps) {
  const { t } = useLanguage()
  const { hero } = t
  const fullHeadline = `${hero.headlineTop} ${hero.headlineMid} ${hero.headlineAccent}`

  return (
    <div className={styles.heroCore}>
      <div className={styles.copyBlock} data-hud="hero-copy">
        <h2 className={styles.eyebrow} data-hud="hero-h2">
          {hero.eyebrow}
        </h2>

        <h1 className={styles.headline} aria-label={fullHeadline} data-hud="hero-h1">
          <span className={styles.headlineLine}>
            {renderAlphabetChars(hero.headlineTop, 'top')}
          </span>
          <span className={styles.headlineLine}>
            {renderAlphabetChars(hero.headlineMid, 'mid')}
          </span>
          <span className={styles.headlineAccent}>
            {renderAlphabetChars(hero.headlineAccent, 'acc')}
          </span>
        </h1>

        <div className={styles.descriptionWrap} data-hud="hero-p">
          {/* Capa fantasma invisible para mantener altura exacta sin saltos de layout al tipear */}
          <p className={styles.descriptionGhost} aria-hidden="true">
            {hero.description}
          </p>
          <p className={styles.descriptionLive} aria-label={hero.description}>
            <span data-hud="hero-p-text" />
            <span className={styles.caret} data-hud="hero-p-caret" aria-hidden="true" />
          </p>
        </div>
      </div>

      <div className={styles.ctaGroup} data-hud="cta-group">
        <div className={styles.ctaItem} data-hud="cta-item">
          <HudButton
            label={hero.primaryCta}
            icon="reticle"
            showArrow
            onClick={onEnterSphere}
          />
        </div>
        <div className={styles.ctaItem} data-hud="cta-item">
          <HudButton
            label={hero.secondaryCta}
            icon="play"
            onClick={onWatchTrailer}
          />
        </div>
      </div>
    </div>
  )
}
