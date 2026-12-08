import { useRef } from 'react'
import gsap from 'gsap'
import { useGSAP } from '@gsap/react'
import { HudButton } from '../../components/HudButton'
import {
  createAlphabetDecodeTimeline,
  createLostSignalFlickerTimeline,
  createTypewriterTimeline,
} from '../../animations/hudChoreography'
import { LOCATIONS_CONTENT } from '../../data/locationsData'
import styles from './LocationsScene.module.css'

gsap.registerPlugin(useGSAP)

export interface LocationsSceneProps {
  isExiting: boolean
  onBackToExplore: () => void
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
        data-loc="h1-char"
        data-target-char={char}
        aria-hidden="true"
      >
        <span className={styles.charGhost}>{char}</span>
        <span className={styles.charLive} data-loc="h1-char-live">
          A
        </span>
      </span>
    )
  })
}

/**
 * Escena 02 — LOCATIONS:
 * Usa exactamente la misma coreografía aprobada del Hero:
 * H2 (parpadeo señal perdida TV) -> H1 (deletreo A-Z letra por letra) -> P (teclado) -> CTAs.
 * Sin tarjetas inferiores por ahora.
 */
export function LocationsScene({ isExiting, onBackToExplore }: LocationsSceneProps) {
  const sceneRef = useRef<HTMLDivElement | null>(null)
  const fullHeadline = `${LOCATIONS_CONTENT.headlineTop} ${LOCATIONS_CONTENT.headlineMid} ${LOCATIONS_CONTENT.headlineAccent}`

  // Coreografía de entrada idéntica al Hero
  useGSAP(
    () => {
      const root = sceneRef.current
      if (!root) return

      const h2El = root.querySelector<HTMLElement>('[data-loc="h2"]')
      const h1Cells = gsap.utils.toArray<HTMLElement>('[data-loc="h1-char"]', root)
      const pTextEl = root.querySelector<HTMLElement>('[data-loc="p-text"]')
      const pCaretEl = root.querySelector<HTMLElement>('[data-loc="p-caret"]')
      const ctaItems = gsap.utils.toArray<HTMLElement>('[data-loc="cta-item"]', root)

      gsap.set('[data-loc="h2"]', { autoAlpha: 0, x: -5 })
      gsap.set('[data-loc="h1-char-live"]', { opacity: 0 })
      gsap.set('[data-loc="p-caret"]', { opacity: 0 })
      gsap.set('[data-loc="cta-item"]', { autoAlpha: 0, y: 10 })
      if (pTextEl) pTextEl.textContent = ''

      const prefersReducedMotion = window.matchMedia(
        '(prefers-reduced-motion: reduce)',
      ).matches

      if (prefersReducedMotion) {
        h1Cells.forEach((cell) => {
          const target = cell.dataset.targetChar ?? ''
          const live = cell.querySelector<HTMLElement>('[data-loc="h1-char-live"]')
          if (live) live.textContent = target
        })
        if (pTextEl) pTextEl.textContent = LOCATIONS_CONTENT.description
        gsap.set(['[data-loc="h2"]', '[data-loc="h1-char-live"]', '[data-loc="cta-item"]'], {
          autoAlpha: 1,
          opacity: 1,
          x: 0,
          y: 0,
          filter: 'none',
        })
        return
      }

      const tl = gsap.timeline({ delay: 0.25 })

      if (h2El) {
        tl.add(createLostSignalFlickerTimeline(h2El), 0)
      }

      tl.add(
        createAlphabetDecodeTimeline(h1Cells, '[data-loc="h1-char-live"]', {
          stagger: 0.04,
          baseDuration: 0.13,
          distanceDuration: 0.3,
        }),
        '>-0.04',
      )

      if (pTextEl) {
        tl.add(
          createTypewriterTimeline(pTextEl, LOCATIONS_CONTENT.description, {
            duration: 1.65,
            caretEl: pCaretEl,
          }),
          '>-0.08',
        )
      }

      if (ctaItems.length > 0) {
        tl.to(
          ctaItems,
          {
            autoAlpha: 1,
            y: 0,
            duration: 0.42,
            stagger: 0.16,
            ease: 'power3.out',
          },
          '>+0.06',
        )
      }
    },
    { scope: sceneRef },
  )

  // Retracción limpia hacia la izquierda al volver a 01 // EXPLORE
  useGSAP(
    () => {
      if (!isExiting || !sceneRef.current) return

      gsap.to('[data-loc="content-block"]', {
        x: '-115%',
        autoAlpha: 0,
        duration: 0.52,
        ease: 'power3.in',
      })
    },
    { scope: sceneRef, dependencies: [isExiting] },
  )

  return (
    <section
      ref={sceneRef}
      className={styles.scene}
      aria-label="Sector 02 — Locations"
    >
      <div className={styles.contentBlock} data-loc="content-block">
        <h2 className={styles.eyebrow} data-loc="h2">
          {LOCATIONS_CONTENT.eyebrow}
        </h2>

        <h1 className={styles.headline} aria-label={fullHeadline}>
          <span className={styles.headlineLine}>
            {renderAlphabetChars(LOCATIONS_CONTENT.headlineTop, 'l1')}
          </span>
          <span className={styles.headlineLine}>
            {renderAlphabetChars(LOCATIONS_CONTENT.headlineMid, 'l2')}
          </span>
          <span className={styles.headlineAccent}>
            {renderAlphabetChars(LOCATIONS_CONTENT.headlineAccent, 'l3')}
          </span>
        </h1>

        <div className={styles.descriptionWrap}>
          <p className={styles.descriptionGhost} aria-hidden="true">
            {LOCATIONS_CONTENT.description}
          </p>
          <p className={styles.descriptionLive} aria-label={LOCATIONS_CONTENT.description}>
            <span data-loc="p-text" />
            <span className={styles.caret} data-loc="p-caret" aria-hidden="true" />
          </p>
        </div>

        <div className={styles.ctaGroup}>
          <div className={styles.ctaItem} data-loc="cta-item">
            <HudButton label={LOCATIONS_CONTENT.primaryCta} icon="reticle" showArrow />
          </div>
          <div className={styles.ctaItem} data-loc="cta-item">
            <HudButton
              label={LOCATIONS_CONTENT.secondaryCta}
              icon="play"
              onClick={onBackToExplore}
            />
          </div>
        </div>
      </div>
    </section>
  )
}
