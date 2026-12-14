import { useCallback, useEffect, useId, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import gsap from 'gsap'
import { useGSAP } from '@gsap/react'
import { HudButton } from '../HudButton'
import { createTvTuneTimeline } from '../../animations/hudChoreography'
import { useLanguage } from '../../i18n'
import type {
  MapControlMode,
  ProjectedMapNode,
  RedSphereMapController,
} from '../../three/createRedSphereMapScene'
import styles from './RedSphereMapModal.module.css'

gsap.registerPlugin(useGSAP)

export interface RedSphereMapModalProps {
  isOpen: boolean
  onClose: () => void
}

interface BoxSize {
  width: number
  height: number
}

function buildModalChamferPath(
  w: number,
  h: number,
  inset: number,
  cut: number,
): { path: string; perimeter: number } {
  const x0 = inset
  const y0 = inset
  const x1 = Math.max(inset + 4, w - inset)
  const y1 = Math.max(inset + 4, h - inset)
  const c = Math.min(cut, (x1 - x0) * 0.12, (y1 - y0) * 0.12)

  const path = [
    `M ${x0 + c} ${y0}`,
    `L ${x1 - c} ${y0}`,
    `L ${x1} ${y0 + c}`,
    `L ${x1} ${y1 - c}`,
    `L ${x1 - c} ${y1}`,
    `L ${x0 + c} ${y1}`,
    `L ${x0} ${y1 - c}`,
    `L ${x0} ${y0 + c}`,
    'Z',
  ].join(' ')

  const straight = 2 * (x1 - x0 - 2 * c) + 2 * (y1 - y0 - 2 * c)
  const diagonals = 4 * Math.SQRT2 * c
  const perimeter = Math.max(100, Math.round(straight + diagonals))

  return { path, perimeter }
}

/**
 * Modal de mapa táctico 3D de la Red Esfera (abierto desde "VIEW MAP" en el Hero):
 * - Más grande que los modales de ubicación, con borde rojo láser animado.
 * - Apertura y cierre tipo holograma parpadeante.
 * - Mapa 3D tipo radar fijo en Three.js (no rotar ni mover) con líneas rojas,
 *   5 ubicaciones marcadas y línea de recorrido conectándolas.
 * - Botón inferior derecho gris -> hover rojo para cerrar.
 */
export function RedSphereMapModal({ isOpen, onClose }: RedSphereMapModalProps) {
  const { t } = useLanguage()
  const overlayRef = useRef<HTMLDivElement | null>(null)
  const dialogRef = useRef<HTMLDivElement | null>(null)
  const viewportRef = useRef<HTMLDivElement | null>(null)
  const canvasRef = useRef<HTMLCanvasElement | null>(null)
  const controllerRef = useRef<RedSphereMapController | null>(null)
  const markerElsRef = useRef<Record<string, HTMLDivElement | null>>({})
  const isClosingRef = useRef(false)
  const glowFilterId = useId()

  const [size, setSize] = useState<BoxSize>({ width: 1120, height: 680 })
  const [projectedNodes, setProjectedNodes] = useState<ProjectedMapNode[]>([])
  const [controlMode, setControlMode] = useState<MapControlMode>('pan')

  const handleAnimatedClose = useCallback(() => {
    if (isClosingRef.current) return
    isClosingRef.current = true

    const dialog = dialogRef.current
    const overlay = overlayRef.current

    const prefersReducedMotion = window.matchMedia(
      '(prefers-reduced-motion: reduce)',
    ).matches

    if (prefersReducedMotion || !dialog || !overlay) {
      isClosingRef.current = false
      onClose()
      return
    }

    const closeTl = gsap.timeline({
      onComplete: () => {
        isClosingRef.current = false
        onClose()
      },
    })

    closeTl
      .to(dialog, {
        autoAlpha: 0.35,
        filter: 'brightness(2.2) contrast(1.6)',
        duration: 0.05,
        ease: 'steps(1)',
      })
      .to(dialog, {
        autoAlpha: 0.9,
        scaleY: 0.72,
        duration: 0.05,
        ease: 'steps(1)',
      })
      .to(dialog, {
        autoAlpha: 0,
        scaleY: 0.03,
        scaleX: 0.94,
        duration: 0.16,
        ease: 'power3.in',
      })
      .to(
        overlay,
        {
          autoAlpha: 0,
          duration: 0.16,
          ease: 'power2.out',
        },
        '-=0.08',
      )
  }, [onClose])

  // Medición del marco octogonal SVG
  useEffect(() => {
    if (!isOpen) return
    const el = dialogRef.current
    if (!el) return

    const measure = () => {
      const w = el.offsetWidth
      const h = el.offsetHeight
      if (w > 0 && h > 0) {
        setSize((prev) => (prev.width === w && prev.height === h ? prev : { width: w, height: h }))
      }
    }

    measure()
    const observer = new ResizeObserver(measure)
    observer.observe(el)
    return () => observer.disconnect()
  }, [isOpen])

  // Cierre con Escape
  useEffect(() => {
    if (!isOpen) return
    isClosingRef.current = false

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        handleAnimatedClose()
      }
    }

    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [isOpen, handleAnimatedClose])

  // Carga diferida del mapa radar 3D en Three.js (interactivo en responsive <= 1024px)
  useEffect(() => {
    if (!isOpen) return
    const canvas = canvasRef.current
    const wrap = viewportRef.current
    if (!canvas || !wrap) return

    let disposed = false
    let controller: RedSphereMapController | null = null
    let observer: ResizeObserver | null = null
    const mq = window.matchMedia('(max-width: 1024px)')

    const applyMarkerDomPositions = (nodes: ProjectedMapNode[]) => {
      nodes.forEach((node) => {
        const el = markerElsRef.current[node.id]
        if (!el) return
        el.style.left = `${node.xPct}%`
        el.style.top = `${node.yPct}%`
        el.style.opacity = node.visible === false ? '0' : '1'
      })
    }

    const handleMediaChange = (e: MediaQueryListEvent) => {
      controller?.setInteractive(e.matches)
    }

    void import('../../three/createRedSphereMapScene').then(({ createRedSphereMapScene }) => {
      if (disposed) return

      controller = createRedSphereMapScene(canvas, {
        interactive: mq.matches,
        onProjectUpdate: applyMarkerDomPositions,
      })
      controllerRef.current = controller

      const syncSize = () => {
        const w = wrap.clientWidth
        const h = wrap.clientHeight
        if (w > 0 && h > 0 && controller) {
          const nodes = controller.resize(w, h)
          setProjectedNodes(nodes)
        }
      }

      syncSize()
      observer = new ResizeObserver(syncSize)
      observer.observe(wrap)
      mq.addEventListener('change', handleMediaChange)
    })

    return () => {
      disposed = true
      mq.removeEventListener('change', handleMediaChange)
      observer?.disconnect()
      controller?.dispose()
      controllerRef.current = null
    }
  }, [isOpen])

  const handleToggleControlMode = () => {
    const next: MapControlMode = controlMode === 'pan' ? 'orbit' : 'pan'
    setControlMode(next)
    controllerRef.current?.setControlMode(next)
  }

  // Coreografía de apertura idéntica a los modales de ubicación (holograma parpadeante)
  useGSAP(
    () => {
      if (!isOpen || !overlayRef.current || !dialogRef.current) return

      const overlay = overlayRef.current
      const dialog = dialogRef.current
      const hudHeader = dialog.querySelector<HTMLElement>('[data-map="hud-header"]')
      const mapStage = dialog.querySelector<HTMLElement>('[data-map="canvas-stage"]')
      const closeWrap = dialog.querySelector<HTMLElement>('[data-map="close-wrap"]')

      const prefersReducedMotion = window.matchMedia(
        '(prefers-reduced-motion: reduce)',
      ).matches

      const animatedEls = [hudHeader, mapStage, closeWrap].filter(
        (el): el is HTMLElement => el !== null,
      )

      if (prefersReducedMotion) {
        gsap.set([overlay, dialog, ...animatedEls], {
          autoAlpha: 1,
          scaleX: 1,
          scaleY: 1,
          x: 0,
          y: 0,
          filter: 'none',
        })
        return
      }

      gsap.set(overlay, { autoAlpha: 0 })
      gsap.set(dialog, {
        autoAlpha: 0,
        scaleX: 0.92,
        scaleY: 0.04,
        transformOrigin: 'center center',
        filter: 'brightness(2.6) contrast(1.8)',
      })
      if (animatedEls.length > 0) {
        gsap.set(animatedEls, { autoAlpha: 0 })
      }

      const tl = gsap.timeline()

      // 1. Apertura del modal como holograma parpadeante
      tl.to(overlay, {
        autoAlpha: 1,
        duration: 0.2,
        ease: 'power2.out',
      })
        .to(
          dialog,
          {
            autoAlpha: 0.88,
            scaleX: 1,
            scaleY: 1.025,
            duration: 0.14,
            ease: 'power3.out',
          },
          0.04,
        )
        .to(dialog, {
          autoAlpha: 0.16,
          skewX: -3,
          scaleY: 0.97,
          duration: 0.045,
          ease: 'steps(1)',
        })
        .to(dialog, {
          autoAlpha: 0.94,
          skewX: 2.5,
          scaleY: 1.01,
          filter: 'brightness(1.7) contrast(1.35)',
          duration: 0.05,
          ease: 'steps(1)',
        })
        .to(dialog, {
          autoAlpha: 0.28,
          skewX: -1.5,
          duration: 0.04,
          ease: 'steps(1)',
        })
        .to(dialog, {
          autoAlpha: 1,
          skewX: 0,
          scaleY: 1,
          filter: 'brightness(1) contrast(1)',
          duration: 0.16,
          ease: 'power2.out',
          clearProps: 'filter,skewX',
        })

      // 2. Sintonización del visor radar 3D + cabecera táctica + botón cerrar
      if (mapStage) {
        tl.add(
          createTvTuneTimeline(mapStage, { intensity: 0.85, durationScale: 0.85 }),
          '>-0.04',
        )
      }
      if (hudHeader) {
        tl.add(
          createTvTuneTimeline(hudHeader, { intensity: 0.75, durationScale: 0.8 }),
          '<-0.12',
        )
      }
      if (closeWrap) {
        tl.to(
          closeWrap,
          {
            autoAlpha: 1,
            y: 0,
            duration: 0.34,
            ease: 'power2.out',
          },
          '>-0.1',
        )
      }
    },
    { dependencies: [isOpen] },
  )

  if (!isOpen) return null

  const { width, height } = size
  const cut = Math.round(Math.min(28, Math.max(16, width * 0.024)))
  const { path: borderPath, perimeter } = buildModalChamferPath(width, height, 2, cut)
  const beamLength = Math.round(perimeter * 0.22)

  return createPortal(
    <div
      ref={overlayRef}
      className={styles.overlay}
      role="dialog"
      aria-modal="true"
      aria-label={t.mapModal.ariaLabel}
      onClick={(e) => {
        if (e.target === overlayRef.current) {
          handleAnimatedClose()
        }
      }}
    >
      <div
        ref={dialogRef}
        className={styles.dialog}
        style={
          {
            '--modal-cut': `${cut}px`,
            '--modal-perimeter': perimeter,
            '--modal-beam': beamLength,
            '--modal-gap': perimeter - beamLength,
          } as React.CSSProperties
        }
      >
        {/* Borde rojo láser octogonal con haz luminoso recorriendo el perímetro */}
        <svg
          className={styles.laserSvg}
          width={width}
          height={height}
          viewBox={`0 0 ${width} ${height}`}
          fill="none"
          aria-hidden="true"
        >
          <defs>
            <filter id={glowFilterId} x="-15%" y="-15%" width="130%" height="130%">
              <feGaussianBlur stdDeviation="3.4" result="blur" />
              <feMerge>
                <feMergeNode in="blur" />
                <feMergeNode in="SourceGraphic" />
              </feMerge>
            </filter>
          </defs>

          <path d={borderPath} className={styles.dialogFill} />
          <path d={borderPath} className={styles.laserBase} />
          <path
            d={borderPath}
            className={styles.laserBeamGlow}
            filter={`url(#${glowFilterId})`}
          />
          <path d={borderPath} className={styles.laserBeamCore} />
        </svg>

        {/* Interior completo del modal ocupado por el mapa radar 3D */}
        <div className={styles.inner}>
          <div ref={viewportRef} className={styles.radarViewport} data-map="canvas-stage">
            <canvas ref={canvasRef} className={styles.canvas} />
            <div className={styles.radarScanlines} aria-hidden="true" />
            <div className={styles.radarVignette} aria-hidden="true" />

            {/* Etiquetas tácticas proyectadas sobre las 5 ubicaciones 3D */}
            <div className={styles.markersLayer} aria-hidden="false">
              {projectedNodes.map((node) => {
                const translated = t.mapModal.nodes[node.id]
                return (
                  <div
                    key={node.id}
                    ref={(el) => {
                      markerElsRef.current[node.id] = el
                    }}
                    className={`${styles.marker} ${node.isCore ? styles.markerCore : ''}`}
                    style={{
                      left: `${node.xPct}%`,
                      top: `${node.yPct}%`,
                      opacity: node.visible === false ? 0 : 1,
                    }}
                  >
                    <span className={styles.markerLead} aria-hidden="true" />
                    <div className={styles.markerTag}>
                      <span className={styles.markerIndex}>{node.index}</span>
                      <div className={styles.markerText}>
                        <span className={styles.markerLabel}>
                          {translated?.label ?? node.label}
                        </span>
                        <span className={styles.markerSector}>
                          {translated?.sector ?? node.sector}
                        </span>
                      </div>
                    </div>
                  </div>
                )
              })}
            </div>
          </div>

          {/* Cabecera táctica discreta superior izquierda */}
          <div className={styles.hudHeader} data-map="hud-header">
            <div className={styles.hudEyebrowRow}>
              <span className={styles.liveDot} aria-hidden="true" />
              <span className={styles.hudEyebrow}>{t.mapModal.eyebrow}</span>
            </div>
            <h1 className={styles.hudTitle}>{t.mapModal.title}</h1>
            <span className={styles.mobileHint}>{t.mapModal.mobileHint}</span>
          </div>

          {/* Controles táctiles/puntero para mover, rotar y hacer zoom (solo responsive <= 1024px) */}
          <div className={styles.mobileControls}>
            <button
              type="button"
              className={`${styles.ctrlBtn} ${styles.ctrlModeBtn} ${
                controlMode === 'orbit' ? styles.ctrlActive : ''
              }`}
              onClick={handleToggleControlMode}
            >
              {controlMode === 'pan' ? t.mapModal.panMode : t.mapModal.orbitMode}
            </button>
            <button
              type="button"
              className={styles.ctrlBtn}
              aria-label={t.mapModal.zoomInAria}
              onClick={() => controllerRef.current?.zoomBy(-2.2)}
            >
              +
            </button>
            <button
              type="button"
              className={styles.ctrlBtn}
              aria-label={t.mapModal.zoomOutAria}
              onClick={() => controllerRef.current?.zoomBy(2.2)}
            >
              −
            </button>
            <button
              type="button"
              className={styles.ctrlBtn}
              aria-label={t.mapModal.resetAria}
              onClick={() => controllerRef.current?.resetView()}
            >
              ⟲
            </button>
          </div>

          {/* Leyenda discreta inferior izquierda (escritorio) */}
          <div className={styles.routeLegend} aria-hidden="true">
            <span className={styles.legendLine} />
            <span>{t.mapModal.legend}</span>
          </div>

          {/* Botón cerrar en la esquina inferior derecha (gris -> hover rojo) */}
          <div className={styles.closeCorner} data-map="close-wrap">
            <HudButton
              label={t.mapModal.closeLabel}
              icon="reticle"
              onClick={handleAnimatedClose}
            />
          </div>
        </div>
      </div>
    </div>,
    document.body,
  )
}
