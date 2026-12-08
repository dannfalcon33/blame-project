import { useEffect, useRef, useState } from 'react'
import gsap from 'gsap'
import { useGSAP } from '@gsap/react'
import styles from './HudLeftRail.module.css'

gsap.registerPlugin(useGSAP)

export interface HudLeftRailProps {
  /** Activa el barrido continuo del láser rojo de arriba hacia abajo */
  isScanning?: boolean
}

export function HudLeftRail({ isScanning = true }: HudLeftRailProps) {
  const railRef = useRef<HTMLElement | null>(null)
  const trackRef = useRef<HTMLDivElement | null>(null)
  const scannerRef = useRef<HTMLDivElement | null>(null)
  const [travelPx, setTravelPx] = useState(260)

  useEffect(() => {
    const track = trackRef.current
    const scanner = scannerRef.current
    if (!track || !scanner) return

    const measure = () => {
      const trackH = track.getBoundingClientRect().height
      const scannerH = scanner.getBoundingClientRect().height
      const nextTravel = Math.max(40, Math.round(trackH - scannerH))
      setTravelPx(nextTravel)
    }

    measure()
    const observer = new ResizeObserver(measure)
    observer.observe(track)
    observer.observe(scanner)
    return () => observer.disconnect()
  }, [])

  // Barrido láser rojo continuo de arriba hacia abajo como escáner de sistema
  useGSAP(
    () => {
      const scanner = scannerRef.current
      if (!scanner || !isScanning) return

      const prefersReducedMotion = window.matchMedia(
        '(prefers-reduced-motion: reduce)',
      ).matches
      if (prefersReducedMotion) {
        gsap.set(scanner, { y: travelPx * 0.4, autoAlpha: 1 })
        return
      }

      const tl = gsap.timeline({ repeat: -1, repeatDelay: 0.35 })

      tl.fromTo(
        scanner,
        { y: 0, autoAlpha: 0.15 },
        { y: travelPx * 0.08, autoAlpha: 1, duration: 0.35, ease: 'power1.out' },
      )
        .to(scanner, {
          y: travelPx * 0.92,
          duration: 3.1,
          ease: 'none',
        })
        .to(scanner, {
          y: travelPx,
          autoAlpha: 0.1,
          duration: 0.35,
          ease: 'power1.in',
        })
    },
    { scope: railRef, dependencies: [isScanning, travelPx] },
  )

  return (
    <aside
      ref={railRef}
      className={styles.rail}
      data-hud="rail"
      aria-hidden="true"
    >
      <div className={styles.topTicks}>
        <span className={styles.tickLong} />
        <span className={styles.tickShort} />
        <span className={styles.tickShort} />
        <span className={styles.tickRed} />
        <span className={styles.tickShort} />
      </div>

      {/* Pista vertical completa donde el láser rojo escanea de arriba hacia abajo */}
      <div ref={trackRef} className={styles.scanTrack}>
        <div className={styles.baseHairline} />

        <div ref={scannerRef} className={styles.scannerHead}>
          <span className={styles.redLaserBar} />
          <div className={styles.microBars}>
            <span />
            <span />
            <span />
            <span />
            <span />
            <span />
            <span />
            <span />
          </div>
          <span className={styles.redNode} />
        </div>
      </div>
    </aside>
  )
}
