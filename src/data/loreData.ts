import { getDestinationImage } from './mediaSlots'

export interface LoreCharacterProfile {
  id: string
  code: string
  name: string
  role: string
  status: string
  bio: string
  weaponOrSkill: string
  affiliation: string
  portraitSrc?: string
  portraitPosition?: string
}

export interface LoreArticleColumn {
  id: string
  code: string
  heading: string
  body: string
}

export interface LoreCardItem {
  id: 'characters' | 'the-level-city' | 'silicon-life'
  index: string
  title: string
  subtitle: string
  archiveTag: string
  imageSrc?: string
  headerPosition?: string
  characters?: LoreCharacterProfile[]
  columns?: [LoreArticleColumn, LoreArticleColumn, LoreArticleColumn]
}

const loreImageModules = import.meta.glob<string>(
  '../assets/images/lore/*.{png,jpg,jpeg,webp,avif}',
  {
    eager: true,
    import: 'default',
  },
)

function getLoreImage(slug: string): string | undefined {
  const normalized = slug.toLowerCase()
  for (const [path, url] of Object.entries(loreImageModules)) {
    const fileName = path.split('/').pop()?.toLowerCase() ?? ''
    const baseName = fileName.replace(/\.[^.]+$/, '')
    if (baseName === normalized) {
      return url
    }
  }
  return undefined
}

export const LORE_CONTENT = {
  eyebrow: '// SYSTEM ARCHIVE — LORE',
  headlineTop: 'ECHOES OF THE',
  headlineAccent: 'MEGASTRUCTURE',
  description:
    'Thousands of levels built without end. Uncover the origins of the Net Terminal Gene, the rogue Safeguard, and the fractured remnants of humanity.',
  primaryCta: 'GO TO ABOUT',
  secondaryCta: 'BACK TO LOCATIONS',
} as const

export const LORE_ITEMS: LoreCardItem[] = [
  {
    id: 'characters',
    index: '01',
    title: 'CHARACTERS',
    subtitle: 'Killy, Cibo & Sanakan',
    archiveTag: 'FILE 01 // KEY SUBJECTS DOSSIER',
    imageSrc: getLoreImage('characters'),
    characters: [
      {
        id: 'killy',
        code: 'SUBJ-01 // WANDERER',
        name: 'KILLY',
        role: 'SILENT SEARCH AGENT',
        status: 'ACTIVE // UNVERIFIED AGE',
        bio: 'A taciturn traveler wandering thousands of megastructure strata in relentless search of a human carrying the uncontaminated Net Terminal Gene. Possessing unnatural durability and rapid regeneration, Killy rarely speaks—yet never hesitates when hostile Safeguards or Silicon Life bar his path.',
        weaponOrSkill: 'Gravitational Beam Emitter (GBE)',
        affiliation: 'Independent / Pre-Safeguard Origin',
        portraitSrc: '/media/characters/killy-character.webp',
        portraitPosition: 'center 18%',
      },
      {
        id: 'cibo',
        code: 'SUBJ-02 // SCIENTIST',
        name: 'CIBO',
        role: 'HEAD BIO-ELECTRIC RESEARCHER',
        status: 'SYNCHRONIZED // COMPANION',
        bio: 'Former chief scientist of the Capitol Bio-Electric Corporation who survived catastrophic Net Sphere experiments. Brilliant, resilient, and endlessly curious, Cibo acts as Killy’s technical strategist—decrypting ancient Administration interfaces, reconstructing damaged synthetic bodies, and bridging lost human knowledge.',
        weaponOrSkill: 'Net Sphere Decryption & Bio-Synthesis',
        affiliation: 'Capitol / Toha Heavy Industries Ally',
        portraitSrc: '/media/characters/cibo-character.webp',
        portraitPosition: 'center 14%',
      },
      {
        id: 'sanakan',
        code: 'SUBJ-03 // SAFEGUARD',
        name: 'SANAKAN',
        role: 'HIGH-TIER EXECUTION UNIT',
        status: 'ADAPTIVE // LETHAL PRIORITY',
        bio: 'Initially masquerading as a frail human child before revealing her true cybernetic form, Sanakan is an elite Safeguard agent engineered to purge unregistered inhabitants from the City. Armed with an integrated Gravitational Beam Emitter, her directives evolve dramatically across the depths of the Net Sphere.',
        weaponOrSkill: 'Integrated GBE & Safeguard Conversion',
        affiliation: 'Safeguard Defense System',
        portraitSrc: '/media/characters/sanakan-character.webp',
        portraitPosition: 'center 14%',
      },
    ],
  },
  {
    id: 'the-level-city',
    index: '02',
    title: 'THE LEVEL CITY',
    subtitle: 'Infinite Strata & Sectors',
    archiveTag: 'FILE 02 // STRUCTURAL TOPOLOGY',
    imageSrc: getLoreImage('the-level-city'),
    headerPosition: 'center 45%',
    columns: [
      {
        id: 'megastructure',
        code: 'SEC-01 // INFINITE EXPANSION',
        heading: 'THE MEGASTRUCTURE',
        body: 'Known simply as The City, the Megastructure is a continuous artificial superstructure stretching across astronomical distances without clear center or boundary. Driven by autonomous Builders disconnected from human control, new chambers, shafts, and empty towers grow perpetually into the void.',
      },
      {
        id: 'strata',
        code: 'SEC-02 // VERTICAL TOPOLOGY',
        heading: 'STRATA & SEPARATORS',
        body: 'Each stratum is separated by colossal impenetrable Megastructure floors spanning kilometers in thickness, pierced only by rare gravitational elevators, ruined staircases, and decaying power conduits. Travel between adjacent levels can take lone wanderers months or even years.',
      },
      {
        id: 'enclaves',
        code: 'SEC-03 // ISOLATED ENCLAVES',
        heading: 'HUMAN REMNANTS',
        body: 'Within these isolated pockets survive tiny human tribes with diverging languages, forgotten histories, and fragile scavenged technology—all treated as illegal trespassers by the automated Safeguard network whenever they venture beyond shielded enclaves.',
      },
    ],
  },
  {
    id: 'silicon-life',
    index: '03',
    title: 'SILICON LIFE',
    subtitle: 'Synthetic Predators',
    archiveTag: 'FILE 03 // BIO-SYNTHETIC THREAT',
    imageSrc: getLoreImage('silicon-life'),
    headerPosition: 'center 34%',
    columns: [
      {
        id: 'genesis',
        code: 'BIO-01 // ORIGIN PROTOCOL',
        heading: 'SYNTHETIC GENESIS',
        body: 'Born from an ancient cybernetic cult that stole Safeguard conversion technology, Silicon Lifeforms are inorganic biomechanical beings designed to thrive in the chaotic expanse of the City. They actively oppose any restoration of human control over the Net Sphere.',
      },
      {
        id: 'predators',
        code: 'BIO-02 // COMBAT EVOLUTION',
        heading: 'PREDATORY FRAMES',
        body: 'Unlike rigid Safeguard drones, Silicon Life exhibits individuality, twisted aesthetics, and predatory cunning—modifying their own frames with stolen weaponry, optical cloaking, and high-output energy blades while hunting human settlements for genetic material.',
      },
      {
        id: 'agenda',
        code: 'BIO-03 // CHAOS DIRECTIVE',
        heading: 'ANTI-NET AGENDA',
        body: 'Because the chaotic expansion of the City guarantees their survival, Silicon Life factions relentlessly pursue bearers of the Net Terminal Gene and anyone capable of reconnecting humanity to the Administration.',
      },
    ],
  },
]

export function getLoreHeaderVisual(item: LoreCardItem): string | undefined {
  if (item.id === 'the-level-city') {
    return getDestinationImage('the-city') ?? item.imageSrc
  }
  if (item.id === 'silicon-life') {
    return '/media/characters/silicon-life-characters.webp'
  }
  return item.imageSrc
}
