export type SceneId = 'explore' | 'locations' | 'lore' | 'about'

export interface SceneMediaSlot {
  sceneId: SceneId
  /** Video intro al entrar en la escena (reproduce 1 vez y releva al loop) */
  introWebmPath?: string
  /** Clip WebM dedicado solo al bucle continuo */
  loopWebmPath?: string
  /** Clip WebM de salida al abandonar esta escena hacia otra sección */
  exitWebmPath?: string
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
 * Registro central de videos WebM (intro, loop y salida) por escena.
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
    posterPath: '/media/backgrounds/background-explore.webp',
    enabled: true,
    revealAtSeconds: 3,
    exitRetractAtSeconds: 1.5,
  },
  lore: {
    sceneId: 'lore',
    introWebmPath: '/media/webm/lore.webm',
    enabled: false,
  },
  about: {
    sceneId: 'about',
    introWebmPath: '/media/webm/about.webm',
    enabled: false,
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
