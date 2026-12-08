export type SceneId = 'explore' | 'locations' | 'lore' | 'about'

export interface SceneMediaSlot {
  sceneId: SceneId
  /** Ruta pública del video principal (intro + loop) dentro de public/media/webm/ */
  expectedWebmPath: string
  /**
   * Ruta opcional para un segundo clip WebM dedicado únicamente al bucle continuo (~5s).
   * Si se proporciona, hace crossfade automático al terminar la intro (0ms de salto).
   */
  loopWebmPath?: string
  /** Activar cuando el archivo .webm ya exista en public/media/webm/ */
  enabled: boolean
  posterPath?: string
  playbackRate?: number
  /** Segundo exacto en el que deben aparecer los elementos HUD (ej. 4s) */
  revealAtSeconds?: number
  /** Segundo desde el cual se repite el bucle para no volver a reproducir el zoom inicial */
  loopStartSeconds?: number
}

/**
 * Registro central de fondos WebM por escena.
 */
export const SCENE_WEBM_SLOTS: Record<SceneId, SceneMediaSlot> = {
  explore: {
    sceneId: 'explore',
    expectedWebmPath: '/media/webm/hero-background-frame.webm',
    loopWebmPath: '/media/webm/hero-loop.webm',
    posterPath: '/media/webm/hero-background-poster.webp',
    enabled: true,
    revealAtSeconds: 4,
  },
  locations: {
    sceneId: 'locations',
    expectedWebmPath: '/media/webm/locations.webm',
    enabled: false,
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
 * Permite agregar archivos .webp/.png/.jpg/.avif sin romper el build cuando la carpeta está vacía.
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
