import { useCallback, useEffect, useId, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import gsap from 'gsap'
import { useGSAP } from '@gsap/react'
import { HudButton } from '../HudButton'
import {
  createTvTuneTimeline,
  createTypewriterTimeline,
} from '../../animations/hudChoreography'
import { getLoreHeaderVisual, type LoreCardItem } from '../../data/loreData'
import { useLanguage } from '../../i18n'
import styles from './LoreModal.module.css'

gsap.registerPlugin(useGSAP)

export interface LoreModalProps {
  item: LoreCardItem | null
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

function renderBiometricPlaceholder(characterId: string) {
  return (
    <div className={styles.biometricVisual} aria-hidden="true">
      <svg viewBox="0 0 120 120" fill="none">
        <circle cx="60" cy="60" r="46" stroke="rgba(255,39,54,0.34)" strokeWidth="1" strokeDasharray="4 4" />
        <circle cx="60" cy="60" r="32" stroke="rgba(255,255,255,0.18)" strokeWidth="1" />
        <line x1="60" y1="6" x2="60" y2="24" stroke="rgba(255,39,54,0.7)" strokeWidth="1.2" />
        <line x1="60" y1="96" x2="60" y2="114" stroke="rgba(255,39,54,0.7)" strokeWidth="1.2" />
        <line x1="6" y1="60" x2="24" y2="60" stroke="rgba(255,39,54,0.7)" strokeWidth="1.2" />
        <line x1="96" y1="60" x2="114" y2="60" stroke="rgba(255,39,54,0.7)" strokeWidth="1.2" />
        {/* Silueta táctica esquemática del personaje */}
        <circle cx="60" cy="46" r="13" stroke="rgba(236,238,242,0.55)" strokeWidth="1.3" />
        <path
          d="M36 92 C38 72, 47 64, 60 64 C73 64, 82 72, 84 92"
          stroke="rgba(236,238,242,0.55)"
          strokeWidth="1.3"
        />
        <circle cx="60" cy="46" r="2.5" fill="#ff2736" />
      </svg>
      <span className={styles.biometricLabel}>BIO-SCAN // {characterId.toUpperCase()}</span>
    </div>
  )
}

/**
 * Modal holográfico de archivos de la sección 03 // LORE:
 * - Todos los modales mantienen el mismo tamaño amplio, apertura/cierre holográfica parpadeante
 *   y borde rojo láser animado.
 * - `01 // CHARACTERS`: vista en 3 columnas con Killy, Cibo y Sanakan.
 * - `02 // THE LEVEL CITY` y `03 // SILICON LIFE`: encabezado visual + 3 columnas de texto.
 */
export function LoreModal({ item, onClose }: LoreModalProps) {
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

  // Coreografía de apertura holográfica parpadeante + sintonización TV del contenido
  useGSAP(
    () => {
      if (!item || !overlayRef.current || !dialogRef.current) return

      const overlay = overlayRef.current
      const dialog = dialogRef.current
      const headerEl = dialog.querySelector<HTMLElement>('[data-lmodal="header"]')
      const mediaEl = dialog.querySelector<HTMLElement>('[data-lmodal="media"]')
      const titleEl = dialog.querySelector<HTMLElement>('[data-lmodal="title"]')
      const charCols = gsap.utils.toArray<HTMLElement>('[data-lmodal="char-col"]', dialog)
      const articleCols = gsap.utils.toArray<HTMLElement>('[data-lmodal="article-col"]', dialog)
      const pTextEls = gsap.utils.toArray<HTMLElement>('[data-lmodal="p-text"]', dialog)
      const pCaretEls = gsap.utils.toArray<HTMLElement>('[data-lmodal="p-caret"]', dialog)
      const closeWrap = dialog.querySelector<HTMLElement>('[data-lmodal="close-wrap"]')

      pTextEls.forEach((el) => {
        el.textContent = ''
      })
      gsap.set(pCaretEls, { opacity: 0 })

      const prefersReducedMotion = window.matchMedia(
        '(prefers-reduced-motion: reduce)',
      ).matches

      const animatedEls = [
        headerEl,
        mediaEl,
        titleEl,
        ...charCols,
        ...articleCols,
        closeWrap,
      ].filter((el): el is HTMLElement => el !== null)

      if (prefersReducedMotion) {
        item.columns?.forEach((col, idx) => {
          if (pTextEls[idx]) pTextEls[idx].textContent = col.body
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
      if (mediaEl) {
        tl.add(
          createTvTuneTimeline(mediaEl, { intensity: 0.9, durationScale: 0.88 }),
          '>-0.08',
        )
      }
      if (titleEl) {
        tl.add(
          createTvTuneTimeline(titleEl, { intensity: 0.9, durationScale: 0.88 }),
          '>-0.08',
        )
      }

      // 3A. Modal CHARACTERS: las 3 columnas (Killy, Cibo, Sanakan) sintonizan una por una
      if (charCols.length > 0) {
        const colsTl = gsap.timeline()
        charCols.forEach((col, index) => {
          colsTl.add(
            createTvTuneTimeline(col, { intensity: 0.85, durationScale: 0.85 }),
            index * 0.16,
          )
        })
        tl.add(colsTl, '>-0.04')
      }

      // 3B. Modales de archivo (Level City / Silicon Life): 3 columnas sintonizan y tipean su texto
      if (articleCols.length > 0 && item.columns) {
        const articleColsTl = gsap.timeline()
        articleCols.forEach((colEl, index) => {
          articleColsTl.add(
            createTvTuneTimeline(colEl, { intensity: 0.85, durationScale: 0.82 }),
            index * 0.14,
          )
        })
        tl.add(articleColsTl, '>-0.04')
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

      if (item.columns) {
        item.columns.forEach((col, index) => {
          const textEl = pTextEls[index]
          if (!textEl) return

          tl.add(
            createTypewriterTimeline(textEl, col.body, {
              duration: Math.max(0.85, col.body.length * 0.005),
              caretEl: pCaretEls[index] ?? null,
              hideCaretOnComplete: true,
            }),
            index === 0 ? '<-0.22' : '>-0.18',
          )
        })
      }
    },
    { dependencies: [item?.id] },
  )

  if (!item) return null

  const isCharactersView = Boolean(item.characters && item.characters.length > 0)
  const headerVisual = getLoreHeaderVisual(item)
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
      aria-labelledby="lore-modal-title"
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
          {/* Encabezado común del archivo Lore */}
          <div className={styles.topHeader} data-lmodal="header">
            <div className={styles.topMetaRow}>
              <span className={styles.liveDot} aria-hidden="true" />
              <span className={styles.archiveTag}>{item.archiveTag}</span>
            </div>
            <h1 id="lore-modal-title" className={styles.modalTitle} data-lmodal="title">
              <span className={styles.titleIndex}>{item.index} //</span> {item.title}
            </h1>
          </div>

          {/* Contenido condicional: 3 columnas para CHARACTERS o archivo con imagen + 3 párrafos */}
          <div className={styles.body}>
            {isCharactersView && item.characters ? (
              <div className={styles.charactersGrid}>
                {item.characters.map((char) => (
                  <article
                    key={char.id}
                    className={styles.characterCard}
                    data-lmodal="char-col"
                  >
                    <div className={styles.portraitBox}>
                      {char.portraitSrc ? (
                        <img
                          src={char.portraitSrc}
                          alt={char.name}
                          className={styles.portraitImage}
                          style={{ objectPosition: char.portraitPosition ?? 'center 18%' }}
                          draggable={false}
                        />
                      ) : (
                        renderBiometricPlaceholder(char.id)
                      )}
                      <div className={styles.portraitScanlines} aria-hidden="true" />
                      <div className={styles.portraitVignette} aria-hidden="true" />
                      <span className={styles.charCode}>{char.code}</span>
                    </div>

                    <div className={styles.charBody}>
                      <h2 className={styles.charName}>{char.name}</h2>
                      <p className={styles.charRole}>{char.role}</p>
                      <p className={styles.charBio}>{char.bio}</p>

                      <dl className={styles.charSpecs}>
                        <div className={styles.specRow}>
                          <dt>{t.lore.specLabels.equipment}</dt>
                          <dd>{char.weaponOrSkill}</dd>
                        </div>
                        <div className={styles.specRow}>
                          <dt>{t.lore.specLabels.affiliation}</dt>
                          <dd>{char.affiliation}</dd>
                        </div>
                        <div className={styles.specRow}>
                          <dt>{t.lore.specLabels.status}</dt>
                          <dd className={styles.specStatus}>{char.status}</dd>
                        </div>
                      </dl>
                    </div>
                  </article>
                ))}
              </div>
            ) : (
              <div className={styles.articleLayout}>
                {headerVisual ? (
                  <div className={styles.articleBanner} data-lmodal="media">
                    <img
                      src={headerVisual}
                      alt={item.title}
                      className={styles.articleImage}
                      style={{ objectPosition: item.headerPosition ?? 'center' }}
                      draggable={false}
                    />
                    <div className={styles.portraitScanlines} aria-hidden="true" />
                    <div className={styles.portraitVignette} aria-hidden="true" />
                  </div>
                ) : null}

                {item.columns ? (
                  <div className={styles.articleColumnsGrid}>
                    {item.columns.map((col) => (
                      <article
                        key={col.id}
                        className={styles.articleColumn}
                        data-lmodal="article-col"
                      >
                        <span className={styles.articleColCode}>{col.code}</span>
                        <h2 className={styles.articleColHeading}>{col.heading}</h2>

                        <div className={styles.paragraphSlot}>
                          <p className={styles.paragraphGhost} aria-hidden="true">
                            {col.body}
                          </p>
                          <p className={styles.paragraphLive} aria-label={col.body}>
                            <span data-lmodal="p-text" />
                            <span
                              className={styles.caret}
                              data-lmodal="p-caret"
                              aria-hidden="true"
                            />
                          </p>
                        </div>
                      </article>
                    ))}
                  </div>
                ) : null}
              </div>
            )}
          </div>

          {/* Pie con botón para cerrar */}
          <div className={styles.footer} data-lmodal="close-wrap">
            <HudButton
              label={t.lore.closeLabel}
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
