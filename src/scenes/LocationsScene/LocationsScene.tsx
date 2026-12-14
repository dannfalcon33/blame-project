import { useEffect, useRef, useState } from 'react'
import gsap from 'gsap'
import { useGSAP } from '@gsap/react'
import { HudButton } from '../../components/HudButton'
import { LocationTargetCard } from '../../components/LocationTargetCard'
import {
  createAlphabetDecodeTimeline,
  createLostSignalFlickerTimeline,
  createTvTuneTimeline,
  createTypewriterTimeline,
} from '../../animations/hudChoreography'
import { useLanguage } from '../../i18n'
import styles from './LocationsScene.module.css'

gsap.registerPlugin(useGSAP)

export interface LocationsSceneProps {
  /** Activa al segundo 3s de background-explore-frame.webm */
  isRevealed: boolean
  /** Activa al segundo 1.5s del video de salida para recoger el contenido */
  isExiting: boolean
  onAboutLore: () => void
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
 * - Oculta durante los primeros 3s de background-explore-frame.webm mientras entra el personaje.
 * - Al segundo 3s inicia:
 *   1) Bloque izquierdo: H2 (señal perdida TV) -> H1 (A-Z) -> P (teclado) -> CTAs.
 *   2) Tarjeta derecha (selector de 5 objetivos): apertura efecto holograma parpadeante ->
 *      imagen (sintonización TV + interferencia cada 6s) -> textos y títulos (tipeado teclado) -> controles.
 * - Al salir (1.5s de background-explore-frame-end.webm): izquierda hacia la izquierda, tarjeta hacia la derecha.
 */
export function LocationsScene({
  isRevealed,
  isExiting,
  onAboutLore,
  onBackToExplore,
}: LocationsSceneProps) {
  const { language, t } = useLanguage()
  const loc = t.locations
  const sceneRef = useRef<HTMLDivElement | null>(null)
  const locRef = useRef(loc)
  const revealedLangRef = useRef<string | null>(null)
  const entranceTlRef = useRef<gsap.core.Timeline | null>(null)
  const [isCardReady, setIsCardReady] = useState(false)
  const fullHeadline = `${loc.headlineTop} ${loc.headlineMid} ${loc.headlineAccent}`

  useEffect(() => {
    locRef.current = loc
  }, [loc])

  // 1. Estado inicial oculto hasta el segundo 3s del video de entrada
  useGSAP(
    () => {
      const root = sceneRef.current
      if (!root) return

      // Bloque izquierdo
      gsap.set('[data-loc="h2"]', { autoAlpha: 0, x: -5 })
      gsap.set('[data-loc="h1-char-live"]', { opacity: 0 })
      gsap.set('[data-loc="p-caret"]', { opacity: 0 })
      gsap.set('[data-loc="cta-item"]', { autoAlpha: 0, y: 10 })

      // Tarjeta selectora de objetivos derecha (lista para apertura holográfica)
      gsap.set('[data-loc="target-card"]', {
        autoAlpha: 0,
        scaleX: 0.92,
        scaleY: 0.04,
        transformOrigin: 'center center',
        filter: 'brightness(2.5) contrast(1.8)',
      })
      gsap.set(['[data-target="image-stage"]', '[data-target="counter"]'], {
        autoAlpha: 0,
      })
      gsap.set('[data-target="controls"]', { autoAlpha: 0, y: 8 })
      gsap.set('[data-target="title-caret"]', { opacity: 0 })

      const emptySelectors = [
        '[data-loc="p-text"]',
        '[data-target="preview-text"]',
        '[data-target="sector-text"]',
        '[data-target="title-text"]',
        '[data-target="coord-text"]',
      ]
      emptySelectors.forEach((sel) => {
        const el = root.querySelector<HTMLElement>(sel)
        if (el) el.textContent = ''
      })
    },
    { scope: sceneRef },
  )

  // 2. Coreografía de entrada al segundo 3s: izquierda -> tarjeta derecha (holograma + teclado)
  useGSAP(
    () => {
      if (!isRevealed || !sceneRef.current) return

      const root = sceneRef.current
      const h2El = root.querySelector<HTMLElement>('[data-loc="h2"]')
      const h1Cells = gsap.utils.toArray<HTMLElement>('[data-loc="h1-char"]', root)
      const pTextEl = root.querySelector<HTMLElement>('[data-loc="p-text"]')
      const pCaretEl = root.querySelector<HTMLElement>('[data-loc="p-caret"]')
      const ctaItems = gsap.utils.toArray<HTMLElement>('[data-loc="cta-item"]', root)

      const targetCard = root.querySelector<HTMLElement>('[data-loc="target-card"]')
      const targetImage = root.querySelector<HTMLElement>('[data-target="image-stage"]')
      const targetCounter = root.querySelector<HTMLElement>('[data-target="counter"]')
      const targetPreview = root.querySelector<HTMLElement>('[data-target="preview-text"]')
      const targetSector = root.querySelector<HTMLElement>('[data-target="sector-text"]')
      const targetTitle = root.querySelector<HTMLElement>('[data-target="title-text"]')
      const targetTitleCaret = root.querySelector<HTMLElement>('[data-target="title-caret"]')
      const targetCoord = root.querySelector<HTMLElement>('[data-target="coord-text"]')
      const targetControls = root.querySelector<HTMLElement>('[data-target="controls"]')

      const currentLoc = locRef.current
      const firstTarget = currentLoc.targets[0]
      revealedLangRef.current = language

      const prefersReducedMotion = window.matchMedia(
        '(prefers-reduced-motion: reduce)',
      ).matches

      if (prefersReducedMotion) {
        h1Cells.forEach((cell) => {
          const target = cell.dataset.targetChar ?? ''
          const live = cell.querySelector<HTMLElement>('[data-loc="h1-char-live"]')
          if (live) live.textContent = target
        })
        if (pTextEl) pTextEl.textContent = currentLoc.description
        if (targetPreview) targetPreview.textContent = firstTarget.previewCode
        if (targetSector) targetSector.textContent = firstTarget.sectorTag
        if (targetTitle) targetTitle.textContent = firstTarget.title
        if (targetCoord) targetCoord.textContent = firstTarget.coordinates

        gsap.set(
          [
            '[data-loc="h2"]',
            '[data-loc="h1-char-live"]',
            '[data-loc="cta-item"]',
            '[data-loc="target-card"]',
            '[data-target="image-stage"]',
            '[data-target="counter"]',
            '[data-target="controls"]',
          ],
          { autoAlpha: 1, opacity: 1, scaleX: 1, scaleY: 1, x: 0, y: 0, filter: 'none' },
        )
        queueMicrotask(() => setIsCardReady(true))
        return
      }

      const tl = gsap.timeline({
        onComplete: () => {
          setIsCardReady(true)
        },
      })
      entranceTlRef.current = tl

      // --- A. Bloque izquierdo (misma coreografía del Hero) ---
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
          createTypewriterTimeline(pTextEl, currentLoc.description, {
            duration: 1.6,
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

      // --- B. Tarjeta selectora de objetivos derecha (apertura efecto holograma parpadeante) ---
      if (targetCard) {
        const hologramTl = gsap.timeline()
        hologramTl
          .to(targetCard, {
            autoAlpha: 0.88,
            scaleX: 1,
            scaleY: 1.03,
            duration: 0.14,
            ease: 'power3.out',
          })
          .to(targetCard, {
            autoAlpha: 0.16,
            skewX: -4,
            scaleY: 0.96,
            duration: 0.045,
            ease: 'steps(1)',
          })
          .to(targetCard, {
            autoAlpha: 0.94,
            skewX: 3,
            scaleY: 1.01,
            filter: 'brightness(1.7) contrast(1.35)',
            duration: 0.05,
            ease: 'steps(1)',
          })
          .to(targetCard, {
            autoAlpha: 0.28,
            skewX: -2,
            duration: 0.04,
            ease: 'steps(1)',
          })
          .to(targetCard, {
            autoAlpha: 1,
            skewX: 0,
            scaleY: 1,
            filter: 'brightness(1) contrast(1)',
            duration: 0.16,
            ease: 'power2.out',
            clearProps: 'filter,skewX',
          })

        tl.add(hologramTl, '>+0.08')
      }

      // Imagen de vista previa + contador con sintonización TV
      if (targetImage) {
        tl.add(
          createTvTuneTimeline(targetImage, { intensity: 0.9, durationScale: 0.85 }),
          '>-0.04',
        )
      }
      if (targetCounter) {
        tl.add(
          createTvTuneTimeline(targetCounter, { intensity: 0.7, durationScale: 0.75 }),
          '<-0.12',
        )
      }

      // Textos y títulos de la tarjeta con efecto de tipeado de teclado
      if (targetPreview) {
        tl.add(
          createTypewriterTimeline(targetPreview, firstTarget.previewCode, {
            duration: 0.36,
          }),
          '>-0.08',
        )
      }
      if (targetSector) {
        tl.add(
          createTypewriterTimeline(targetSector, firstTarget.sectorTag, {
            duration: 0.26,
          }),
          '>-0.04',
        )
      }
      if (targetTitle) {
        tl.add(
          createTypewriterTimeline(targetTitle, firstTarget.title, {
            duration: 0.36,
            caretEl: targetTitleCaret,
          }),
          '>-0.04',
        )
      }
      if (targetCoord) {
        tl.add(
          createTypewriterTimeline(targetCoord, firstTarget.coordinates, {
            duration: 0.42,
          }),
          '>-0.04',
        )
      }

      if (targetControls) {
        tl.to(
          targetControls,
          {
            autoAlpha: 1,
            y: 0,
            duration: 0.36,
            ease: 'power2.out',
          },
          '>-0.06',
        )
      }
    },
    { scope: sceneRef, dependencies: [isRevealed] },
  )

  // 2B. Sincronización en vivo al cambiar idioma desde el Footer
  useEffect(() => {
    const root = sceneRef.current
    if (!root) return

    if (!isRevealed) {
      gsap.set('[data-loc="h1-char-live"]', { opacity: 0 })
      return
    }

    if (revealedLangRef.current === null || revealedLangRef.current === language) return
    revealedLangRef.current = language

    entranceTlRef.current?.kill()
    entranceTlRef.current = null

    const h1Cells = gsap.utils.toArray<HTMLElement>('[data-loc="h1-char"]', root)
    h1Cells.forEach((cell) => {
      const target = cell.dataset.targetChar ?? ''
      const live = cell.querySelector<HTMLElement>('[data-loc="h1-char-live"]')
      if (live) {
        live.textContent = target
        gsap.set(live, { opacity: 1 })
      }
    })

    const pTextEl = root.querySelector<HTMLElement>('[data-loc="p-text"]')
    if (pTextEl) pTextEl.textContent = loc.description

    gsap.set(['[data-loc="p-caret"]', '[data-target="title-caret"]'], { opacity: 0 })
    gsap.set(
      [
        '[data-loc="h2"]',
        '[data-loc="cta-item"]',
        '[data-loc="target-card"]',
        '[data-target="image-stage"]',
        '[data-target="counter"]',
        '[data-target="controls"]',
      ],
      { autoAlpha: 1, scaleX: 1, scaleY: 1, x: 0, y: 0, clearProps: 'filter,skewX' },
    )
    queueMicrotask(() => setIsCardReady(true))
  }, [language, isRevealed, loc])

  // 3. Coreografía de cierre al segundo 1.5s de background-explore-frame-end.webm:
  //    Tarjeta derecha se recoge a la derecha; bloque izquierdo se recoge a la izquierda.
  useGSAP(
    () => {
      if (!isExiting || !sceneRef.current) return

      const exitTl = gsap.timeline()

      exitTl.to(
        '[data-loc="target-card"]',
        {
          x: '125%',
          autoAlpha: 0,
          duration: 0.78,
          ease: 'power3.in',
        },
        0,
      )

      exitTl.to(
        ['[data-loc="copy-block"]', '[data-loc="cta-group"]'],
        {
          x: '-125%',
          autoAlpha: 0,
          duration: 0.78,
          stagger: 0.06,
          ease: 'power3.in',
        },
        0.04,
      )
    },
    { scope: sceneRef, dependencies: [isExiting] },
  )

  return (
    <section
      ref={sceneRef}
      className={styles.scene}
      aria-label={loc.ariaLabel}
      data-scene-revealed={isRevealed ? 'true' : 'false'}
      data-scene-exiting={isExiting ? 'true' : 'false'}
    >
      <div className={styles.contentBlock}>
        <div data-loc="copy-block">
          <h2 className={styles.eyebrow} data-loc="h2">
            {loc.eyebrow}
          </h2>

          <h1 className={styles.headline} aria-label={fullHeadline}>
            <span className={styles.headlineLine}>
              {renderAlphabetChars(loc.headlineTop, 'l1')}
            </span>
            <span className={styles.headlineLine}>
              {renderAlphabetChars(loc.headlineMid, 'l2')}
            </span>
            <span className={styles.headlineAccent}>
              {renderAlphabetChars(loc.headlineAccent, 'l3')}
            </span>
          </h1>

          <div className={styles.descriptionWrap}>
            <p className={styles.descriptionGhost} aria-hidden="true">
              {loc.description}
            </p>
            <p className={styles.descriptionLive} aria-label={loc.description}>
              <span data-loc="p-text" />
              <span className={styles.caret} data-loc="p-caret" aria-hidden="true" />
            </p>
          </div>
        </div>

        <div className={styles.ctaGroup} data-loc="cta-group">
          <div className={styles.ctaItem} data-loc="cta-item">
            <HudButton
              label={loc.primaryCta}
              icon="reticle"
              showArrow
              onClick={onAboutLore}
            />
          </div>
          <div className={styles.ctaItem} data-loc="cta-item">
            <HudButton
              label={loc.secondaryCta}
              icon="reticle"
              showArrow
              onClick={onBackToExplore}
            />
          </div>
        </div>
      </div>

      {/* Tarjeta selectora de objetivos (5 destinos) ubicada en la zona derecha */}
      <LocationTargetCard isReady={isCardReady} />
    </section>
  )
}
