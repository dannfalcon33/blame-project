import { useEffect, useRef, useState } from 'react'
import gsap from 'gsap'
import { useGSAP } from '@gsap/react'
import { HudButton } from '../../components/HudButton'
import { LoreCard } from '../../components/LoreCard'
import { LoreModal } from '../../components/LoreModal'
import {
  createAlphabetDecodeTimeline,
  createLostSignalFlickerTimeline,
  createTypewriterTimeline,
} from '../../animations/hudChoreography'
import type { LoreCardItem } from '../../data/loreData'
import { useLanguage } from '../../i18n'
import styles from './LoreScene.module.css'

gsap.registerPlugin(useGSAP)

export interface LoreSceneProps {
  isRevealed: boolean
  isExiting: boolean
  onBackToLocations: () => void
  onGoToAbout: () => void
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
        data-lore="h1-char"
        data-target-char={char}
        aria-hidden="true"
      >
        <span className={styles.charGhost}>{char}</span>
        <span className={styles.charLive} data-lore="h1-char-live">
          A
        </span>
      </span>
    )
  })
}

/**
 * Escena 03 — LORE ("ECHOES OF THE MEGASTRUCTURE"):
 * 1) Bloque izquierdo: H2 (parpadeo señal perdida TV) -> H1 (deletreo A-Z) -> P (teclado) -> 2 CTAs.
 * 2) Tarjetas derechas (01 CHARACTERS, 02 THE LEVEL CITY, 03 SILICON LIFE):
 *    aparecen después del contenido de texto entrando de derecha a izquierda, con hover rojo láser.
 */
export function LoreScene({
  isRevealed,
  isExiting,
  onBackToLocations,
  onGoToAbout,
}: LoreSceneProps) {
  const { language, t } = useLanguage()
  const lore = t.lore
  const sceneRef = useRef<HTMLElement | null>(null)
  const loreRef = useRef(lore)
  const revealedLangRef = useRef<string | null>(null)
  const entranceTlRef = useRef<gsap.core.Timeline | null>(null)
  const [selectedLoreId, setSelectedLoreId] = useState<LoreCardItem['id'] | null>(null)
  const fullHeadline = `${lore.headlineTop} ${lore.headlineAccent}`

  useEffect(() => {
    loreRef.current = lore
  }, [lore])

  const selectedLore = selectedLoreId
    ? (lore.items.find((item) => item.id === selectedLoreId) ?? null)
    : null

  // 1. Estado oculto inicial
  useGSAP(
    () => {
      const root = sceneRef.current
      if (!root) return

      gsap.set('[data-lore="h2"]', { autoAlpha: 0, x: -5 })
      gsap.set('[data-lore="h1-char-live"]', { opacity: 0 })
      gsap.set('[data-lore="p-caret"]', { opacity: 0 })
      gsap.set('[data-lore="cta-item"]', { autoAlpha: 0, y: 10 })
      gsap.set('[data-lore="card-slot"]', { autoAlpha: 0, x: 96 })

      const pTextEl = root.querySelector<HTMLElement>('[data-lore="p-text"]')
      if (pTextEl) pTextEl.textContent = ''
    },
    { scope: sceneRef },
  )

  // 2. Coreografía de entrada: texto izquierdo + CTAs primero -> tarjetas derechas entrando de derecha a izquierda
  useGSAP(
    () => {
      if (!isRevealed || !sceneRef.current) return

      const root = sceneRef.current
      const h2El = root.querySelector<HTMLElement>('[data-lore="h2"]')
      const h1Cells = gsap.utils.toArray<HTMLElement>('[data-lore="h1-char"]', root)
      const pTextEl = root.querySelector<HTMLElement>('[data-lore="p-text"]')
      const pCaretEl = root.querySelector<HTMLElement>('[data-lore="p-caret"]')
      const ctaItems = gsap.utils.toArray<HTMLElement>('[data-lore="cta-item"]', root)
      const cardSlots = gsap.utils.toArray<HTMLElement>('[data-lore="card-slot"]', root)

      const currentLore = loreRef.current
      revealedLangRef.current = language

      const prefersReducedMotion = window.matchMedia(
        '(prefers-reduced-motion: reduce)',
      ).matches

      if (prefersReducedMotion) {
        h1Cells.forEach((cell) => {
          const target = cell.dataset.targetChar ?? ''
          const live = cell.querySelector<HTMLElement>('[data-lore="h1-char-live"]')
          if (live) live.textContent = target
        })
        if (pTextEl) pTextEl.textContent = currentLore.description
        gsap.set(
          [
            '[data-lore="h2"]',
            '[data-lore="h1-char-live"]',
            '[data-lore="cta-item"]',
            '[data-lore="card-slot"]',
          ],
          { autoAlpha: 1, opacity: 1, x: 0, y: 0, filter: 'none' },
        )
        return
      }

      const tl = gsap.timeline()
      entranceTlRef.current = tl

      // A. Bloque de texto izquierdo (misma coreografía aprobada del Hero)
      if (h2El) {
        tl.add(createLostSignalFlickerTimeline(h2El), 0)
      }

      tl.add(
        createAlphabetDecodeTimeline(h1Cells, '[data-lore="h1-char-live"]', {
          stagger: 0.042,
          baseDuration: 0.13,
          distanceDuration: 0.3,
        }),
        '>-0.04',
      )

      if (pTextEl) {
        tl.add(
          createTypewriterTimeline(pTextEl, currentLore.description, {
            duration: 1.55,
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

      // B. Las 3 tarjetas Lore aparecen después del contenido izquierdo, entrando de derecha a izquierda
      if (cardSlots.length > 0) {
        tl.to(
          cardSlots,
          {
            x: 0,
            autoAlpha: 1,
            duration: 0.56,
            stagger: 0.14,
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
      gsap.set('[data-lore="h1-char-live"]', { opacity: 0 })
      return
    }

    if (revealedLangRef.current === null || revealedLangRef.current === language) return
    revealedLangRef.current = language

    entranceTlRef.current?.kill()
    entranceTlRef.current = null

    const h1Cells = gsap.utils.toArray<HTMLElement>('[data-lore="h1-char"]', root)
    h1Cells.forEach((cell) => {
      const target = cell.dataset.targetChar ?? ''
      const live = cell.querySelector<HTMLElement>('[data-lore="h1-char-live"]')
      if (live) {
        live.textContent = target
        gsap.set(live, { opacity: 1 })
      }
    })

    const pTextEl = root.querySelector<HTMLElement>('[data-lore="p-text"]')
    if (pTextEl) pTextEl.textContent = lore.description

    gsap.set('[data-lore="p-caret"]', { opacity: 0 })
    gsap.set(['[data-lore="h2"]', '[data-lore="cta-item"]', '[data-lore="card-slot"]'], {
      autoAlpha: 1,
      x: 0,
      y: 0,
      clearProps: 'filter',
    })
  }, [language, isRevealed, lore])

  // 3. Coreografía de salida al cambiar de sección
  useGSAP(
    () => {
      if (!isExiting || !sceneRef.current) return

      const exitTl = gsap.timeline()

      exitTl.to(
        '[data-lore="card-slot"]',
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
        ['[data-lore="copy-block"]', '[data-lore="cta-group"]'],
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
      aria-label={lore.ariaLabel}
      data-scene="lore"
      data-scene-revealed={isRevealed ? 'true' : 'false'}
      data-scene-exiting={isExiting ? 'true' : 'false'}
    >
      {/* Columna izquierda: título, párrafo y 2 CTAs */}
      <div className={styles.leftCol}>
        <div data-lore="copy-block">
          <h2 className={styles.eyebrow} data-lore="h2">
            {lore.eyebrow}
          </h2>

          <h1 className={styles.headline} aria-label={fullHeadline}>
            <span className={styles.headlineLine}>
              {renderAlphabetChars(lore.headlineTop, 'lr1')}
            </span>
            <span className={styles.headlineAccent}>
              {renderAlphabetChars(lore.headlineAccent, 'lr2')}
            </span>
          </h1>

          <div className={styles.descriptionWrap}>
            <p className={styles.descriptionGhost} aria-hidden="true">
              {lore.description}
            </p>
            <p className={styles.descriptionLive} aria-label={lore.description}>
              <span data-lore="p-text" />
              <span className={styles.caret} data-lore="p-caret" aria-hidden="true" />
            </p>
          </div>
        </div>

        <div className={styles.ctaGroup} data-lore="cta-group">
          <div className={styles.ctaItem} data-lore="cta-item">
            <HudButton
              label={lore.primaryCta}
              icon="reticle"
              showArrow
              onClick={onGoToAbout}
            />
          </div>
          <div className={styles.ctaItem} data-lore="cta-item">
            <HudButton
              label={lore.secondaryCta}
              icon="reticle"
              showArrow
              onClick={onBackToLocations}
            />
          </div>
        </div>
      </div>

      {/* Columna derecha: 3 tarjetas apiladas entrando de derecha a izquierda */}
      <div className={styles.cardsColumn} aria-label={lore.categoriesAria}>
        {lore.items.map((item) => (
          <div key={item.id} className={styles.cardSlot} data-lore="card-slot">
            <LoreCard item={item} onClick={(clicked) => setSelectedLoreId(clicked.id)} />
          </div>
        ))}
      </div>

      <LoreModal
        item={isExiting ? null : selectedLore}
        onClose={() => setSelectedLoreId(null)}
      />
    </section>
  )
}
