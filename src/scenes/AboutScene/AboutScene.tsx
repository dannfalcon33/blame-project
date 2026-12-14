import { useEffect, useRef, useState } from 'react'
import gsap from 'gsap'
import { useGSAP } from '@gsap/react'
import { HudButton } from '../../components/HudButton'
import { AboutCard } from '../../components/AboutCard'
import { AboutModal } from '../../components/AboutModal'
import {
  createAlphabetDecodeTimeline,
  createLostSignalFlickerTimeline,
  createTvTuneTimeline,
  createTypewriterTimeline,
} from '../../animations/hudChoreography'
import type { AboutCardItem } from '../../data/aboutData'
import { useLanguage } from '../../i18n'
import styles from './AboutScene.module.css'

gsap.registerPlugin(useGSAP)

export interface AboutSceneProps {
  isRevealed: boolean
  isExiting: boolean
  onBackToLore: () => void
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
        data-about="h1-char"
        data-target-char={char}
        aria-hidden="true"
      >
        <span className={styles.charGhost}>{char}</span>
        <span className={styles.charLive} data-about="h1-char-live">
          A
        </span>
      </span>
    )
  })
}

/**
 * Escena 04 — ABOUT ("A TRIBUTE TO TSUTOMU NIHEI"):
 * 1) Columna izquierda: H2 (parpadeo señal perdida TV) -> H1 (deletreo A-Z) -> badge archivo (TV)
 *    -> P (teclado) -> nota + chips cronológicos -> único CTA "BACK TO LORE".
 * 2) Columna derecha (después de que termine la izquierda): las 3 tarjetas entran una por una
 *    de derecha a izquierda con iluminación roja al hacer hover.
 */
export function AboutScene({
  isRevealed,
  isExiting,
  onBackToLore,
}: AboutSceneProps) {
  const { language, t } = useLanguage()
  const about = t.about
  const sceneRef = useRef<HTMLElement | null>(null)
  const aboutRef = useRef(about)
  const revealedLangRef = useRef<string | null>(null)
  const entranceTlRef = useRef<gsap.core.Timeline | null>(null)
  const [selectedAboutId, setSelectedAboutId] = useState<AboutCardItem['id'] | null>(null)
  const fullHeadline = `${about.headlineTop} ${about.headlineAccent}`

  useEffect(() => {
    aboutRef.current = about
  }, [about])

  const selectedAbout = selectedAboutId
    ? (about.cards.find((card) => card.id === selectedAboutId) ?? null)
    : null

  // 1. Estado oculto inicial
  useGSAP(
    () => {
      const root = sceneRef.current
      if (!root) return

      gsap.set('[data-about="h2"]', { autoAlpha: 0, x: -5 })
      gsap.set('[data-about="h1-char-live"]', { opacity: 0 })
      gsap.set('[data-about="badge"]', { autoAlpha: 0 })
      gsap.set('[data-about="p-caret"]', { opacity: 0 })
      gsap.set(['[data-about="meta-strip"]', '[data-about="cta-item"]'], {
        autoAlpha: 0,
        y: 10,
      })
      gsap.set('[data-about="card-slot"]', { autoAlpha: 0, x: 104 })

      const pTextEl = root.querySelector<HTMLElement>('[data-about="p-text"]')
      if (pTextEl) pTextEl.textContent = ''
    },
    { scope: sceneRef },
  )

  // 2. Coreografía de entrada: texto + CTA primero -> 3 tarjetas una por una de derecha a izquierda
  useGSAP(
    () => {
      if (!isRevealed || !sceneRef.current) return

      const root = sceneRef.current
      const h2El = root.querySelector<HTMLElement>('[data-about="h2"]')
      const h1Cells = gsap.utils.toArray<HTMLElement>('[data-about="h1-char"]', root)
      const badgeEl = root.querySelector<HTMLElement>('[data-about="badge"]')
      const pTextEl = root.querySelector<HTMLElement>('[data-about="p-text"]')
      const pCaretEl = root.querySelector<HTMLElement>('[data-about="p-caret"]')
      const metaStripEl = root.querySelector<HTMLElement>('[data-about="meta-strip"]')
      const ctaItemEl = root.querySelector<HTMLElement>('[data-about="cta-item"]')
      const cardSlots = gsap.utils.toArray<HTMLElement>('[data-about="card-slot"]', root)

      const currentAbout = aboutRef.current
      revealedLangRef.current = language

      const prefersReducedMotion = window.matchMedia(
        '(prefers-reduced-motion: reduce)',
      ).matches

      if (prefersReducedMotion) {
        h1Cells.forEach((cell) => {
          const target = cell.dataset.targetChar ?? ''
          const live = cell.querySelector<HTMLElement>('[data-about="h1-char-live"]')
          if (live) live.textContent = target
        })
        if (pTextEl) pTextEl.textContent = currentAbout.description
        gsap.set(
          [
            '[data-about="h2"]',
            '[data-about="h1-char-live"]',
            '[data-about="badge"]',
            '[data-about="meta-strip"]',
            '[data-about="cta-item"]',
            '[data-about="card-slot"]',
          ],
          { autoAlpha: 1, opacity: 1, x: 0, y: 0, filter: 'none' },
        )
        return
      }

      const tl = gsap.timeline()
      entranceTlRef.current = tl

      // A. Bloque izquierdo completo
      if (h2El) {
        tl.add(createLostSignalFlickerTimeline(h2El), 0)
      }

      tl.add(
        createAlphabetDecodeTimeline(h1Cells, '[data-about="h1-char-live"]', {
          stagger: 0.04,
          baseDuration: 0.13,
          distanceDuration: 0.3,
        }),
        '>-0.04',
      )

      if (badgeEl) {
        tl.add(
          createTvTuneTimeline(badgeEl, { intensity: 0.75, durationScale: 0.8 }),
          '>-0.06',
        )
      }

      if (pTextEl) {
        tl.add(
          createTypewriterTimeline(pTextEl, currentAbout.description, {
            duration: 2.0,
            caretEl: pCaretEl,
          }),
          '>-0.06',
        )
      }

      if (metaStripEl) {
        tl.to(
          metaStripEl,
          {
            autoAlpha: 1,
            y: 0,
            duration: 0.36,
            ease: 'power2.out',
          },
          '>-0.04',
        )
      }

      if (ctaItemEl) {
        tl.to(
          ctaItemEl,
          {
            autoAlpha: 1,
            y: 0,
            duration: 0.42,
            ease: 'power3.out',
          },
          '>+0.04',
        )
      }

      // B. Las 3 tarjetas derechas aparecen una por una de derecha a izquierda después del CTA
      if (cardSlots.length > 0) {
        tl.to(
          cardSlots,
          {
            x: 0,
            autoAlpha: 1,
            duration: 0.56,
            stagger: 0.24,
            ease: 'power3.out',
          },
          '>+0.08',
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
      gsap.set('[data-about="h1-char-live"]', { opacity: 0 })
      return
    }

    if (revealedLangRef.current === null || revealedLangRef.current === language) return
    revealedLangRef.current = language

    entranceTlRef.current?.kill()
    entranceTlRef.current = null

    const h1Cells = gsap.utils.toArray<HTMLElement>('[data-about="h1-char"]', root)
    h1Cells.forEach((cell) => {
      const target = cell.dataset.targetChar ?? ''
      const live = cell.querySelector<HTMLElement>('[data-about="h1-char-live"]')
      if (live) {
        live.textContent = target
        gsap.set(live, { opacity: 1 })
      }
    })

    const pTextEl = root.querySelector<HTMLElement>('[data-about="p-text"]')
    if (pTextEl) pTextEl.textContent = about.description

    gsap.set('[data-about="p-caret"]', { opacity: 0 })
    gsap.set(
      [
        '[data-about="h2"]',
        '[data-about="badge"]',
        '[data-about="meta-strip"]',
        '[data-about="cta-item"]',
        '[data-about="card-slot"]',
      ],
      { autoAlpha: 1, x: 0, y: 0, clearProps: 'filter' },
    )
  }, [language, isRevealed, about])

  // 3. Coreografía de salida al cambiar de sección
  useGSAP(
    () => {
      if (!isExiting || !sceneRef.current) return

      const exitTl = gsap.timeline()

      exitTl.to(
        '[data-about="card-slot"]',
        {
          x: '125%',
          autoAlpha: 0,
          duration: 0.78,
          stagger: 0.06,
          ease: 'power3.in',
        },
        0,
      )

      exitTl.to(
        ['[data-about="copy-block"]', '[data-about="cta-group"]'],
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
      aria-label={about.ariaLabel}
      data-scene="about"
      data-scene-revealed={isRevealed ? 'true' : 'false'}
      data-scene-exiting={isExiting ? 'true' : 'false'}
    >
      {/* Columna izquierda: título, badge, descripción, cronología y único CTA BACK TO LORE */}
      <div className={styles.leftCol}>
        <div className={styles.copyBlock} data-about="copy-block">
          <h2 className={styles.eyebrow} data-about="h2">
            <span className={styles.eyebrowRed}>{about.eyebrowPrefix}</span>{' '}
            <span className={styles.eyebrowText}>{about.eyebrowLabel}</span>
          </h2>

          <h1 className={styles.headline} aria-label={fullHeadline}>
            <span className={styles.headlineLine}>
              {renderAlphabetChars(about.headlineTop, 'ab1')}
            </span>
            <span className={styles.headlineAccent}>
              {renderAlphabetChars(about.headlineAccent, 'ab2')}
            </span>
          </h1>

          <div className={styles.archiveBadge} data-about="badge">
            {about.archiveBadge}
          </div>

          <div className={styles.descriptionWrap}>
            <p className={styles.descriptionGhost} aria-hidden="true">
              {about.description}
            </p>
            <p className={styles.descriptionLive} aria-label={about.description}>
              <span data-about="p-text" />
              <span className={styles.caret} data-about="p-caret" aria-hidden="true" />
            </p>
          </div>

          <div className={styles.metaStrip} data-about="meta-strip">
            <p className={styles.disclaimer}>{about.disclaimer}</p>
            <div className={styles.chipsRow}>
              {about.timelineChips.map((chip) => (
                <span key={chip} className={styles.chip}>
                  {chip}
                </span>
              ))}
            </div>
          </div>
        </div>

        {/* Único CTA: BACK TO LORE (regresa a la sección 03 Lore) */}
        <div className={styles.ctaGroup} data-about="cta-group">
          <div className={styles.ctaItem} data-about="cta-item">
            <HudButton
              label={about.ctaLabel}
              icon="reticle"
              showArrow
              onClick={onBackToLore}
            />
          </div>
        </div>
      </div>

      {/* Columna derecha: 3 tarjetas apiladas entrando una por una de derecha a izquierda */}
      <div className={styles.cardsColumn} aria-label={about.modulesAria}>
        {about.cards.map((card) => (
          <div key={card.id} className={styles.cardSlot} data-about="card-slot">
            <AboutCard item={card} onClick={(clicked) => setSelectedAboutId(clicked.id)} />
          </div>
        ))}
      </div>

      <AboutModal
        item={isExiting ? null : selectedAbout}
        onClose={() => setSelectedAboutId(null)}
      />
    </section>
  )
}
