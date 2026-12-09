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
  sectorCode: string
  paragraphs: [string, string, string]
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
    sectorCode: 'NODE-01 // STRATA 4082',
    imageSrc: getDestinationImage('the-city'),
    paragraphs: [
      'Rising beyond every known horizon, The City is an unchecked vertical labyrinth forged by autonomous Builders operating without human command for millennia. Colossal concrete monoliths and rusted steel bridges interlace across kilometers of pale industrial fog.',
      'Scattered remnants of human settlements cling to forgotten power relays deep within its upper tiers, cut off from one another by shifting bulkheads and unmapped chasms. Every corridor bears the scars of ancient structural rewrites.',
      'Beneath the surface quiet, automated Safeguard units patrol dormant transit spines, instantly neutralizing any unregistered signature that dares cross into restricted megastructure sectors.',
    ],
  },
  {
    id: 'sewers',
    slug: 'the-sewers',
    title: 'THE SEWERS',
    subtitle: 'SECTOR 02 // SUB-CONDUIT NETWORK',
    sectorCode: 'NODE-02 // DEPTH -9140',
    imageSrc: getDestinationImage('the-sewers'),
    paragraphs: [
      'Carved miles below the primary strata, The Sewers form an abyssal circulatory system of pressurized coolant pipes, storm reservoirs, and corroded maintenance tunnels. Steam vents hiss through echoing iron vaults bathed only in flickering crimson warning beacons.',
      'Because Safeguard sensors suffer severe interference inside the dense metallic piping, wanderers and scavengers often use these flooded drainage arteries to bypass heavily fortified upper checkpoints.',
      'Yet the depths hold their own hazards: unstable thermal discharges, collapsing catwalks, and rogue silicon lifeforms that ambush travelers along the narrow waterlogged causeways.',
    ],
  },
  {
    id: 'academy',
    slug: 'the-academy',
    title: 'THE ACADEMY',
    subtitle: 'SECTOR 03 // ARCHIVE CITADEL',
    sectorCode: 'NODE-03 // VAULT 1187',
    imageSrc: getDestinationImage('the-academy'),
    paragraphs: [
      'Suspended inside an immense cathedral-like shaft, The Academy preserves fragments of pre-collapse engineering, architectural blueprints, and fractured genetic records from the earliest eras of the Net Sphere.',
      'Towering stone-gray buttresses and crisscrossed skybridges surround its central data spire, where obsolete terminal interfaces still flicker with decaying telemetry from lost research divisions.',
      'Scholars and synthetic custodians once sought to reconstruct the Net Terminal Gene within these halls, leaving behind sealed laboratories whose encrypted archives remain coveted across the City.',
    ],
  },
  {
    id: 'net-terminal',
    slug: 'the-net-terminal',
    title: 'THE NET TERMINAL',
    subtitle: 'SECTOR 04 // ORBITAL INTERFACE',
    sectorCode: 'NODE-04 // CORE LINK 00',
    imageSrc: getDestinationImage('the-net-terminal'),
    paragraphs: [
      'Anchored around a colossal central spire, The Net Terminal is a massive suspended ring array engineered as a physical gateway between the Megastructure and the vast digital plane of the Red Sphere.',
      'Countless suspension conduits radiate outward from its rotating perimeter, funneling immense energy reserves into the core relays while maintenance cranes hang frozen in silent standby above the mist.',
      'Only a bearer of clean genetic authorization can unlock its deepest synchronization protocols—an event capable of halting the endless expansion of the City and restoring order to the system.',
    ],
  },
]
