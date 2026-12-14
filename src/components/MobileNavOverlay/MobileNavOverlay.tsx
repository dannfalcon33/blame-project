import { useCallback, useEffect, useRef } from 'react'
import { createPortal } from 'react-dom'
import gsap from 'gsap'
import { useGSAP } from '@gsap/react'
import { BlameEmblem } from '../BlameEmblem'
import { createTvTuneTimeline } from '../../animations/hudChoreography'
import { HERO_CONTENT, type LanguageCode } from '../../data/heroData'
import type { SceneId } from '../../data/mediaSlots'
import { useLanguage } from '../../i18n'
import styles from './MobileNavOverlay.module.css'

gsap.registerPlugin(useGSAP)

export interface MobileNavOverlayProps {
  isOpen: boolean
  activeScene: SceneId
  onSelectScene: (sceneId: SceneId) => void
  onClose: () => void
}

/**
 * Menú de navegación desplegable a pantalla completa (100% viewport) para responsive (<= 1024px):
 * - Reemplaza al menú lateral inferior en móvil y tablet.
 * - Se activa desde el botón toggle junto a la mirilla roja en el Header.
 * - Apertura holográfica con sintonización TV progresiva de las 4 secciones.
 */
export function MobileNavOverlay({
  isOpen,
  activeScene,
  onSelectScene,
  onClose,
}: MobileNavOverlayProps) {
  const { language, setLanguage, t } = useLanguage()
  const overlayRef = useRef<HTMLDivElement | null>(null)
  const isClosingRef = useRef(false)

  const handleAnimatedClose = useCallback(
    (afterClose?: () => void) => {
      if (isClosingRef.current) return
      isClosingRef.current = true

      const overlay = overlayRef.current
      const prefersReducedMotion = window.matchMedia(
        '(prefers-reduced-motion: reduce)',
      ).matches

      if (prefersReducedMotion || !overlay) {
        isClosingRef.current = false
        onClose()
        afterClose?.()
        return
      }

      gsap.to(overlay, {
        autoAlpha: 0,
        duration: 0.2,
        ease: 'power2.in',
        onComplete: () => {
          isClosingRef.current = false
          onClose()
          afterClose?.()
        },
      })
    },
    [onClose],
  )

  // Bloqueo de scroll del body, cierre con Escape y auto-cierre al pasar a escritorio (>1024px)
  useEffect(() => {
    if (!isOpen) return
    isClosingRef.current = false

    const prevOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        handleAnimatedClose()
      }
    }

    const mq = window.matchMedia('(min-width: 1025px)')
    const handleMediaChange = (e: MediaQueryListEvent) => {
      if (e.matches) {
        onClose()
      }
    }

    window.addEventListener('keydown', handleKeyDown)
    mq.addEventListener('change', handleMediaChange)

    return () => {
      document.body.style.overflow = prevOverflow
      window.removeEventListener('keydown', handleKeyDown)
      mq.removeEventListener('change', handleMediaChange)
    }
  }, [isOpen, handleAnimatedClose, onClose])

  // Coreografía de apertura a pantalla completa + sintonización TV de cada opción
  useGSAP(
    () => {
      if (!isOpen || !overlayRef.current) return

      const overlay = overlayRef.current
      const topBar = overlay.querySelector<HTMLElement>('[data-mnav="topbar"]')
      const eyebrow = overlay.querySelector<HTMLElement>('[data-mnav="eyebrow"]')
      const track = overlay.querySelector<HTMLElement>('[data-mnav="track"]')
      const navItems = gsap.utils.toArray<HTMLElement>('[data-mnav="item"]', overlay)
      const bottomBar = overlay.querySelector<HTMLElement>('[data-mnav="bottom"]')

      const prefersReducedMotion = window.matchMedia(
        '(prefers-reduced-motion: reduce)',
      ).matches

      const animatedEls = [topBar, eyebrow, track, ...navItems, bottomBar].filter(
        (el): el is HTMLElement => el !== null,
      )

      if (prefersReducedMotion) {
        gsap.set([overlay, ...animatedEls], {
          autoAlpha: 1,
          x: 0,
          y: 0,
          filter: 'none',
        })
        return
      }

      gsap.set(overlay, { autoAlpha: 0 })
      if (animatedEls.length > 0) {
        gsap.set(animatedEls, { autoAlpha: 0 })
      }

      const tl = gsap.timeline()

      tl.to(overlay, {
        autoAlpha: 1,
        duration: 0.22,
        ease: 'power2.out',
      })

      if (topBar) {
        tl.to(topBar, { autoAlpha: 1, duration: 0.2, ease: 'power2.out' }, 0.04)
      }
      if (eyebrow) {
        tl.add(createTvTuneTimeline(eyebrow, { intensity: 0.75, durationScale: 0.75 }), 0.08)
      }
      if (track) {
        tl.add(createTvTuneTimeline(track, { intensity: 0.65, durationScale: 0.75 }), 0.1)
      }

      navItems.forEach((item, index) => {
        tl.add(
          createTvTuneTimeline(item, { intensity: 0.85, durationScale: 0.8 }),
          0.12 + index * 0.09,
        )
      })

      if (bottomBar) {
        tl.to(bottomBar, { autoAlpha: 1, duration: 0.28, ease: 'power2.out' }, '>-0.08')
      }
    },
    { dependencies: [isOpen] },
  )

  if (!isOpen) return null

  const items = t.sideNav.items
  const activeIndex = Math.max(
    0,
    items.findIndex((item) => item.id === activeScene),
  )

  const handleSelect = (sceneId: SceneId) => {
    handleAnimatedClose(() => {
      onSelectScene(sceneId)
    })
  }

  return createPortal(
    <div
      id="mobile-fullscreen-nav"
      ref={overlayRef}
      className={styles.overlay}
      role="dialog"
      aria-modal="true"
      aria-label={t.sideNav.ariaLabel}
    >
      <div className={styles.scanlines} aria-hidden="true" />
      <div className={styles.laserEdgeTop} aria-hidden="true" />
      <div className={styles.laserEdgeBottom} aria-hidden="true" />

      {/* Cabecera superior espejada con la mirilla roja y el botón toggle activo (X) */}
      <div className={styles.topBar} data-mnav="topbar">
        <div className={styles.brandGroup}>
          <span className={styles.leftBracket} aria-hidden="true" />
          <BlameEmblem size="header" />
          <span className={styles.divider} aria-hidden="true" />
          <div className={styles.brandMeta}>
            <span className={styles.brandTitle}>{t.header.brandTitle}</span>
            <span className={styles.brandSubtitle}>{t.header.brandSubtitle}</span>
          </div>
        </div>

        <div className={styles.rightControls}>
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

          <button
            type="button"
            className={styles.closeToggle}
            aria-label={t.header.menuCloseAria}
            onClick={() => handleAnimatedClose()}
          >
            <span className={styles.closeBar} aria-hidden="true" />
            <span className={styles.closeBar} aria-hidden="true" />
          </button>
        </div>
      </div>

      {/* Cuerpo central: 4 secciones con indicador carmesí */}
      <nav className={styles.centerStage} aria-label={t.sideNav.ariaLabel}>
        <div className={styles.eyebrowRow} data-mnav="eyebrow">
          <span className={styles.liveDot} aria-hidden="true" />
          <span className={styles.eyebrow}>{t.header.menuEyebrow}</span>
        </div>

        <div className={styles.menuFrame}>
          <div className={styles.track} data-mnav="track" aria-hidden="true">
            <span
              className={styles.activeBar}
              style={
                {
                  '--active-index': activeIndex,
                  '--item-count': items.length,
                } as React.CSSProperties
              }
            />
          </div>

          <ul className={styles.navList}>
            {items.map((item) => {
              const isActive = item.id === activeScene
              const prefix = isActive ? '// ' : (item.inactivePrefix ?? '')

              return (
                <li key={item.id} className={styles.navItem} data-mnav="item">
                  <button
                    type="button"
                    className={`${styles.navButton} ${isActive ? styles.active : ''}`}
                    aria-current={isActive ? 'page' : undefined}
                    onClick={() => handleSelect(item.id)}
                  >
                    <span className={styles.index}>{item.index}</span>
                    <span className={styles.label}>
                      {prefix ? <span className={styles.prefix}>{prefix}</span> : null}
                      {item.label}
                    </span>
                    <span className={styles.itemArrow} aria-hidden="true">
                      →
                    </span>
                  </button>
                </li>
              )
            })}
          </ul>
        </div>
      </nav>

      {/* Pie del menú: selector de idioma rápido EN / JP / ES */}
      <div className={styles.bottomBar} data-mnav="bottom">
        <span className={styles.portalTag}>{t.footer.portalLabel}</span>

        <div
          className={styles.langGroup}
          role="group"
          aria-label={t.footer.languageAria}
        >
          <span className={styles.langLabel}>{t.footer.languageLabel}</span>
          {HERO_CONTENT.footer.languages.map((lang: LanguageCode) => {
            const isActive = lang === language
            return (
              <button
                key={lang}
                type="button"
                className={`${styles.langBtn} ${isActive ? styles.langActive : ''}`}
                aria-pressed={isActive}
                onClick={() => setLanguage(lang)}
              >
                {lang}
              </button>
            )
          })}
        </div>
      </div>
    </div>,
    document.body,
  )
}
