import type { DestinationItem, LanguageCode, SideNavItem } from '../data/heroData'
import type { TargetSector } from '../data/locationsData'
import type { LoreCardItem } from '../data/loreData'
import type { AboutCardItem } from '../data/aboutData'

export interface MapNodeTranslation {
  label: string
  sector: string
}

export interface SiteTranslations {
  htmlLang: 'en' | 'ja' | 'es'
  preloader: {
    ariaLabel: string
    connecting: string
  }
  header: {
    brandTitle: string
    brandSubtitle: string
    telemetryLabel: string
    menuOpenAria: string
    menuCloseAria: string
    menuEyebrow: string
  }
  footer: {
    portalLabel: string
    credit: string
    languageLabel: string
    languageAria: string
    socialsAria: string
  }
  sideNav: {
    ariaLabel: string
    items: SideNavItem[]
  }
  hero: {
    eyebrow: string
    headlineTop: string
    headlineMid: string
    headlineAccent: string
    description: string
    primaryCta: string
    secondaryCta: string
  }
  destinationsPanel: {
    ariaLabel: string
    eyebrow: string
    titleLine1: string
    titleLine2: string
    description: string
    actionLabel: string
  }
  sphereStatus: {
    ariaLabel: string
    title: string
    subtitle: string
    state: string
    signalBars: readonly number[]
  }
  destinations: {
    items: DestinationItem[]
    closeLabel: string
  }
  mapModal: {
    ariaLabel: string
    eyebrow: string
    title: string
    legend: string
    mobileHint: string
    panMode: string
    orbitMode: string
    resetAria: string
    zoomInAria: string
    zoomOutAria: string
    closeLabel: string
    nodes: Record<string, MapNodeTranslation>
  }
  trailerModal: {
    eyebrow: string
    title: string
    standbySignal: string
    standbySub: string
    closeLabel: string
  }
  locations: {
    ariaLabel: string
    eyebrow: string
    headlineTop: string
    headlineMid: string
    headlineAccent: string
    description: string
    primaryCta: string
    secondaryCta: string
    targetCardAria: string
    destineAction: string
    prevAria: string
    nextAria: string
    targets: TargetSector[]
  }
  lore: {
    ariaLabel: string
    categoriesAria: string
    eyebrow: string
    headlineTop: string
    headlineAccent: string
    description: string
    primaryCta: string
    secondaryCta: string
    closeLabel: string
    specLabels: {
      equipment: string
      affiliation: string
      status: string
    }
    items: LoreCardItem[]
  }
  about: {
    ariaLabel: string
    modulesAria: string
    eyebrowPrefix: string
    eyebrowLabel: string
    headlineTop: string
    headlineAccent: string
    archiveBadge: string
    description: string
    disclaimer: string
    timelineChips: readonly string[]
    ctaLabel: string
    closeLabel: string
    creatorTagPrefix: string
    keyBibliographyLabel: string
    cards: AboutCardItem[]
  }
}

export type TranslationRegistry = Record<LanguageCode, SiteTranslations>
