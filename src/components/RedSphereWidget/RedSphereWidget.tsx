import { useEffect, useRef, useState } from 'react'
import { HERO_CONTENT } from '../../data/heroData'
import type { RedSphereController } from '../../three/createRedSphereScene'
import styles from './RedSphereWidget.module.css'

export interface RedSphereWidgetProps {
  animateIdle?: boolean
}

interface BoxSize {
  width: number
  height: number
}

function buildWidgetFrame(w: number, h: number): string {
  const cut = Math.round(Math.min(18, Math.max(12, h * 0.09)))
  return [
    `M ${cut} 1`,
    `L ${w - cut} 1`,
    `L ${w - 1} ${cut}`,
    `L ${w - 1} ${h - cut}`,
    `L ${w - cut} ${h - 1}`,
    `L ${cut} ${h - 1}`,
    `L 1 ${h - cut}`,
    `L 1 ${cut}`,
    'Z',
  ].join(' ')
}

export function RedSphereWidget({ animateIdle = true }: RedSphereWidgetProps) {
  const widgetRef = useRef<HTMLElement | null>(null)
  const canvasWrapRef = useRef<HTMLDivElement | null>(null)
  const canvasRef = useRef<HTMLCanvasElement | null>(null)
  const [size, setSize] = useState<BoxSize>({ width: 320, height: 210 })

  // Medición del marco HUD achaflanado (sin re-renders si el tamaño redondeado no cambia)
  useEffect(() => {
    const el = widgetRef.current
    if (!el) return

    const update = () => {
      const rect = el.getBoundingClientRect()
      const w = Math.round(rect.width)
      const h = Math.round(rect.height)
      if (w > 0 && h > 0) {
        setSize((prev) => (prev.width === w && prev.height === h ? prev : { width: w, height: h }))
      }
    }

    update()
    const observer = new ResizeObserver(update)
    observer.observe(el)
    return () => observer.disconnect()
  }, [])

  // Carga diferida (code-splitting) de Three.js para que el arranque y Preloader sean instantáneos
  useEffect(() => {
    const canvas = canvasRef.current
    const wrap = canvasWrapRef.current
    if (!canvas || !wrap) return

    let disposed = false
    let controller: RedSphereController | null = null
    let observer: ResizeObserver | null = null

    void import('../../three/createRedSphereScene').then(({ createRedSphereScene }) => {
      if (disposed) return

      controller = createRedSphereScene(canvas, { animateIdle })

      const syncCanvasSize = () => {
        const rect = wrap.getBoundingClientRect()
        if (rect.width > 0 && rect.height > 0) {
          controller?.resize(rect.width, rect.height)
        }
      }

      syncCanvasSize()
      observer = new ResizeObserver(syncCanvasSize)
      observer.observe(wrap)
    })

    return () => {
      disposed = true
      observer?.disconnect()
      controller?.dispose()
    }
  }, [animateIdle])

  const { width, height } = size
  const framePath = buildWidgetFrame(width, height)
  const { sphereStatus } = HERO_CONTENT

  return (
    <aside
      ref={widgetRef}
      className={styles.widget}
      aria-label="Red Sphere 3D Network Map and Status"
      data-hud="sphere-widget"
    >
      {/* Marco exterior HUD achaflanado */}
      <svg
        className={styles.frameSvg}
        width={width}
        height={height}
        viewBox={`0 0 ${width} ${height}`}
        fill="none"
        aria-hidden="true"
      >
        <path d={framePath} className={styles.frameFill} />
        <path d={framePath} className={styles.frameBorder} />
        {/* Acentos finos superior e inferior */}
        <line
          x1={Math.round(width * 0.54)}
          y1={1}
          x2={Math.round(width * 0.86)}
          y2={1}
          className={styles.frameAccent}
        />
        <line
          x1={Math.round(width * 0.14)}
          y1={height - 1}
          x2={Math.round(width * 0.44)}
          y2={height - 1}
          className={styles.frameAccent}
        />
      </svg>

      <div className={styles.content}>
        {/* Izquierda: Canvas WebGL Three.js */}
        <div ref={canvasWrapRef} className={styles.sphereViewport}>
          <canvas ref={canvasRef} className={styles.canvas} />
        </div>

        {/* Derecha: Telemetría con tipeado estilo teclado + punto lento CSS + espectro CSS en GPU */}
        <div className={styles.telemetry}>
          <div className={styles.headerBlock}>
            <span className={styles.typedSlot}>
              <span className={`${styles.title} ${styles.ghost}`} aria-hidden="true">
                {sphereStatus.title}
              </span>
              <span className={`${styles.title} ${styles.live}`} aria-label={sphereStatus.title}>
                <span data-hud="sphere-title-text" />
                <span className={styles.caret} data-hud="sphere-title-caret" aria-hidden="true" />
              </span>
            </span>

            <span className={styles.typedSlot}>
              <span className={`${styles.subtitle} ${styles.ghost}`} aria-hidden="true">
                {sphereStatus.subtitle}
              </span>
              <span
                className={`${styles.subtitle} ${styles.live}`}
                aria-label={sphereStatus.subtitle}
              >
                <span data-hud="sphere-sub-text" />
                <span className={styles.caret} data-hud="sphere-sub-caret" aria-hidden="true" />
              </span>
            </span>
          </div>

          <div className={styles.statusRow}>
            <span
              className={styles.statusDot}
              data-hud="sphere-dot"
              aria-hidden="true"
            />
            <span className={styles.typedSlot}>
              <span className={`${styles.statusText} ${styles.ghost}`} aria-hidden="true">
                {sphereStatus.state}
              </span>
              <span
                className={`${styles.statusText} ${styles.live}`}
                aria-label={sphereStatus.state}
              >
                <span data-hud="sphere-state-text" />
                <span className={styles.caret} data-hud="sphere-state-caret" aria-hidden="true" />
              </span>
            </span>
          </div>

          <div className={styles.spectrum} aria-hidden="true">
            {sphereStatus.signalBars.map((level, i) => (
              <span
                key={i}
                className={styles.bar}
                style={
                  {
                    '--bar-level': `${level}%`,
                    '--bar-dur': `${0.82 + ((i * 19) % 7) * 0.11}s`,
                    '--bar-delay': `${-((i * 0.17) % 1.1)}s`,
                  } as React.CSSProperties
                }
              />
            ))}
          </div>
        </div>
      </div>
    </aside>
  )
}
