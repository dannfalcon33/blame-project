import { useEffect, useRef, useState } from 'react'
import gsap from 'gsap'
import { useGSAP } from '@gsap/react'
import { HeroCore } from '../../components/HeroCore'
import { DestinationsPanel } from '../../components/DestinationsPanel'
import { DestinationModal } from '../../components/DestinationModal'
import { RedSphereMapModal } from '../../components/RedSphereMapModal'
import { TrailerModal } from '../../components/TrailerModal'
import { RedSphereWidget } from '../../components/RedSphereWidget'
import {
  createAlphabetDecodeTimeline,
  createLostSignalFlickerTimeline,
  createTvTuneTimeline,
  createTypewriterTimeline,
} from '../../animations/hudChoreography'
import type { SceneId } from '../../data/mediaSlots'
import { useLanguage } from '../../i18n'
import styles from './HeroScene.module.css'

gsap.registerPlugin(useGSAP)

export interface HeroSceneProps {
  /** Activa al segundo 4s del intro inicial (o inmediatamente al regresar desde otra sección) */
  isRevealed: boolean
  /** Activa en el segundo 1.5s de hero-background-end.webm para recoger el contenido hacia izquierda/derecha */
  isExiting: boolean
  onNavigateScene: (sceneId: SceneId) => void
  /** Notifica cuando termina la secuencia de entrada (para revelar el SideNav en el arranque inicial) */
  onSequenceComplete?: () => void
}

/**
 * Contenido dinámico de la Escena 01 (EXPLORE / Hero):
 * - Header, Rail izquierdo, SideNav y Footer viven persistentes en el cascarón principal.
 * - Entrada: H2 (TV) -> H1 (A-Z) -> P (teclado) -> 2 CTAs -> Destinations (despliegue + texto + 4 cards TV) -> Red Sphere (TV + teclado).
 * - Salida (t = 1.5s de hero-background-end.webm): Red Sphere hacia la derecha; resto hacia la izquierda.
 */
export function HeroScene({
  isRevealed,
  isExiting,
  onNavigateScene,
  onSequenceComplete,
}: HeroSceneProps) {
  const { language, t } = useLanguage()
  const sceneRef = useRef<HTMLDivElement | null>(null)
  const onCompleteRef = useRef(onSequenceComplete)
  const tRef = useRef(t)
  const revealedLangRef = useRef<string | null>(null)
  const entranceTlRef = useRef<gsap.core.Timeline | null>(null)
  const [selectedDestinationId, setSelectedDestinationId] = useState<string | null>(null)
  const [isMapOpen, setIsMapOpen] = useState(false)
  const [isTrailerOpen, setIsTrailerOpen] = useState(false)

  useEffect(() => {
    tRef.current = t
  }, [t])

  const selectedDestination = selectedDestinationId
    ? (t.destinations.items.find((item) => item.id === selectedDestinationId) ?? null)
    : null

  const handleOpenDestination = (destinationId: string) => {
    setSelectedDestinationId(destinationId)
  }

  useGSAP(() => {
    onCompleteRef.current = onSequenceComplete
  }, [onSequenceComplete])

  // 1. Estado inicial oculto previo a la aparición
  useGSAP(
    () => {
      const root = sceneRef.current
      if (!root) return

      const mm = gsap.matchMedia()

      gsap.set('[data-hud="hero-h2"]', { autoAlpha: 0, x: -5 })
      gsap.set('[data-hud="h1-char-live"]', { opacity: 0 })
      gsap.set('[data-hud="hero-p-caret"]', { opacity: 0 })
      gsap.set('[data-hud="cta-item"]', { autoAlpha: 0, y: 10 })

      gsap.set('[data-hud="destinations"]', {
        autoAlpha: 0,
        clipPath: 'inset(0 100% 0 0)',
      })
      gsap.set(
        ['[data-hud="dest-eyebrow"]', '[data-hud="dest-view-link"]', '[data-hud="destination-card"]'],
        { autoAlpha: 0 },
      )
      gsap.set('[data-hud="dest-char-live"]', { opacity: 0 })
      gsap.set('[data-hud="dest-p-caret"]', { opacity: 0 })

      gsap.set('[data-hud="sphere-widget"]', { autoAlpha: 0 })
      gsap.set(
        [
          '[data-hud="sphere-title-caret"]',
          '[data-hud="sphere-sub-caret"]',
          '[data-hud="sphere-state-caret"]',
        ],
        { opacity: 0 },
      )

      const emptySelectors = [
        '[data-hud="hero-p-text"]',
        '[data-hud="dest-p-text"]',
        '[data-hud="sphere-title-text"]',
        '[data-hud="sphere-sub-text"]',
        '[data-hud="sphere-state-text"]',
      ]
      emptySelectors.forEach((sel) => {
        const el = root.querySelector<HTMLElement>(sel)
        if (el) el.textContent = ''
      })

      mm.add('(min-width: 1025px)', () => {
        gsap.set('[data-hud="hero-copy"]', {
          x: 0,
          y: -4,
          transformOrigin: 'left center',
        })
        gsap.set('[data-hud="cta-group"]', {
          x: 0,
          y: -2,
          transformOrigin: 'left center',
        })
      })

      return () => mm.revert()
    },
    { scope: sceneRef },
  )

  // 2. Coreografía de entrada del Hero + Destinations + Red Sphere
  useGSAP(
    () => {
      if (!isRevealed || !sceneRef.current) return

      const root = sceneRef.current
      const h2El = root.querySelector<HTMLElement>('[data-hud="hero-h2"]')
      const h1Cells = gsap.utils.toArray<HTMLElement>('[data-hud="h1-char"]', root)
      const heroPText = root.querySelector<HTMLElement>('[data-hud="hero-p-text"]')
      const heroPCaret = root.querySelector<HTMLElement>('[data-hud="hero-p-caret"]')
      const ctaItems = gsap.utils.toArray<HTMLElement>('[data-hud="cta-item"]', root)

      const destPanel = root.querySelector<HTMLElement>('[data-hud="destinations"]')
      const destEyebrow = root.querySelector<HTMLElement>('[data-hud="dest-eyebrow"]')
      const destTitleCells = gsap.utils.toArray<HTMLElement>('[data-hud="dest-char"]', root)
      const destPText = root.querySelector<HTMLElement>('[data-hud="dest-p-text"]')
      const destPCaret = root.querySelector<HTMLElement>('[data-hud="dest-p-caret"]')
      const destViewLink = root.querySelector<HTMLElement>('[data-hud="dest-view-link"]')
      const destCards = gsap.utils.toArray<HTMLElement>('[data-hud="destination-card"]', root)

      const sphereWidget = root.querySelector<HTMLElement>('[data-hud="sphere-widget"]')
      const sphereTitleText = root.querySelector<HTMLElement>('[data-hud="sphere-title-text"]')
      const sphereTitleCaret = root.querySelector<HTMLElement>('[data-hud="sphere-title-caret"]')
      const sphereSubText = root.querySelector<HTMLElement>('[data-hud="sphere-sub-text"]')
      const sphereSubCaret = root.querySelector<HTMLElement>('[data-hud="sphere-sub-caret"]')
      const sphereStateText = root.querySelector<HTMLElement>('[data-hud="sphere-state-text"]')
      const sphereStateCaret = root.querySelector<HTMLElement>('[data-hud="sphere-state-caret"]')

      const currentT = tRef.current
      revealedLangRef.current = language

      const prefersReducedMotion = window.matchMedia(
        '(prefers-reduced-motion: reduce)',
      ).matches

      if (prefersReducedMotion) {
        ;[...h1Cells, ...destTitleCells].forEach((cell) => {
          const target = cell.dataset.targetChar ?? ''
          const live =
            cell.querySelector<HTMLElement>('[data-hud="h1-char-live"]') ??
            cell.querySelector<HTMLElement>('[data-hud="dest-char-live"]')
          if (live) live.textContent = target
        })
        if (heroPText) heroPText.textContent = currentT.hero.description
        if (destPText) destPText.textContent = currentT.destinationsPanel.description
        if (sphereTitleText) sphereTitleText.textContent = currentT.sphereStatus.title
        if (sphereSubText) sphereSubText.textContent = currentT.sphereStatus.subtitle
        if (sphereStateText) sphereStateText.textContent = currentT.sphereStatus.state

        gsap.set(
          [
            '[data-hud="hero-h2"]',
            '[data-hud="h1-char-live"]',
            '[data-hud="cta-item"]',
            '[data-hud="destinations"]',
            '[data-hud="dest-eyebrow"]',
            '[data-hud="dest-char-live"]',
            '[data-hud="dest-view-link"]',
            '[data-hud="destination-card"]',
            '[data-hud="sphere-widget"]',
          ],
          { autoAlpha: 1, opacity: 1, x: 0, y: 0, clipPath: 'none', filter: 'none' },
        )
        onCompleteRef.current?.()
        return
      }

      const masterTl = gsap.timeline({
        onComplete: () => {
          onCompleteRef.current?.()
        },
      })
      entranceTlRef.current = masterTl

      if (h2El) {
        masterTl.add(createLostSignalFlickerTimeline(h2El), 0)
      }

      masterTl.add(
        createAlphabetDecodeTimeline(h1Cells, '[data-hud="h1-char-live"]', {
          stagger: 0.045,
          baseDuration: 0.14,
          distanceDuration: 0.34,
        }),
        '>-0.04',
      )

      if (heroPText) {
        masterTl.add(
          createTypewriterTimeline(heroPText, currentT.hero.description, {
            duration: 1.7,
            caretEl: heroPCaret,
          }),
          '>-0.08',
        )
      }

      if (ctaItems.length > 0) {
        masterTl.to(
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

      // 1. Tarjeta EXPLORE THE RED SPHERE
      if (destPanel) {
        masterTl
          .set(destPanel, { autoAlpha: 1 }, '>+0.08')
          .to(
            destPanel,
            {
              clipPath: 'inset(0 0% 0 0)',
              duration: 0.58,
              ease: 'power3.inOut',
              clearProps: 'clipPath',
            },
            '<',
          )
      }

      if (destEyebrow) {
        masterTl.add(
          createTvTuneTimeline(destEyebrow, { intensity: 0.85, durationScale: 0.92 }),
          '>-0.1',
        )
      }

      masterTl.add(
        createAlphabetDecodeTimeline(destTitleCells, '[data-hud="dest-char-live"]', {
          stagger: 0.036,
          baseDuration: 0.12,
          distanceDuration: 0.26,
        }),
        '>-0.06',
      )

      if (destPText) {
        masterTl.add(
          createTypewriterTimeline(destPText, currentT.destinationsPanel.description, {
            duration: 1.05,
            caretEl: destPCaret,
          }),
          '>-0.06',
        )
      }

      if (destViewLink) {
        masterTl.add(
          createTvTuneTimeline(destViewLink, { intensity: 0.8, durationScale: 0.85 }),
          '>-0.04',
        )
      }

      // 2. Las 4 imágenes link una por una con efecto TV
      const cardsTl = gsap.timeline()
      destCards.forEach((card, index) => {
        cardsTl.add(
          createTvTuneTimeline(card, { intensity: 0.9, durationScale: 0.9 }),
          index * 0.16,
        )
      })
      masterTl.add(cardsTl, '>-0.06')

      // 3. Tarjeta RED SPHERE (TV + texto teclado)
      if (sphereWidget) {
        masterTl.add(
          createTvTuneTimeline(sphereWidget, { intensity: 0.95, durationScale: 0.95 }),
          '>+0.04',
        )
      }

      if (sphereTitleText) {
        masterTl.add(
          createTypewriterTimeline(sphereTitleText, currentT.sphereStatus.title, {
            duration: 0.34,
            caretEl: sphereTitleCaret,
          }),
          '>-0.08',
        )
      }
      if (sphereSubText) {
        masterTl.add(
          createTypewriterTimeline(sphereSubText, currentT.sphereStatus.subtitle, {
            duration: 0.24,
            caretEl: sphereSubCaret,
          }),
          '>-0.04',
        )
      }
      if (sphereStateText) {
        masterTl.add(
          createTypewriterTimeline(sphereStateText, currentT.sphereStatus.state, {
            duration: 0.26,
            caretEl: sphereStateCaret,
          }),
          '>-0.04',
        )
      }
    },
    { scope: sceneRef, dependencies: [isRevealed] },
  )

  // 2B. Sincronización en vivo al cambiar idioma desde el Footer (sin reiniciar toda la intro)
  useEffect(() => {
    const root = sceneRef.current
    if (!root) return

    if (!isRevealed) {
      gsap.set(['[data-hud="h1-char-live"]', '[data-hud="dest-char-live"]'], { opacity: 0 })
      return
    }

    if (revealedLangRef.current === null || revealedLangRef.current === language) return
    revealedLangRef.current = language

    entranceTlRef.current?.kill()
    entranceTlRef.current = null
    onCompleteRef.current?.()

    const h1Cells = gsap.utils.toArray<HTMLElement>('[data-hud="h1-char"]', root)
    const destTitleCells = gsap.utils.toArray<HTMLElement>('[data-hud="dest-char"]', root)
    ;[...h1Cells, ...destTitleCells].forEach((cell) => {
      const target = cell.dataset.targetChar ?? ''
      const live =
        cell.querySelector<HTMLElement>('[data-hud="h1-char-live"]') ??
        cell.querySelector<HTMLElement>('[data-hud="dest-char-live"]')
      if (live) {
        live.textContent = target
        gsap.set(live, { opacity: 1 })
      }
    })

    const syncText = (selector: string, text: string) => {
      const el = root.querySelector<HTMLElement>(selector)
      if (el) el.textContent = text
    }

    syncText('[data-hud="hero-p-text"]', t.hero.description)
    syncText('[data-hud="dest-p-text"]', t.destinationsPanel.description)
    syncText('[data-hud="sphere-title-text"]', t.sphereStatus.title)
    syncText('[data-hud="sphere-sub-text"]', t.sphereStatus.subtitle)
    syncText('[data-hud="sphere-state-text"]', t.sphereStatus.state)

    gsap.set(
      [
        '[data-hud="hero-p-caret"]',
        '[data-hud="dest-p-caret"]',
        '[data-hud="sphere-title-caret"]',
        '[data-hud="sphere-sub-caret"]',
        '[data-hud="sphere-state-caret"]',
      ],
      { opacity: 0 },
    )
    gsap.set(
      [
        '[data-hud="hero-h2"]',
        '[data-hud="cta-item"]',
        '[data-hud="destinations"]',
        '[data-hud="dest-eyebrow"]',
        '[data-hud="dest-view-link"]',
        '[data-hud="destination-card"]',
        '[data-hud="sphere-widget"]',
      ],
      { autoAlpha: 1, x: 0, y: 0, clipPath: 'none', clearProps: 'filter' },
    )
  }, [language, isRevealed, t])

  // 3. Salida del Hero (t = 1.5s de hero-background-end.webm):
  //    Red Sphere Status se recoge hacia la derecha; los demás elementos hacia la izquierda.
  useGSAP(
    () => {
      if (!isExiting || !sceneRef.current) return

      const exitTl = gsap.timeline()

      // Tarjeta "Red Sphere Status" -> derecha
      exitTl.to(
        '[data-hud="sphere-widget"]',
        {
          x: '125%',
          autoAlpha: 0,
          duration: 0.78,
          ease: 'power3.in',
        },
        0,
      )

      // Demás elementos del Hero -> izquierda (recogidos de la interfaz)
      exitTl.to(
        ['[data-hud="hero-copy"]', '[data-hud="cta-group"]', '[data-hud="destinations"]'],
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
    <div
      ref={sceneRef}
      className={styles.scene}
      data-hud-revealed={isRevealed ? 'true' : 'false'}
      data-scene-exiting={isExiting ? 'true' : 'false'}
    >
      <div className={styles.middleBand}>
        <HeroCore
          onEnterSphere={() => onNavigateScene('locations')}
          onWatchTrailer={() => setIsTrailerOpen(true)}
        />
      </div>

      <div className={styles.bottomDock}>
        <DestinationsPanel
          onSelectDestination={handleOpenDestination}
          onViewMap={() => setIsMapOpen(true)}
        />
        <RedSphereWidget animateIdle={!isExiting} />
      </div>

      <DestinationModal
        destination={isExiting ? null : selectedDestination}
        onClose={() => setSelectedDestinationId(null)}
      />

      <RedSphereMapModal
        isOpen={!isExiting && isMapOpen}
        onClose={() => setIsMapOpen(false)}
      />

      <TrailerModal
        isOpen={!isExiting && isTrailerOpen}
        onClose={() => setIsTrailerOpen(false)}
      />
    </div>
  )
}
