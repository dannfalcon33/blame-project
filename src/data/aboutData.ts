export type AboutCardIcon = 'artist' | 'works' | 'read'

export type AboutModalId = 'meet-the-artist' | 'major-works' | 'where-to-read'

export interface ArtistSpec {
  label: string
  value: string
}

export interface ArtistProfileData {
  photoSrc: string
  name: string
  nativeName: string
  role: string
  specs: ArtistSpec[]
  bioParagraphs: [string, string, string]
  notableWorks: string[]
}

export interface MajorWorkEntry {
  id: string
  code: string
  year: string
  title: string
  genre: string
  volumes: string
  synopsis: string
}

export interface LegalLinkItem {
  label: string
  region: string
  url: string
}

export interface LegalColumnData {
  id: string
  code: string
  heading: string
  summary: string
  highlights?: string[]
  links?: LegalLinkItem[]
}

export interface AboutCardItem {
  id: AboutModalId
  tag: string
  title: string
  description: string
  actionLabel: string
  icon: AboutCardIcon
  modalArchiveTag: string
  modalIndex: string
  artistProfile?: ArtistProfileData
  majorWorks?: MajorWorkEntry[]
  legalColumns?: [LegalColumnData, LegalColumnData, LegalColumnData]
}

export const ABOUT_CONTENT = {
  eyebrowPrefix: '// 04 //',
  eyebrowLabel: 'ABOUT THE PROJECT',
  headlineTop: 'A TRIBUTE TO',
  headlineAccent: 'TSUTOMU NIHEI',
  archiveBadge: '[ UNOFFICIAL FAN-MADE ARCHIVE // NON-COMMERCIAL ]',
  description:
    "This interactive platform is an unofficial, non-profit fan tribute dedicated to the seminal cyberpunk manga BLAME! (1997) created by Tsutomu Nihei (弐瓶 勉). Driven by awe for his colossal, desolate megastructures, this project celebrates Killy's endless pilgrimage through the synthetic abyss, as well as Nihei's companion works including NOiSE, Biomega, and Knights of Sidonia.",
  disclaimer:
    '// CREATED BY FANS FOR THE COMMUNITY • NOT AFFILIATED WITH KODANSHA OR THE AUTHOR',
  timelineChips: [
    'BLAME! (1997)',
    'NOiSE (2000)',
    'BIOMEGA (2004)',
    'APOSIMZ (2017)',
  ],
  ctaLabel: 'BACK TO LORE',
} as const

export const ABOUT_CARDS: AboutCardItem[] = [
  {
    id: 'meet-the-artist',
    tag: '[ 01 // THE ARTIST ]',
    title: 'MEET THE ARTIST',
    description:
      'Tsutomu Nihei: biography, career, and the architectural art of the megastructure.',
    actionLabel: 'LEARN MORE',
    icon: 'artist',
    modalIndex: '01',
    modalArchiveTag: 'FILE 01 // AUTHOR BIOGRAPHY & ARCHITECTURAL LEGACY',
    artistProfile: {
      photoSrc: '/media/picture/tsutomu-nihei.webp',
      name: 'TSUTOMU NIHEI',
      nativeName: '弐瓶 勉',
      role: 'MANGAKA & ARCHITECTURAL WORLD-BUILDER',
      specs: [
        { label: 'BORN', value: 'February 26, 1971 — Kōriyama, Fukushima, Japan' },
        { label: 'TRAINING', value: 'Architecture & Parsons School of Design (NYC)' },
        { label: 'DEBUT', value: 'BLAME! One-Shot — Afternoon Shiki Prize (1995)' },
        { label: 'SIGNATURE', value: 'Brutalist Megastructures & Minimalist Dialogue' },
      ],
      bioParagraphs: [
        'Born in Fukushima in 1971, Tsutomu Nihei trained in architecture and worked in construction before moving to New York City to study briefly at the Parsons School of Design. Rather than pursuing conventional buildings, he returned to Japan to translate his obsession with monumental concrete, steel lattices, and vertiginous scale into manga.',
        'After assisting Tsutomu Takahashi on Jiraishin, Nihei won the Kodansha Afternoon Four Seasons Prize in 1995 and launched his landmark series BLAME! (1997–2003). Its sparse dialogue, oppressive ink work, and impossible megastructures quickly earned a devoted international following across cyberpunk cinema, comics, and video games.',
        'Across three decades—from dark biomechanical sagas like NOiSE, ABARA, and Biomega to his Kodansha Award-winning space opera Knights of Sidonia, APOSIMZ, Kaina of the Great Snow Sea, and Tower Dungeon—Nihei has continually reinvented sci-fi and dark fantasy through unmistakable architectural storytelling.',
      ],
      notableWorks: [
        'BLAME! (1997)',
        'NOiSE (2000)',
        'ABARA (2005)',
        'BIOMEGA (2004)',
        'KNIGHTS OF SIDONIA (2009)',
        'APOSIMZ (2017)',
        'KAINA (2022)',
        'TOWER DUNGEON (2023)',
      ],
    },
  },
  {
    id: 'major-works',
    tag: '[ 02 // HIS WORKS ]',
    title: 'MAJOR WORKS',
    description:
      'Explore BLAME!, NOiSE, Biomega, Knights of Sidonia, APOSIMZ, and other works.',
    actionLabel: 'EXPLORE WORKS',
    icon: 'works',
    modalIndex: '02',
    modalArchiveTag: 'FILE 02 // SELECTED BIBLIOGRAPHY ARCHIVE',
    majorWorks: [
      {
        id: 'noise',
        code: 'WRK-01 // PREQUEL',
        year: '2000 – 2001',
        title: 'NOiSE',
        genre: 'CYBERPUNK NOIR',
        volumes: '1 VOLUME (COMPLETE)',
        synopsis:
          'Set centuries before BLAME!, detective Musubi Susono investigates ritual abductions tied to a rogue tech cult—revealing the dark genesis of Silicon Life and the collapse of human Net Sphere governance.',
      },
      {
        id: 'biomega',
        code: 'WRK-02 // BIO-THRILLER',
        year: '2004 – 2009',
        title: 'BIOMEGA',
        genre: 'BIOPUNK / ACTION',
        volumes: '6 VOLUMES (COMPLETE)',
        synopsis:
          'Toha Heavy Industries synthetic agent Zoichi Kanoe tears across the artificial island 9JO on his heavy motorcycle, searching for humans immune to the N5S drone-mutation plague before rival factions remake Earth.',
      },
      {
        id: 'abara',
        code: 'WRK-03 // BIOMECHANICAL',
        year: '2005 – 2006',
        title: 'ABARA',
        genre: 'DARK SCI-FI / HORROR',
        volumes: '2 VOLUMES (DELUXE 1 VOL.)',
        synopsis:
          'Inside a bleak industrial world dominated by colossal mausoleums, a mysterious warrior capable of manifesting bone-like Black Gauna armor confronts rampaging White Gauna predators in kinetic, ink-drenched battles.',
      },
      {
        id: 'knights-of-sidonia',
        code: 'WRK-04 // SPACE OPERA',
        year: '2009 – 2015',
        title: 'KNIGHTS OF SIDONIA',
        genre: 'MECHA / HARD SCI-FI',
        volumes: '15 VOLUMES (COMPLETE)',
        synopsis:
          'Winner of the 39th Kodansha Manga Award. Aboard the massive generation seed ship Sidonia, pilot Nagate Tanikaze defends humanity’s last survivors from enigmatic shapeshifting cosmic entities called Gauna.',
      },
      {
        id: 'aposimz',
        code: 'WRK-05 // FROZEN SHELL',
        year: '2017 – 2021',
        title: 'APOSIMZ',
        genre: 'POST-APOCALYPTIC SCI-FI',
        volumes: '9 VOLUMES (COMPLETE)',
        synopsis:
          'On an artificial planet whose surface is a freezing shell of decaying white megastructure, Etherow inherits a rare code and an enigmatic automaton ally, Titania, to resist the tyrannical Rebedoan Empire.',
      },
      {
        id: 'tower-dungeon',
        code: 'WRK-06 // MODERN ERA',
        year: '2022 – PRESENT',
        title: 'KAINA & TOWER DUNGEON',
        genre: 'ARCHITECTURAL FANTASY',
        volumes: 'ONGOING / SERIES',
        synopsis:
          'Expanding beyond pure cyberpunk, Kaina of the Great Snow Sea (2022) and Tower Dungeon (2023) reimagine Nihei’s signature colossal vertical structures inside mythic canopy worlds and perilous hundred-floor labyrinths.',
      },
    ],
  },
  {
    id: 'where-to-read',
    tag: '[ 03 // WHERE TO READ ]',
    title: 'WHERE TO READ THE MANGA',
    description:
      'Find official editions, authorized platforms, and physical publications.',
    actionLabel: 'WHERE TO READ',
    icon: 'read',
    modalIndex: '03',
    modalArchiveTag: 'FILE 03 // OFFICIAL EDITIONS & LEGAL ACCESS GUIDE',
    legalColumns: [
      {
        id: 'physical-editions',
        code: 'ED-01 // PRINT ARCHIVE',
        heading: 'PHYSICAL EDITIONS',
        summary:
          'The definitive way to experience Nihei’s intricate double-page architectural spreads is in print through authorized Master and Collector editions.',
        highlights: [
          'English: BLAME! Master Edition (Vols. 1–6) published by Vertical / Kodansha USA — large-format omnibus with remastered art and translation.',
          'Español (España / LatAm): BLAME! Master Edition publicada por Panini Manga (6 tomos de gran formato) y reediciones oficiales en librerías especializadas.',
          'Companion Hardcover: NOiSE (single-volume hardcover edition by Kodansha USA) & BLAME! Academy and So On.',
        ],
      },
      {
        id: 'digital-platforms',
        code: 'ED-02 // AUTHORIZED STORES',
        heading: 'LEGAL DIGITAL PLATFORMS',
        summary:
          'Read or purchase officially licensed digital volumes worldwide with high-resolution artwork directly supporting Kodansha and Tsutomu Nihei.',
        links: [
          {
            label: 'KODANSHA USA — OFFICIAL CATALOG',
            region: 'PRINT & DIGITAL (EN)',
            url: 'https://kodansha.us/series/blame/',
          },
          {
            label: 'K MANGA — OFFICIAL APP',
            region: 'CHAPTERS & VOLUMES (EN)',
            url: 'https://kmanga.kodansha.com/',
          },
          {
            label: 'BOOK☆WALKER GLOBAL',
            region: 'DRM DIGITAL STORE (GLOBAL)',
            url: 'https://global.bookwalker.jp/',
          },
          {
            label: 'AMAZON / KINDLE — MASTER EDITION',
            region: 'PAPERBACK & EBOOK (EN / ES)',
            url: 'https://www.amazon.com/s?k=BLAME+Master+Edition+Tsutomu+Nihei',
          },
        ],
      },
      {
        id: 'collector-guide',
        code: 'ED-03 // SUPPORT THE AUTHOR',
        heading: 'COLLECTING LEGALLY',
        summary:
          'This portal hosts zero manga scans or pirated chapters. Purchasing licensed volumes funds reprints, translations, and Tsutomu Nihei’s ongoing projects.',
        highlights: [
          'Verify official publishers: look for Kodansha / Vertical (English), Panini Manga (Spanish), Glénat (French), or Manga Cult (German).',
          'Reading order tip: start with BLAME! Master Edition Vols. 1–6, then read NOiSE for the prequel backstory of Silicon Life.',
          'Local libraries & comic shops: many public library networks also carry BLAME! Master Edition through Libby / Hoopla.',
        ],
      },
    ],
  },
]
