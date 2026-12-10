import { useEffect, useId, useRef, useState } from 'react'
import styles from './HudButton.module.css'

export interface HudButtonProps {
  label: string
  icon?: 'reticle' | 'play' | 'none'
  showArrow?: boolean
  onClick?: () => void
  className?: string
}

interface BoxSize {
  width: number
  height: number
}

/**
 * Genera el trazado SVG de un octágono achaflanado exacto a 45° con remates suaves.
 */
function buildChamferPath(w: number, h: number, inset: number, cut: number): string {
  const x0 = inset
  const y0 = inset
  const x1 = Math.max(inset + 2, w - inset)
  const y1 = Math.max(inset + 2, h - inset)
  const c = Math.min(cut, (x1 - x0) * 0.25, (y1 - y0) * 0.42)

  return [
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
}

/**
 * Botón CTA HUD fiel al mockup:
 * - En reposo: aspecto gris metálico achaflanado (como WATCH TRAILER).
 * - En hover/focus: se ilumina en rojo carmesí con línea roja perimetral envolvente y mira activa (como ENTER THE RED SPHERE).
 */
export function HudButton({
  label,
  icon = 'reticle',
  showArrow = false,
  onClick,
  className,
}: HudButtonProps) {
  const buttonRef = useRef<HTMLButtonElement | null>(null)
  const glowFilterId = useId()
  const [size, setSize] = useState<BoxSize>({ width: 260, height: 52 })

  useEffect(() => {
    const el = buttonRef.current
    if (!el) return

    const updateSize = () => {
      const w = el.offsetWidth
      const h = el.offsetHeight
      if (w > 0 && h > 0) {
        setSize((prev) => (prev.width === w && prev.height === h ? prev : { width: w, height: h }))
      }
    }

    updateSize()
    const observer = new ResizeObserver(updateSize)
    observer.observe(el)
    return () => observer.disconnect()
  }, [])

  const { width, height } = size
  const outerPad = 5
  const cutInner = Math.round(Math.min(11, height * 0.22))
  const cutOuter = cutInner + 2

  const outerPath = buildChamferPath(width, height, 1.25, cutOuter)
  const innerPath = buildChamferPath(width, height, outerPad, cutInner)
  const perimeterApprox = Math.round((width + height) * 2.15)

  return (
    <button
      ref={buttonRef}
      type="button"
      onClick={onClick}
      className={`${styles.button} ${className ?? ''}`}
      style={{ '--btn-perimeter': perimeterApprox } as React.CSSProperties}
    >
      {/* Marco geométrico SVG exacto (nunca deforma los chaflanes a 45°) */}
      <svg
        className={styles.frameSvg}
        width={width}
        height={height}
        viewBox={`0 0 ${width} ${height}`}
        fill="none"
        aria-hidden="true"
      >
        <defs>
          <filter id={glowFilterId} x="-25%" y="-40%" width="150%" height="180%">
            <feGaussianBlur stdDeviation="2.6" result="blur" />
            <feMerge>
              <feMergeNode in="blur" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
        </defs>

        {/* Relleno del cuerpo interior */}
        <path d={innerPath} className={styles.innerFill} />

        {/* Borde interior en reposo (gris) -> hover (rojo iluminado) */}
        <path d={innerPath} className={styles.innerStroke} />

        {/* Línea roja perimetral envolvente (aparece y recorre el contorno en hover) */}
        <path
          d={outerPath}
          className={styles.outerOrbitGlow}
          filter={`url(#${glowFilterId})`}
        />
        <path d={outerPath} className={styles.outerOrbitLine} />

        {/* Remates luminosos superior e inferior del borde rojo envolvente */}
        <line
          x1={width * 0.34}
          y1={1.25}
          x2={width * 0.66}
          y2={1.25}
          className={styles.edgeAccent}
        />
        <line
          x1={width * 0.34}
          y1={height - 1.25}
          x2={width * 0.66}
          y2={height - 1.25}
          className={styles.edgeAccent}
        />
      </svg>

      {/* Contenido del CTA */}
      <span className={styles.content}>
        {icon !== 'none' ? (
          <span className={styles.iconSlot} aria-hidden="true">
            {icon === 'reticle' ? (
              <svg className={styles.reticleIcon} viewBox="0 0 28 28" fill="none">
                <circle cx="14" cy="14" r="10.5" className={styles.reticleOuter} />
                <circle cx="14" cy="14" r="6" className={styles.reticleInner} />
                <circle cx="14" cy="14" r="2" className={styles.reticleDot} />
                <line x1="14" y1="1.2" x2="14" y2="5.5" className={styles.reticleTick} />
                <line x1="14" y1="22.5" x2="14" y2="26.8" className={styles.reticleTick} />
                <line x1="1.2" y1="14" x2="5.5" y2="14" className={styles.reticleTick} />
                <line x1="22.5" y1="14" x2="26.8" y2="14" className={styles.reticleTick} />
              </svg>
            ) : (
              <svg className={styles.playIcon} viewBox="0 0 28 28" fill="none">
                {/* Mira envolvente que se ilumina alrededor del play al hacer hover */}
                <circle cx="14" cy="14" r="10.5" className={styles.playHoverReticle} />
                <line x1="14" y1="1.5" x2="14" y2="4.6" className={styles.playHoverTick} />
                <line x1="14" y1="23.4" x2="14" y2="26.5" className={styles.playHoverTick} />
                <line x1="1.5" y1="14" x2="4.6" y2="14" className={styles.playHoverTick} />
                <line x1="23.4" y1="14" x2="26.5" y2="14" className={styles.playHoverTick} />
                <polygon points="11,9.2 19.8,14 11,18.8" className={styles.playTriangle} />
              </svg>
            )}
          </span>
        ) : null}

        <span className={styles.label}>{label}</span>

        {showArrow ? (
          <svg
            className={styles.arrowIcon}
            viewBox="0 0 18 12"
            fill="none"
            aria-hidden="true"
          >
            <line x1="1" y1="6" x2="15.5" y2="6" stroke="currentColor" strokeWidth="1.35" />
            <polyline
              points="11,1.6 15.8,6 11,10.4"
              stroke="currentColor"
              strokeWidth="1.35"
              strokeLinecap="square"
            />
          </svg>
        ) : null}
      </span>
    </button>
  )
}
