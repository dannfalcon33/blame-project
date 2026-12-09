import { getDestinationImage } from './mediaSlots'

export interface TargetSector {
  id: string
  index: string
  previewCode: string
  sectorTag: string
  title: string
  coordinates: string
  imageSrc?: string
  isSpecial?: boolean
}

export const LOCATIONS_CONTENT = {
  eyebrow: '// SECTOR 02 — LOCATIONS',
  headlineTop: 'ENDLESS STRATA',
  headlineMid: 'OF THE DARK',
  headlineAccent: 'MEGASTRUCTURE',
  description:
    'Spanning thousands of kilometers of self-replicating steel, forgotten transit bridges, and silent vertical shafts, every sector shifts beyond human mapping.',
  primaryCta: 'SCAN ACTIVE SECTORS',
  secondaryCta: 'BACK TO EXPLORE',
} as const

export const TARGET_SECTORS: TargetSector[] = [
  {
    id: 'city',
    index: '01',
    previewCode: 'LOCATION PREVIEW // SEC_01',
    sectorTag: '// SECTOR 01',
    title: 'THE CITY',
    coordinates: 'COORD: 981.1749°S 917.6187°W',
    imageSrc: getDestinationImage('the-city'),
  },
  {
    id: 'sewers',
    index: '02',
    previewCode: 'LOCATION PREVIEW // SEC_02',
    sectorTag: '// SECTOR 02',
    title: 'THE SEWERS',
    coordinates: 'COORD: 412.6083°N 684.2915°E',
    imageSrc: getDestinationImage('the-sewers'),
  },
  {
    id: 'academy',
    index: '03',
    previewCode: 'LOCATION PREVIEW // SEC_03',
    sectorTag: '// SECTOR 03',
    title: 'THE ACADEMY',
    coordinates: 'COORD: 735.9204°S 249.8410°W',
    imageSrc: getDestinationImage('the-academy'),
  },
  {
    id: 'net-terminal',
    index: '04',
    previewCode: 'LOCATION PREVIEW // SEC_04',
    sectorTag: '// SECTOR 04',
    title: 'THE NET TERMINAL',
    coordinates: 'COORD: 604.3182°N 819.5540°E',
    imageSrc: getDestinationImage('the-net-terminal'),
  },
  {
    id: 'central-red-sphere',
    index: '05',
    previewCode: 'SPECIAL TARGET // CORE_05',
    sectorTag: '// CORE OBJECTIVE 05',
    title: 'CENTRAL RED SPHERE',
    coordinates: 'COORD: 000.0000°X 999.9999°Z',
    imageSrc: '/media/webm/hero-background-poster.webp',
    isSpecial: true,
  },
]
