import gsap from 'gsap'

export const ALPHABET = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'
const KATAKANA_REEL =
  'アイウエオカキクケコサシスセソタチツテトナニヌネノハヒフヘホマミムメモヤユヨラリルレロワヲン'
const ACCENT_BASE_MAP: Record<string, string> = {
  Á: 'A',
  É: 'E',
  Í: 'I',
  Ó: 'O',
  Ú: 'U',
  Ü: 'U',
  Ñ: 'N',
}

/**
 * Efecto de sintonización de canal de TV reutilizable para bloques HUD,
 * tarjetas, enlaces y opciones de menú.
 */
export function createTvTuneTimeline(
  target: gsap.TweenTarget,
  options?: { intensity?: number; durationScale?: number },
): gsap.core.Timeline {
  const k = options?.intensity ?? 1
  const s = options?.durationScale ?? 1
  const tl = gsap.timeline()

  tl.set(target, {
    autoAlpha: 0,
    x: -6 * k,
    skewX: 8 * k,
    scaleY: 0.82,
    filter: 'brightness(2.3) contrast(1.7)',
  })
    .to(target, {
      autoAlpha: 0.88,
      x: 5 * k,
      skewX: -8 * k,
      scaleY: 1.07,
      duration: 0.05 * s,
      ease: 'steps(1)',
    })
    .to(target, {
      autoAlpha: 0.14,
      x: -4 * k,
      skewX: 6 * k,
      scaleY: 0.88,
      duration: 0.045 * s,
      ease: 'steps(1)',
    })
    .to(target, {
      autoAlpha: 0.96,
      x: 2 * k,
      skewX: -3 * k,
      scaleY: 1.02,
      filter: 'brightness(1.55) contrast(1.25)',
      duration: 0.055 * s,
      ease: 'steps(1)',
    })
    .to(target, {
      autoAlpha: 0.32,
      x: -2 * k,
      skewX: 2 * k,
      duration: 0.04 * s,
      ease: 'steps(1)',
    })
    .to(target, {
      autoAlpha: 1,
      x: 0,
      skewX: 0,
      scaleY: 1,
      filter: 'brightness(1) contrast(1)',
      duration: 0.16 * s,
      ease: 'power2.out',
      clearProps: 'filter,skewX,scaleY',
    })

  return tl
}

/**
 * Parpadeo errático tipo señal perdida de TV (para subtítulos H2 / eyebrows).
 */
export function createLostSignalFlickerTimeline(
  target: gsap.TweenTarget,
): gsap.core.Timeline {
  const tl = gsap.timeline()

  tl.set(target, { filter: 'brightness(2.1) contrast(1.5)' })
    .to(target, { autoAlpha: 0.92, x: 4, duration: 0.05, ease: 'steps(1)' })
    .to(target, { autoAlpha: 0.08, x: -5, duration: 0.06, ease: 'steps(1)' })
    .to(target, { autoAlpha: 0.84, x: 3, duration: 0.045, ease: 'steps(1)' })
    .to(target, { autoAlpha: 0.05, x: -3, duration: 0.085, ease: 'steps(1)' })
    .to(target, { autoAlpha: 1, x: 2, duration: 0.055, ease: 'steps(1)' })
    .to(target, { autoAlpha: 0.24, x: -2, duration: 0.05, ease: 'steps(1)' })
    .to(target, { autoAlpha: 0.96, x: 1, duration: 0.055, ease: 'steps(1)' })
    .to(target, { autoAlpha: 0.42, x: 0, duration: 0.045, ease: 'steps(1)' })
    .to(target, {
      autoAlpha: 1,
      x: 0,
      filter: 'brightness(1) contrast(1)',
      duration: 0.16,
      ease: 'power2.out',
      clearProps: 'filter',
    })

  return tl
}

/**
 * Deletreo letra por letra recorriendo el abecedario desde "A" hasta cada letra destino.
 * Reutilizable en el H1 del Hero y los títulos principales de cada tarjeta/sección.
 */
export function createAlphabetDecodeTimeline(
  cells: HTMLElement[],
  liveSelector: string,
  options?: { stagger?: number; baseDuration?: number; distanceDuration?: number },
): gsap.core.Timeline {
  const stagger = options?.stagger ?? 0.045
  const baseDuration = options?.baseDuration ?? 0.14
  const distanceDuration = options?.distanceDuration ?? 0.34
  const tl = gsap.timeline()

  cells.forEach((cell, index) => {
    const rawTarget = cell.dataset.targetChar ?? 'A'
    const upperTarget = rawTarget.toUpperCase()
    const liveEl = cell.querySelector<HTMLElement>(liveSelector)
    if (!liveEl) return

    const baseLatin = ACCENT_BASE_MAP[upperTarget] ?? upperTarget
    const latinIdx = ALPHABET.indexOf(baseLatin)
    const isJapanese = /[\u3040-\u30ff\u4e00-\u9faf]/.test(rawTarget)
    const startAt = index * stagger

    if (latinIdx >= 0) {
      const cycleDuration =
        baseDuration + (latinIdx / (ALPHABET.length - 1)) * distanceDuration
      const proxy = { idx: 0 }

      tl.set(liveEl, { opacity: 1, textContent: 'A' }, startAt)
      tl.to(
        proxy,
        {
          idx: latinIdx,
          duration: cycleDuration,
          ease: 'power1.out',
          onUpdate: () => {
            const letterIdx = Math.min(
              ALPHABET.length - 1,
              Math.max(0, Math.round(proxy.idx)),
            )
            liveEl.textContent = ALPHABET[letterIdx]
          },
          onComplete: () => {
            liveEl.textContent = upperTarget
          },
        },
        startAt,
      )
      return
    }

    if (isJapanese) {
      const steps = 8 + (index % 7)
      const cycleDuration = baseDuration + 0.22
      const proxy = { step: 0 }

      tl.set(liveEl, { opacity: 1, textContent: KATAKANA_REEL[index % KATAKANA_REEL.length] }, startAt)
      tl.to(
        proxy,
        {
          step: steps,
          duration: cycleDuration,
          ease: 'power1.out',
          onUpdate: () => {
            const glyphIdx = (Math.round(proxy.step) + index * 3) % KATAKANA_REEL.length
            liveEl.textContent = KATAKANA_REEL[glyphIdx]
          },
          onComplete: () => {
            liveEl.textContent = rawTarget
          },
        },
        startAt,
      )
      return
    }

    tl.set(liveEl, { opacity: 1, textContent: rawTarget }, startAt)
  })

  return tl
}

/**
 * Efecto de tipeado estilo teclado con cursor rojo parpadeante opcional.
 * Todos los tweens del cursor viven directamente en la timeline (sin callbacks asíncronos
 * que puedan disparar "Invalid scope" si el componente se desmonta a mitad del tipeado).
 */
export function createTypewriterTimeline(
  textEl: HTMLElement,
  fullText: string,
  options?: {
    duration?: number
    caretEl?: HTMLElement | null
    hideCaretOnComplete?: boolean
  },
): gsap.core.Timeline {
  const duration = options?.duration ?? Math.max(0.35, fullText.length * 0.015)
  const caretEl = options?.caretEl ?? null
  const hideCaretOnComplete = options?.hideCaretOnComplete ?? true
  const proxy = { chars: 0 }

  const tl = gsap.timeline()

  if (caretEl) {
    const blinkCycles = Math.max(1, Math.floor(duration / 0.24))
    tl.set(caretEl, { opacity: 1 }, 0)
    tl.to(
      caretEl,
      {
        opacity: 0.12,
        duration: 0.24,
        repeat: blinkCycles,
        yoyo: true,
        ease: 'steps(1)',
      },
      0,
    )
  }

  tl.to(
    proxy,
    {
      chars: fullText.length,
      duration,
      ease: 'none',
      onUpdate: () => {
        if (textEl.isConnected) {
          textEl.textContent = fullText.slice(0, Math.round(proxy.chars))
        }
      },
      onComplete: () => {
        if (textEl.isConnected) {
          textEl.textContent = fullText
        }
      },
    },
    0,
  )

  if (caretEl && hideCaretOnComplete) {
    tl.to(
      caretEl,
      {
        opacity: 0,
        duration: 0.22,
        ease: 'power2.out',
      },
      duration + 0.12,
    )
  }

  return tl
}
