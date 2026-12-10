export type SceneId = 'explore' | 'locations' | 'lore' | 'about'

export interface SceneMediaSlot {
  sceneId: SceneId
  /** Video intro al entrar en la escena (reproduce 1 vez y releva al loop) */
  introWebmPath?: string
  /** Clip WebM dedicado solo al bucle continuo */
  loopWebmPath?: string
  /** Clip WebM de salida por defecto al abandonar esta escena */
  exitWebmPath?: string
  /** Clips de salida personalizados según la escena destino (ej. 02 -> 03) */
  exitWebmByTarget?: Partial<Record<SceneId, string>>
  /** Imagen de fondo estática provisional mientras la escena no tenga WebM propio */
  backgroundImagePath?: string
  /** Segundo exacto del clip de salida en el que se retrae el contenido HUD */
  exitRetractAtSeconds?: number
  /** Poster / imagen de apoyo instantánea mientras arranca el primer frame */
  posterPath?: string
  /** Activar cuando los recursos de la escena estén listos */
  enabled: boolean
  playbackRate?: number
  /** Segundo exacto del video intro en el que inicia la coreografía de contenido */
  revealAtSeconds?: number
}

/**
 * Registro central de videos WebM e imágenes de fondo por escena.
 */
export const SCENE_WEBM_SLOTS: Record<SceneId, SceneMediaSlot> = {
  explore: {
    sceneId: 'explore',
    introWebmPath: '/media/webm/hero-background-frame.webm',
    loopWebmPath: '/media/webm/hero-loop.webm',
    exitWebmPath: '/media/webm/hero-background-end.webm',
    posterPath: '/media/webm/hero-background-poster.webp',
    enabled: true,
    revealAtSeconds: 4,
    exitRetractAtSeconds: 1.5,
  },
  locations: {
    sceneId: 'locations',
    introWebmPath: '/media/webm/background-explore-frame.webm',
    loopWebmPath: '/media/webm/background-explore-frame-loop.webm',
    exitWebmPath: '/media/webm/background-explore-frame-end.webm',
    exitWebmByTarget: {
      lore: '/media/webm/background-explore-frame-end-to-targets.webm',
    },
    posterPath: '/media/backgrounds/background-explore.webp',
    enabled: true,
    revealAtSeconds: 3,
    exitRetractAtSeconds: 1.5,
  },
  lore: {
    sceneId: 'lore',
    introWebmPath: '/media/webm/background-lore-frame.webm',
    loopWebmPath: '/media/webm/background-lore-frame-loop.webm',
    exitWebmPath: '/media/webm/background-lore-frame-end.webm',
    posterPath: '/media/backgrounds/background-lore.webp',
    enabled: true,
    revealAtSeconds: 3,
    exitRetractAtSeconds: 1.5,
  },
  about: {
    sceneId: 'about',
    introWebmPath: '/media/webm/background-about-frame.webm',
    loopWebmPath: '/media/webm/background-about-frame-loop.webm',
    exitWebmPath: '/media/webm/background-about-frame-end.webm',
    posterPath: '/media/backgrounds/background-about.webp',
    enabled: true,
    revealAtSeconds: 3,
    exitRetractAtSeconds: 1.5,
  },
}

/**
 * Carga automática de imágenes colocadas en `src/assets/images/destinations/`.
 */
const destinationImageModules = import.meta.glob<string>(
  '../assets/images/destinations/*.{png,jpg,jpeg,webp,avif}',
  {
    eager: true,
    import: 'default',
  },
)

export function getDestinationImage(slug: string): string | undefined {
  const normalized = slug.toLowerCase()
  for (const [path, url] of Object.entries(destinationImageModules)) {
    const fileName = path.split('/').pop()?.toLowerCase() ?? ''
    const baseName = fileName.replace(/\.[^.]+$/, '')
    if (baseName === normalized) {
      return url
    }
  }
  return undefined
}
