import { useRef } from 'react'
import gsap from 'gsap'
import { useGSAP } from '@gsap/react'
import { Header } from '../../components/Header'
import { HudLeftRail } from '../../components/HudLeftRail'
import { HeroCore } from '../../components/HeroCore'
import { SideNav } from '../../components/SideNav'
import { DestinationsPanel } from '../../components/DestinationsPanel'
import { RedSphereWidget } from '../../components/RedSphereWidget'
import { FooterStrip } from '../../components/FooterStrip'
import {
  createAlphabetDecodeTimeline,
  createLostSignalFlickerTimeline,
  createTvTuneTimeline,
  createTypewriterTimeline,
} from '../../animations/hudChoreography'
import { HERO_CONTENT, type LanguageCode } from '../../data/heroData'
import type { SceneId } from '../../data/mediaSlots'
import styles from './HeroScene.module.css'

gsap.registerPlugin(useGSAP)

export interface HeroSceneProps {
  activeScene: SceneId
  onSelectScene: (sceneId: SceneId) => void
  language: LanguageCode
  onSelectLanguage: (lang: LanguageCode) => void
  /** Activa al finalizar el Preloader (t = 0s del video intro de 10s) */
  isStageStarted: boolean
  /** Activa al segundo 4s del video WebM para iniciar la coreografía completa del Hero */
  isHeroRevealed: boolean
}

/**
 * Escena 01 — Coreografía maestra GSAP:
 * - t = 0s (post-preloader): Footer + Rail izquierdo con escáner láser + sintonización TV del Header.
 * - t = 4s del WebM:
 *   0. Hero: H2 (señal perdida TV) -> H1 (A-Z letra por letra) -> P (teclado) -> 2 CTAs.
 *   1. Tarjeta EXPLORE THE RED SPHERE: despliegue izq->der -> H2 (TV) -> Título (A-Z) -> P (teclado) -> VIEW MAP (TV).
 *   2. 4 imágenes link (THE CITY, THE SEWERS, THE ACADEMY, THE NET TERMINAL): una por una con efecto TV.
 *   3. Tarjeta RED SPHERE: aparición efecto TV + texto estilo teclado + esfera Three.js + barras en vivo + punto lento.
 *   4. Menú lateral derecho (último elemento): track + opciones 01..04 una por una con efecto TV.
 */
export function HeroScene({
  activeScene,
  onSelectScene,
  language,
  onSelectLanguage,
  isStageStarted,
  isHeroRevealed,
}: HeroSceneProps) {
  const sceneRef = useRef<HTMLDivElement | null>(null)

  // 1. Estado inicial oculto antes de que termine el Preloader
  useGSAP(
    () => {
      const root = sceneRef.current
      if (!root) return

      const mm = gsap.matchMedia()

      // Footer y rail izquierdo (entran en t = 0s post-preloader)
      gsap.set(['[data-hud="footer"]', '[data-hud="rail"]'], { autoAlpha: 0 })

      // Header (sintonización TV en t = 0.45s..2.6s)
      gsap.set('[data-hud="header"]', { autoAlpha: 1 })
      gsap.set('[data-hud="header-item"]', {
        autoAlpha: 0,
        x: -6,
        skewX: 8,
        scaleY: 0.78,
        filter: 'brightness(2.2) contrast(1.6)',
      })

      // Bloque Hero Core (entra en t = 4s)
      gsap.set('[data-hud="hero-h2"]', { autoAlpha: 0, x: -5 })
      gsap.set('[data-hud="h1-char-live"]', { opacity: 0 })
      gsap.set('[data-hud="hero-p-caret"]', { opacity: 0 })
      gsap.set('[data-hud="cta-item"]', { autoAlpha: 0, y: 10 })

      // Tarjeta EXPLORE THE RED SPHERE (se despliega de izquierda a derecha)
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

      // Tarjeta RED SPHERE (Three.js + texto teclado)
      gsap.set('[data-hud="sphere-widget"]', { autoAlpha: 0 })
      gsap.set(
        [
          '[data-hud="sphere-title-caret"]',
          '[data-hud="sphere-sub-caret"]',
          '[data-hud="sphere-state-caret"]',
        ],
        { opacity: 0 },
      )

      // Menú lateral derecho (cuarto y último elemento: track + opciones una por una)
      gsap.set('[data-hud="side-nav"]', { autoAlpha: 1 })
      gsap.set(['[data-hud="side-nav-track"]', '[data-hud="side-nav-item"]'], {
        autoAlpha: 0,
      })

      // Vaciamos inicialmente todos los textos tipeados por teclado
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
        gsap.set('[data-hud="side-nav"]', {
          x: 0,
          y: 12,
          transformOrigin: 'right center',
        })
      })

      return () => mm.revert()
    },
    { scope: sceneRef },
  )

  // 2. Fase A (t = 0s post-preloader): Footer + Rail izquierdo láser + sintonización TV del Header
  useGSAP(
    () => {
      if (!isStageStarted || !sceneRef.current) return

      const prefersReducedMotion = window.matchMedia(
        '(prefers-reduced-motion: reduce)',
      ).matches

      if (prefersReducedMotion) {
        gsap.set(
          ['[data-hud="footer"]', '[data-hud="rail"]', '[data-hud="header-item"]'],
          { autoAlpha: 1, x: 0, skewX: 0, scaleY: 1, filter: 'none' },
        )
        return
      }

      const introTl = gsap.timeline()

      introTl.to(
        ['[data-hud="footer"]', '[data-hud="rail"]'],
        {
          autoAlpha: 1,
          duration: 0.45,
          ease: 'power2.out',
        },
        0,
      )

      const headerItems = gsap.utils.toArray<HTMLElement>(
        '[data-hud="header-item"]',
        sceneRef.current,
      )
      headerItems.forEach((item, index) => {
        introTl.add(createTvTuneTimeline(item), 0.45 + index * 0.52)
      })
    },
    { scope: sceneRef, dependencies: [isStageStarted] },
  )

  // 3. Fase B (t = 4s del video): Hero -> Destinations -> 4 Cards -> Red Sphere -> SideNav
  useGSAP(
    () => {
      if (!isHeroRevealed || !sceneRef.current) return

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

      const sideNavTrack = root.querySelector<HTMLElement>('[data-hud="side-nav-track"]')
      const sideNavItems = gsap.utils.toArray<HTMLElement>('[data-hud="side-nav-item"]', root)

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
        if (heroPText) heroPText.textContent = HERO_CONTENT.hero.description
        if (destPText) destPText.textContent = HERO_CONTENT.destinationsPanel.description
        if (sphereTitleText) sphereTitleText.textContent = HERO_CONTENT.sphereStatus.title
        if (sphereSubText) sphereSubText.textContent = HERO_CONTENT.sphereStatus.subtitle
        if (sphereStateText) sphereStateText.textContent = HERO_CONTENT.sphereStatus.state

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
            '[data-hud="side-nav-track"]',
            '[data-hud="side-nav-item"]',
          ],
          { autoAlpha: 1, opacity: 1, x: 0, y: 0, clipPath: 'none', filter: 'none' },
        )
        return
      }

      const masterTl = gsap.timeline()

      // =======================================================================
      // 0. HERO CORE (configuración aprobada y base reutilizable para el proyecto)
      // =======================================================================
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
          createTypewriterTimeline(heroPText, HERO_CONTENT.hero.description, {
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

      // =======================================================================
      // 1. TARJETA "EXPLORE THE RED SPHERE":
      //    Despliegue izq -> der + texto H2 (TV) -> Título (A-Z) -> P (teclado) -> VIEW MAP (TV)
      // =======================================================================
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
          createTypewriterTimeline(destPText, HERO_CONTENT.destinationsPanel.description, {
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

      // =======================================================================
      // 2. LAS 4 IMÁGENES LINK (THE CITY, THE SEWERS, THE ACADEMY, THE NET TERMINAL):
      //    Una por una con efecto de sintonización de canal de TV
      // =======================================================================
      const cardsTl = gsap.timeline()
      destCards.forEach((card, index) => {
        cardsTl.add(
          createTvTuneTimeline(card, { intensity: 0.9, durationScale: 0.9 }),
          index * 0.16,
        )
      })
      masterTl.add(cardsTl, '>-0.06')

      // =======================================================================
      // 3. TARJETA "RED SPHERE" (Three.js + barras en vivo + punto lento):
      //    Aparición efecto TV + contenido texto tipeado estilo teclado
      // =======================================================================
      if (sphereWidget) {
        masterTl.add(
          createTvTuneTimeline(sphereWidget, { intensity: 0.95, durationScale: 0.95 }),
          '>+0.04',
        )
      }

      if (sphereTitleText) {
        masterTl.add(
          createTypewriterTimeline(sphereTitleText, HERO_CONTENT.sphereStatus.title, {
            duration: 0.34,
            caretEl: sphereTitleCaret,
          }),
          '>-0.08',
        )
      }
      if (sphereSubText) {
        masterTl.add(
          createTypewriterTimeline(sphereSubText, HERO_CONTENT.sphereStatus.subtitle, {
            duration: 0.24,
            caretEl: sphereSubCaret,
          }),
          '>-0.04',
        )
      }
      if (sphereStateText) {
        masterTl.add(
          createTypewriterTimeline(sphereStateText, HERO_CONTENT.sphereStatus.state, {
            duration: 0.26,
            caretEl: sphereStateCaret,
          }),
          '>-0.04',
        )
      }

      // =======================================================================
      // 4. ÚLTIMO ELEMENTO — MENÚ LATERAL DERECHO:
      //    Track + opciones 01..04 una por una con efecto de sintonización de TV
      // =======================================================================
      const sideNavTl = gsap.timeline()
      if (sideNavTrack) {
        sideNavTl.add(
          createTvTuneTimeline(sideNavTrack, { intensity: 0.65, durationScale: 0.8 }),
          0,
        )
      }
      sideNavItems.forEach((item, index) => {
        sideNavTl.add(
          createTvTuneTimeline(item, { intensity: 0.85, durationScale: 0.85 }),
          0.08 + index * 0.16,
        )
      })
      masterTl.add(sideNavTl, '>+0.04')
    },
    { scope: sceneRef, dependencies: [isHeroRevealed] },
  )

  return (
    <div
      ref={sceneRef}
      className={styles.scene}
      data-stage-started={isStageStarted ? 'true' : 'false'}
      data-hud-revealed={isHeroRevealed ? 'true' : 'false'}
    >
      <Header />

      <HudLeftRail isScanning={isStageStarted} />

      <div className={styles.middleBand}>
        <HeroCore
          onEnterSphere={() => onSelectScene('locations')}
          onWatchTrailer={() => onSelectScene('lore')}
        />
        <SideNav activeScene={activeScene} onSelectScene={onSelectScene} />
      </div>

      <div className={styles.bottomDock}>
        <DestinationsPanel
          onSelectDestination={() => onSelectScene('locations')}
          onViewMap={() => onSelectScene('locations')}
        />
        <RedSphereWidget animateIdle />
      </div>

      <FooterStrip language={language} onSelectLanguage={onSelectLanguage} />
    </div>
  )
}
