import { getDestinationImage, type SceneId } from './mediaSlots'

export interface SideNavItem {
  id: SceneId
  index: string
  label: string
  inactivePrefix?: string
}

export interface DestinationItem {
  id: string
  slug: string
  title: string
  subtitle: string
  imageSrc?: string
}

export type LanguageCode = 'EN' | 'JP' | 'ES'

export const HERO_CONTENT = {
  brand: {
    title: 'RED SPHERE',
    subtitle: 'INTERACTIVE PORTAL',
  },
  telemetry: {
    label: 'RED SPHERE CORE',
    coordinates: '35.6895°N 139.6917°E',
  },
  hero: {
    eyebrow: '// THE RED SPHERE',
    headlineTop: 'A VAST WORLD',
    headlineMid: 'OF MECHANICAL',
    headlineAccent: 'RUINS',
    description:
      'In a world of endless structures, the Red Sphere connects all. Explore its depths, uncover its secrets, and witness the last remnants of humanity.',
    primaryCta: 'ENTER THE RED SPHERE',
    secondaryCta: 'WATCH TRAILER',
  },
  destinationsPanel: {
    eyebrow: 'DESTINATIONS',
    titleLine1: 'EXPLORE',
    titleLine2: 'THE RED SPHERE',
    description:
      'Discover its vast structures, from the labyrinthine city to the far reaches.',
    actionLabel: 'VIEW MAP',
  },
  sphereStatus: {
    title: 'RED SPHERE',
    subtitle: 'STATUS',
    state: 'ONLINE',
    signalBars: [26, 44, 34, 62, 48, 76, 52, 92, 68, 84, 58, 96, 46],
  },
  footer: {
    portalLabel: 'RED SPHERE PORTAL',
    credit: 'A PROJECT INSPIRED BY TSUTOMU NIHEI',
    languages: ['EN', 'JP', 'ES'] as LanguageCode[],
  },
} as const

export const SIDE_NAV_ITEMS: SideNavItem[] = [
  { id: 'explore', index: '01', label: 'EXPLORE' },
  { id: 'locations', index: '02', label: 'LOCATIONS', inactivePrefix: '/' },
  { id: 'lore', index: '03', label: 'LORE' },
  { id: 'about', index: '04', label: 'ABOUT' },
]

export const DESTINATION_ITEMS: DestinationItem[] = [
  {
    id: 'city',
    slug: 'the-city',
    title: 'THE CITY',
    subtitle: 'SECTOR 01 // MEGALITHIC SPIRES',
    imageSrc: getDestinationImage('the-city'),
  },
  {
    id: 'sewers',
    slug: 'the-sewers',
    title: 'THE SEWERS',
    subtitle: 'SECTOR 02 // SUB-CONDUIT NETWORK',
    imageSrc: getDestinationImage('the-sewers'),
  },
  {
    id: 'academy',
    slug: 'the-academy',
    title: 'THE ACADEMY',
    subtitle: 'SECTOR 03 // ARCHIVE CITADEL',
    imageSrc: getDestinationImage('the-academy'),
  },
  {
    id: 'net-terminal',
    slug: 'the-net-terminal',
    title: 'THE NET TERMINAL',
    subtitle: 'SECTOR 04 // ORBITAL INTERFACE',
    imageSrc: getDestinationImage('the-net-terminal'),
  },
]
