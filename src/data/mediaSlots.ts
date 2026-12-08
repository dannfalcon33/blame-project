export type SceneId = 'explore' | 'locations' | 'lore' | 'about'

export interface SceneMediaSlot {
  sceneId: SceneId
  /** Ruta pública del video intro dentro de public/media/webm/ */
  expectedWebmPath?: string
  /** Clip WebM dedicado solo al bucle continuo */
  loopWebmPath?: string
  /** Clip WebM de salida al abandonar esta escena (ej. personaje retirándose 3s) */
  exitWebmPath?: string
  /** Segundo exacto del clip de salida en el que se retrae el contenido HUD */
  exitRetractAtSeconds?: number
  /** Imagen de fondo provisional mientras se crea el WebM de esta escena */
  backgroundImagePath?: string
  /** Activar cuando el recurso multimedia ya esté disponible */
  enabled: boolean
  posterPath?: string
  playbackRate?: number
  /** Segundo exacto en el que dispara la aparición del Hero en el intro inicial */
  revealAtSeconds?: number
  /** Segundo de reinicio si solo existe 1 video (fallback) */
  loopStartSeconds?: number
}

/**
 * Registro central de fondos (WebM e imágenes provisionales) por escena.
 */
export const SCENE_WEBM_SLOTS: Record<SceneId, SceneMediaSlot> = {
  explore: {
    sceneId: 'explore',
    expectedWebmPath: '/media/webm/hero-background-frame.webm',
    loopWebmPath: '/media/webm/hero-loop.webm',
    exitWebmPath: '/media/webm/hero-background-end.webm',
    exitRetractAtSeconds: 1.5,
    posterPath: '/media/webm/hero-background-poster.webp',
    enabled: true,
    revealAtSeconds: 4,
  },
  locations: {
    sceneId: 'locations',
    expectedWebmPath: '/media/webm/locations.webm',
    backgroundImagePath: '/media/backgrounds/background-explore.webp',
    enabled: true,
  },
  lore: {
    sceneId: 'lore',
    expectedWebmPath: '/media/webm/lore.webm',
    enabled: false,
  },
  about: {
    sceneId: 'about',
    expectedWebmPath: '/media/webm/about.webm',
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
