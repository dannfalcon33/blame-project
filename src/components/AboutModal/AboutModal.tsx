import { useCallback, useEffect, useId, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import gsap from 'gsap'
import { useGSAP } from '@gsap/react'
import { HudButton } from '../HudButton'
import {
  createTvTuneTimeline,
  createTypewriterTimeline,
} from '../../animations/hudChoreography'
import type { AboutCardItem } from '../../data/aboutData'
import { useLanguage } from '../../i18n'
import { isSafeExternalUrl } from '../../security/antiCloneGuard'
import styles from './AboutModal.module.css'

gsap.registerPlugin(useGSAP)

export interface AboutModalProps {
  item: AboutCardItem | null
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
  const c = Math.min(cut, (x1 - x0) * 0.14, (y1 - y0) * 0.14)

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
  return { path, perimeter: Math.max(100, Math.round(straight + diagonals)) }
}

/**
 * Modal holográfico de la sección 04 // ABOUT:
 * - Misma apertura/cierre holográfica parpadeante, marco octogonal rojo láser y tamaño amplio
 *   que los modales de Lore y Destinos.
 * - `01 // MEET THE ARTIST`: foto de Tsutomu Nihei, ficha técnica, biografía tipeada y obras clave.
 * - `02 // MAJOR WORKS`: catálogo en 3x2 con las demás obras principales del autor.
 * - `03 // WHERE TO READ THE MANGA`: guía de 3 columnas para leer y comprar BLAME! legalmente.
 */
export function AboutModal({ item, onClose }: AboutModalProps) {
  const { t } = useLanguage()
  const overlayRef = useRef<HTMLDivElement | null>(null)
  const dialogRef = useRef<HTMLDivElement | null>(null)
  const isClosingRef = useRef(false)
  const glowFilterId = useId()
  const [size, setSize] = useState<BoxSize>({ width: 960, height: 620 })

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

  // Medición segura con offsetWidth/offsetHeight (inmune a scaleY de GSAP)
  useEffect(() => {
    if (!item) return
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
  }, [item])

  useEffect(() => {
    if (!item) return
    isClosingRef.current = false

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        handleAnimatedClose()
      }
    }

    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [item, handleAnimatedClose])

  // Coreografía de apertura holográfica parpadeante + sintonización TV y tipeo del contenido
  useGSAP(
    () => {
      if (!item || !overlayRef.current || !dialogRef.current) return

      const overlay = overlayRef.current
      const dialog = dialogRef.current
      const headerEl = dialog.querySelector<HTMLElement>('[data-amodal="header"]')
      const titleEl = dialog.querySelector<HTMLElement>('[data-amodal="title"]')
      const artistSidebar = dialog.querySelector<HTMLElement>('[data-amodal="artist-sidebar"]')
      const artistHeading = dialog.querySelector<HTMLElement>('[data-amodal="artist-heading"]')
      const artistWorks = dialog.querySelector<HTMLElement>('[data-amodal="artist-works"]')
      const gridItems = gsap.utils.toArray<HTMLElement>('[data-amodal="grid-item"]', dialog)
      const pTextEls = gsap.utils.toArray<HTMLElement>('[data-amodal="p-text"]', dialog)
      const pCaretEls = gsap.utils.toArray<HTMLElement>('[data-amodal="p-caret"]', dialog)
      const closeWrap = dialog.querySelector<HTMLElement>('[data-amodal="close-wrap"]')

      pTextEls.forEach((el) => {
        el.textContent = ''
      })
      gsap.set(pCaretEls, { opacity: 0 })

      const prefersReducedMotion = window.matchMedia(
        '(prefers-reduced-motion: reduce)',
      ).matches

      const animatedEls = [
        headerEl,
        titleEl,
        artistSidebar,
        artistHeading,
        artistWorks,
        ...gridItems,
        closeWrap,
      ].filter((el): el is HTMLElement => el !== null)

      if (prefersReducedMotion) {
        item.artistProfile?.bioParagraphs.forEach((text, idx) => {
          if (pTextEls[idx]) pTextEls[idx].textContent = text
        })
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
            scaleY: 1.03,
            duration: 0.14,
            ease: 'power3.out',
          },
          0.04,
        )
        .to(dialog, {
          autoAlpha: 0.16,
          skewX: -3.5,
          scaleY: 0.96,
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

      // 2. Cabecera y título con efecto de sintonización TV
      if (headerEl) {
        tl.add(
          createTvTuneTimeline(headerEl, { intensity: 0.8, durationScale: 0.82 }),
          '>-0.04',
        )
      }
      if (titleEl) {
        tl.add(
          createTvTuneTimeline(titleEl, { intensity: 0.9, durationScale: 0.86 }),
          '>-0.08',
        )
      }

      // 3A. Modal 01 — MEET THE ARTIST: retrato + cabecera TV -> 3 párrafos tipeados -> obras
      if (item.artistProfile) {
        if (artistSidebar) {
          tl.add(
            createTvTuneTimeline(artistSidebar, { intensity: 0.9, durationScale: 0.88 }),
            '>-0.04',
          )
        }
        if (artistHeading) {
          tl.add(
            createTvTuneTimeline(artistHeading, { intensity: 0.85, durationScale: 0.82 }),
            '<-0.1',
          )
        }
        if (artistWorks) {
          tl.add(
            createTvTuneTimeline(artistWorks, { intensity: 0.75, durationScale: 0.8 }),
            '>-0.06',
          )
        }
        if (closeWrap) {
          tl.to(
            closeWrap,
            { autoAlpha: 1, y: 0, duration: 0.32, ease: 'power2.out' },
            '<-0.06',
          )
        }

        item.artistProfile.bioParagraphs.forEach((paragraphText, index) => {
          const textEl = pTextEls[index]
          if (!textEl) return

          tl.add(
            createTypewriterTimeline(textEl, paragraphText, {
              duration: Math.max(0.85, paragraphText.length * 0.0048),
              caretEl: pCaretEls[index] ?? null,
              hideCaretOnComplete: true,
            }),
            index === 0 ? '<-0.22' : '>-0.06',
          )
        })
      }

      // 3B. Modales 02 (MAJOR WORKS) y 03 (WHERE TO READ): bloques sintonizan secuencialmente
      if (gridItems.length > 0) {
        const itemsTl = gsap.timeline()
        gridItems.forEach((cardEl, index) => {
          itemsTl.add(
            createTvTuneTimeline(cardEl, { intensity: 0.85, durationScale: 0.8 }),
            index * 0.09,
          )
        })
        tl.add(itemsTl, '>-0.04')

        if (closeWrap) {
          tl.to(
            closeWrap,
            { autoAlpha: 1, y: 0, duration: 0.34, ease: 'power2.out' },
            '>-0.1',
          )
        }
      }
    },
    { dependencies: [item?.id] },
  )

  if (!item) return null

  const { width, height } = size
  const cut = Math.round(Math.min(24, Math.max(14, width * 0.026)))
  const { path: borderPath, perimeter } = buildModalChamferPath(width, height, 2, cut)
  const beamLength = Math.round(perimeter * 0.22)

  return createPortal(
    <div
      ref={overlayRef}
      className={styles.overlay}
      role="dialog"
      aria-modal="true"
      aria-labelledby="about-modal-title"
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
        {/* Marco SVG octogonal con borde rojo láser y haz luminoso recorriendo el perímetro */}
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

        <div className={styles.inner}>
          {/* Encabezado común del modal */}
          <div className={styles.topHeader} data-amodal="header">
            <div className={styles.topMetaRow}>
              <span className={styles.liveDot} aria-hidden="true" />
              <span className={styles.archiveTag}>{item.modalArchiveTag}</span>
            </div>
            <h1 id="about-modal-title" className={styles.modalTitle} data-amodal="title">
              <span className={styles.titleIndex}>{item.modalIndex} //</span> {item.title}
            </h1>
          </div>

          <div className={styles.body}>
            {/* VISTA 01: MEET THE ARTIST */}
            {item.artistProfile ? (
              <div className={styles.artistLayout}>
                <aside className={styles.artistSidebar} data-amodal="artist-sidebar">
                  <div className={styles.artistPhotoFrame}>
                    <img
                      src={item.artistProfile.photoSrc}
                      alt={item.artistProfile.name}
                      className={styles.artistPhoto}
                      draggable={false}
                    />
                    <div className={styles.scanlines} aria-hidden="true" />
                    <div className={styles.photoVignette} aria-hidden="true" />
                    <span className={styles.photoTag}>
                      {t.about.creatorTagPrefix} // {item.artistProfile.nativeName}
                    </span>
                  </div>

                  <dl className={styles.specsList}>
                    {item.artistProfile.specs.map((spec) => (
                      <div key={spec.label} className={styles.specItem}>
                        <dt>{spec.label}</dt>
                        <dd>{spec.value}</dd>
                      </div>
                    ))}
                  </dl>
                </aside>

                <div className={styles.artistContent}>
                  <div className={styles.artistHeaderBlock} data-amodal="artist-heading">
                    <h2 className={styles.artistName}>
                      {item.artistProfile.name}{' '}
                      <span className={styles.artistNative}>
                        ({item.artistProfile.nativeName})
                      </span>
                    </h2>
                    <p className={styles.artistRole}>{item.artistProfile.role}</p>
                  </div>

                  <div className={styles.bioParagraphs}>
                    {item.artistProfile.bioParagraphs.map((text, index) => (
                      <div key={index} className={styles.paragraphSlot}>
                        <p className={styles.paragraphGhost} aria-hidden="true">
                          {text}
                        </p>
                        <p className={styles.paragraphLive} aria-label={text}>
                          <span data-amodal="p-text" />
                          <span
                            className={styles.caret}
                            data-amodal="p-caret"
                            aria-hidden="true"
                          />
                        </p>
                      </div>
                    ))}
                  </div>

                  <div className={styles.notableWorksBlock} data-amodal="artist-works">
                    <span className={styles.notableLabel}>
                      {t.about.keyBibliographyLabel}
                    </span>
                    <div className={styles.worksChipRow}>
                      {item.artistProfile.notableWorks.map((work) => (
                        <span key={work} className={styles.workChip}>
                          {work}
                        </span>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            ) : null}

            {/* VISTA 02: MAJOR WORKS (3x2) */}
            {item.majorWorks ? (
              <div className={styles.worksGrid}>
                {item.majorWorks.map((work) => (
                  <article
                    key={work.id}
                    className={styles.workCard}
                    data-amodal="grid-item"
                  >
                    <div className={styles.workCardTop}>
                      <span className={styles.workCode}>{work.code}</span>
                      <span className={styles.workYear}>{work.year}</span>
                    </div>

                    <h2 className={styles.workTitle}>{work.title}</h2>
                    <div className={styles.workMetaRow}>
                      <span className={styles.workGenre}>{work.genre}</span>
                      <span className={styles.workVolumes}>{work.volumes}</span>
                    </div>

                    <p className={styles.workSynopsis}>{work.synopsis}</p>
                  </article>
                ))}
              </div>
            ) : null}

            {/* VISTA 03: WHERE TO READ THE MANGA (3 COLUMNAS LEGALES) */}
            {item.legalColumns ? (
              <div className={styles.legalGrid}>
                {item.legalColumns.map((col) => (
                  <article
                    key={col.id}
                    className={styles.legalColumn}
                    data-amodal="grid-item"
                  >
                    <span className={styles.legalCode}>{col.code}</span>
                    <h2 className={styles.legalHeading}>{col.heading}</h2>
                    <p className={styles.legalSummary}>{col.summary}</p>

                    {col.highlights ? (
                      <ul className={styles.legalList}>
                        {col.highlights.map((entry, idx) => (
                          <li key={idx} className={styles.legalListItem}>
                            <span className={styles.legalBullet} aria-hidden="true">
                              //
                            </span>
                            <span>{entry}</span>
                          </li>
                        ))}
                      </ul>
                    ) : null}

                    {col.links ? (
                      <div className={styles.legalLinks}>
                        {col.links
                          .filter((link) => isSafeExternalUrl(link.url))
                          .map((link) => (
                            <a
                              key={link.label}
                              href={link.url}
                              target="_blank"
                              rel="noopener noreferrer"
                              referrerPolicy="no-referrer"
                              className={styles.legalLinkBtn}
                            >
                              <span className={styles.legalLinkText}>
                                <span className={styles.legalLinkLabel}>{link.label}</span>
                                <span className={styles.legalLinkRegion}>{link.region}</span>
                              </span>
                              <span className={styles.legalLinkArrow} aria-hidden="true">
                                ↗
                              </span>
                            </a>
                          ))}
                      </div>
                    ) : null}
                  </article>
                ))}
              </div>
            ) : null}
          </div>

          {/* Pie con botón para cerrar */}
          <div className={styles.footer} data-amodal="close-wrap">
            <HudButton
              label={t.about.closeLabel}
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
