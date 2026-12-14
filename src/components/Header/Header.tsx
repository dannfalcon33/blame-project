import { useEffect, useRef } from 'react'
import { BlameEmblem } from '../BlameEmblem'
import { useLanguage } from '../../i18n'
import styles from './Header.module.css'

const LAT_AXES = ['N', 'S'] as const
const LON_AXES = ['E', 'W'] as const
const INITIAL_SYNTHETIC_COORDS = '418.9024°N 732.1648°E'

/**
 * Genera coordenadas sintéticas (fuera de rangos terrestres reales)
 * para simular el sistema espacial cambiante de la Megaestructura / Red Esfera.
 */
function generateSyntheticCoords(): string {
  const coordA = (100 + Math.random() * 889.9999).toFixed(4)
  const coordB = (100 + Math.random() * 889.9999).toFixed(4)
  const axisA = LAT_AXES[Math.floor(Math.random() * LAT_AXES.length)]
  const axisB = LON_AXES[Math.floor(Math.random() * LON_AXES.length)]
  return `${coordA}°${axisA} ${coordB}°${axisB}`
}

export interface HeaderProps {
  isMobileMenuOpen?: boolean
  onToggleMobileMenu?: () => void
}

export function Header({
  isMobileMenuOpen = false,
  onToggleMobileMenu,
}: HeaderProps) {
  const { t } = useLanguage()
  const coordsRef = useRef<HTMLSpanElement | null>(null)

  // Actualización directa por ref (0 re-renders de React en todo el Header)
  useEffect(() => {
    const el = coordsRef.current
    if (!el) return

    const prefersReducedMotion = window.matchMedia(
      '(prefers-reduced-motion: reduce)',
    ).matches
    if (prefersReducedMotion) return

    let current = INITIAL_SYNTHETIC_COORDS
    let tickCount = 0

    const intervalId = window.setInterval(() => {
      if (document.hidden) return
      tickCount += 1

      if (tickCount % 5 === 0) {
        current = generateSyntheticCoords()
      } else {
        const match = current.match(/^(\d+\.\d+)°([NS])\s+(\d+\.\d+)°([EW])$/)
        if (!match) {
          current = generateSyntheticCoords()
        } else {
          const nextA = Math.min(
            989.9999,
            Math.max(100.0001, Number.parseFloat(match[1]) + (Math.random() - 0.5) * 3.8),
          )
          const nextB = Math.min(
            989.9999,
            Math.max(100.0001, Number.parseFloat(match[3]) + (Math.random() - 0.5) * 4.4),
          )
          current = `${nextA.toFixed(4)}°${match[2]} ${nextB.toFixed(4)}°${match[4]}`
        }
      }

      el.textContent = current
    }, 220)

    return () => window.clearInterval(intervalId)
  }, [])

  return (
    <header className={styles.header} data-hud="header">
      {/* Izquierda: corchete HUD + emblema BLAME! auténtico + subtítulo RED SPHERE */}
      <div className={styles.brandGroup}>
        <div className={styles.emblemCluster} data-hud="header-item">
          <span className={styles.leftBracket} aria-hidden="true" />
          <BlameEmblem size="header" />
        </div>

        <div className={styles.brandMetaWrap} data-hud="header-item">
          <span className={styles.divider} aria-hidden="true" />
          <div className={styles.brandMeta}>
            <span className={styles.brandTitle}>{t.header.brandTitle}</span>
            <span className={styles.brandSubtitle}>{t.header.brandSubtitle}</span>
          </div>
        </div>
      </div>

      {/* Centro despejado por regla: navegación principal trasladada al menú lateral derecho */}

      {/* Derecha: mira/radar circular roja + telemetría de coordenadas sintéticas */}
      <div className={styles.telemetryGroup}>
        <div className={styles.radarWrap} data-hud="header-item">
          <svg
            className={styles.radarReticle}
            viewBox="0 0 42 42"
            fill="none"
            aria-hidden="true"
          >
            <circle cx="21" cy="21" r="18.5" className={styles.radarOuter} />
            <circle cx="21" cy="21" r="12" className={styles.radarMid} />
            <circle cx="21" cy="21" r="5.5" className={styles.radarInner} />
            <circle cx="21" cy="21" r="2.1" className={styles.radarCore} />
            <line x1="21" y1="1" x2="21" y2="8.5" className={styles.radarAxis} />
            <line x1="21" y1="33.5" x2="21" y2="41" className={styles.radarAxis} />
            <line x1="1" y1="21" x2="8.5" y2="21" className={styles.radarAxis} />
            <line x1="33.5" y1="21" x2="41" y2="21" className={styles.radarAxis} />
          </svg>
        </div>

        <div className={styles.telemetryText} data-hud="header-item">
          <span className={styles.telemetryLabel}>{t.header.telemetryLabel}</span>
          <span ref={coordsRef} className={styles.telemetryCoords} aria-live="off">
            {INITIAL_SYNTHETIC_COORDS}
          </span>
        </div>

        {/* Botón toggle responsive (<= 1024px) ubicado al lado de la mirilla roja */}
        {onToggleMobileMenu ? (
          <button
            type="button"
            className={`${styles.menuToggle} ${
              isMobileMenuOpen ? styles.menuToggleOpen : ''
            }`}
            data-hud="header-item"
            aria-expanded={isMobileMenuOpen}
            aria-controls="mobile-fullscreen-nav"
            aria-label={
              isMobileMenuOpen ? t.header.menuCloseAria : t.header.menuOpenAria
            }
            onClick={onToggleMobileMenu}
          >
            <span className={styles.toggleBar} aria-hidden="true" />
            <span className={styles.toggleBar} aria-hidden="true" />
            <span className={styles.toggleBar} aria-hidden="true" />
          </button>
        ) : null}
      </div>
    </header>
  )
}
