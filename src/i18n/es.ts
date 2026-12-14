import { DESTINATION_ITEMS, HERO_CONTENT } from '../data/heroData'
import { TARGET_SECTORS } from '../data/locationsData'
import { LORE_ITEMS } from '../data/loreData'
import type { SiteTranslations } from './types'

export const ES_TRANSLATIONS: SiteTranslations = {
  htmlLang: 'es',
  preloader: {
    ariaLabel: 'Conectando a la Red Esfera',
    connecting: 'CONECTANDO A LA RED ESFERA',
  },
  header: {
    brandTitle: 'RED ESFERA',
    brandSubtitle: 'PORTAL INTERACTIVO',
    telemetryLabel: 'NÚCLEO RED ESFERA',
  },
  footer: {
    portalLabel: 'PORTAL RED ESFERA',
    credit: 'UN PROYECTO INSPIRADO EN TSUTOMU NIHEI',
    languageLabel: 'IDIOMA:',
    languageAria: 'Selector de idioma',
    socialsAria: 'Redes sociales',
  },
  sideNav: {
    ariaLabel: 'Navegación de secciones Red Esfera',
    items: [
      { id: 'explore', index: '01', label: 'EXPLORAR' },
      { id: 'locations', index: '02', label: 'UBICACIONES', inactivePrefix: '/' },
      { id: 'lore', index: '03', label: 'LORE' },
      { id: 'about', index: '04', label: 'ACERCA' },
    ],
  },
  hero: {
    eyebrow: '// LA RED ESFERA',
    headlineTop: 'UN VASTO MUNDO',
    headlineMid: 'DE RUINAS',
    headlineAccent: 'MECÁNICAS',
    description:
      'En un mundo de estructuras infinitas, la Red Esfera lo conecta todo. Explora sus profundidades, revela sus secretos y contempla los últimos vestigios de la humanidad.',
    primaryCta: 'ENTRAR A LA RED ESFERA',
    secondaryCta: 'VER TRÁILER',
  },
  destinationsPanel: {
    ariaLabel: 'Destinos — Explora la Red Esfera',
    eyebrow: 'DESTINOS',
    titleLine1: 'EXPLORA',
    titleLine2: 'LA RED ESFERA',
    description:
      'Descubre sus colosales estructuras, desde la ciudad laberíntica hasta los confines.',
    actionLabel: 'VER MAPA',
  },
  sphereStatus: {
    ariaLabel: 'Mapa 3D y estado de la Red Esfera',
    title: 'RED ESFERA',
    subtitle: 'ESTADO',
    state: 'EN LÍNEA',
    signalBars: HERO_CONTENT.sphereStatus.signalBars,
  },
  destinations: {
    closeLabel: 'CERRAR TERMINAL',
    items: [
      {
        ...DESTINATION_ITEMS[0],
        title: 'LA CIUDAD',
        subtitle: 'SECTOR 01 // AGUJAS MEGALÍTICAS',
        sectorCode: 'NODO-01 // ESTRATO 4082',
        paragraphs: [
          'Elevándose más allá de todo horizonte conocido, La Ciudad es un laberinto vertical descontrolado forjado por Constructores autónomos que operan sin mandato humano desde hace milenios. Monolitos de hormigón colosales y puentes de acero oxidado se entrelazan entre kilómetros de niebla industrial.',
          'Pequeños vestigios de asentamientos humanos se aferran a relés de energía olvidados en los niveles superiores, aislados unos de otros por mamparos cambiantes y abismos sin cartografiar. Cada corredor conserva las cicatrices de antiguas reescrituras estructurales.',
          'Bajo la quietud aparente, unidades automatizadas del Salvaguarda patrullan las arterias de tránsito inactivas, neutralizando al instante cualquier firma no registrada que cruce hacia sectores restringidos de la Megaestructura.',
        ],
      },
      {
        ...DESTINATION_ITEMS[1],
        title: 'LAS CLOACAS',
        subtitle: 'SECTOR 02 // RED SUBTERRÁNEA',
        sectorCode: 'NODO-02 // PROF. -9140',
        paragraphs: [
          'Excavadas kilómetros por debajo de los estratos principales, Las Cloacas conforman un sistema circulatorio abisal de tuberías de refrigerante a presión, embalses pluviales y túneles de mantenimiento corroídos. El vapor silba entre bóvedas de hierro iluminadas solo por balizas rojas parpadeantes.',
          'Debido a que los sensores del Salvaguarda sufren graves interferencias dentro de la densa red metálica, viajeros y carroñeros utilizan estas arterias inundadas para eludir los puntos de control fuertemente fortificados de los niveles superiores.',
          'Aun así, las profundidades esconden sus propios peligros: descargas térmicas inestables, pasarelas a punto de colapsar y seres de silicio errantes que emboscan a los caminantes a lo largo de los estrechos pasos anegados.',
        ],
      },
      {
        ...DESTINATION_ITEMS[2],
        title: 'LA ACADEMIA',
        subtitle: 'SECTOR 03 // CIUDADELA DE ARCHIVOS',
        sectorCode: 'NODO-03 // BÓVEDA 1187',
        paragraphs: [
          'Suspendida dentro de un inmenso pozo de escala catedralicia, La Academia resguarda fragmentos de ingeniería previa al colapso, planos arquitectónicos y registros genéticos fracturados de las primeras eras de la Red Esfera.',
          'Contrafuertes de piedra gris y pasarelas elevadas rodean su aguja central de datos, donde terminales obsoletas aún parpadean con telemetría degradada de divisiones de investigación desaparecidas.',
          'Eruditos y custodios sintéticos intentaron alguna vez reconstruir el Gen de Terminal de Red en estas salas, dejando laboratorios sellados cuyos archivos cifrados siguen siendo codiciados en toda la Ciudad.',
        ],
      },
      {
        ...DESTINATION_ITEMS[3],
        title: 'TERMINAL DE RED',
        subtitle: 'SECTOR 04 // INTERFAZ ORBITAL',
        sectorCode: 'NODO-04 // ENLACE 00',
        paragraphs: [
          'Anclada alrededor de una colosal aguja central, la Terminal de Red es un anillo suspendido de proporciones titánicas diseñado como pasarela física entre la Megaestructura y el vasto plano digital de la Red Esfera.',
          'Innumerables conductos de suspensión irradian desde su perímetro giratorio, canalizando reservas inmensas de energía hacia los relés centrales mientras grúas de mantenimiento cuelgan congeladas en silencio sobre la bruma.',
          'Solo un portador con autorización genética limpia puede desbloquear sus protocolos de sincronización más profundos: un evento capaz de detener la expansión infinita de la Ciudad y restaurar el orden del sistema.',
        ],
      },
    ],
  },
  mapModal: {
    ariaLabel: 'Mapa radar táctico 3D de la Red Esfera',
    eyebrow: '// RADAR TÁCTICO RED ESFERA — RUTA 01 → 05',
    title: 'MAPA DE NAVEGACIÓN DE SECTORES',
    legend: 'RUTA DE TRÁNSITO ACTIVA // PROYECCIÓN RADAR FIJA',
    closeLabel: 'CERRAR MAPA',
    nodes: {
      city: { label: 'LA CIUDAD', sector: 'ESTRATO 4082' },
      sewers: { label: 'LAS CLOACAS', sector: 'PROF. -9140' },
      academy: { label: 'LA ACADEMIA', sector: 'BÓVEDA 1187' },
      'net-terminal': { label: 'TERMINAL DE RED', sector: 'ANILLO RELÉ' },
      'central-red-sphere': { label: 'RED ESFERA CENTRAL', sector: 'NÚCLEO 00' },
    },
  },
  trailerModal: {
    eyebrow: '// TRANSMISIÓN DE ARCHIVO — SEÑAL TRÁILER',
    title: 'RED ESFERA // TRÁILER',
    standbySignal: 'SIN SEÑAL // STREAM EN ESPERA',
    standbySub: 'RANURA YOUTUBE API INICIALIZADA',
    closeLabel: 'CERRAR TRÁILER',
  },
  locations: {
    ariaLabel: 'Sector 02 — Ubicaciones',
    eyebrow: '// SECTOR 02 — UBICACIONES',
    headlineTop: 'ESTRATOS SIN FIN',
    headlineMid: 'DE LA OSCURA',
    headlineAccent: 'MEGAESTRUCTURA',
    description:
      'Abarcando miles de kilómetros de acero autorreplicante, puentes de tránsito olvidados y pozos verticales silenciosos, cada sector muta más allá de todo mapa humano.',
    primaryCta: 'SOBRE EL LORE',
    secondaryCta: 'VOLVER A EXPLORAR',
    targetCardAria: 'Selector de sector objetivo',
    destineAction: 'DESTINO SELECCIONADO',
    prevAria: 'Ubicación objetivo anterior',
    nextAria: 'Siguiente ubicación objetivo',
    targets: [
      {
        ...TARGET_SECTORS[0],
        previewCode: 'VISTA PREVIA // SEC_01',
        sectorTag: '// SECTOR 01',
        title: 'LA CIUDAD',
        coordinates: 'COORD: 981.1749°S 917.6187°O',
      },
      {
        ...TARGET_SECTORS[1],
        previewCode: 'VISTA PREVIA // SEC_02',
        sectorTag: '// SECTOR 02',
        title: 'LAS CLOACAS',
        coordinates: 'COORD: 412.6083°N 684.2915°E',
      },
      {
        ...TARGET_SECTORS[2],
        previewCode: 'VISTA PREVIA // SEC_03',
        sectorTag: '// SECTOR 03',
        title: 'LA ACADEMIA',
        coordinates: 'COORD: 735.9204°S 249.8410°O',
      },
      {
        ...TARGET_SECTORS[3],
        previewCode: 'VISTA PREVIA // SEC_04',
        sectorTag: '// SECTOR 04',
        title: 'TERMINAL DE RED',
        coordinates: 'COORD: 604.3182°N 819.5540°E',
      },
      {
        ...TARGET_SECTORS[4],
        previewCode: 'OBJETIVO ESPECIAL // CORE_05',
        sectorTag: '// OBJETIVO NÚCLEO 05',
        title: 'RED ESFERA CENTRAL',
        coordinates: 'COORD: 000.0000°X 999.9999°Z',
      },
    ],
  },
  lore: {
    ariaLabel: 'Sector 03 — Lore',
    categoriesAria: 'Categorías del archivo Lore',
    eyebrow: '// ARCHIVO DEL SISTEMA — LORE',
    headlineTop: 'ECOS DE LA',
    headlineAccent: 'MEGAESTRUCTURA',
    description:
      'Miles de niveles construidos sin fin. Descubre el origen del Gen de Terminal de Red, el Salvaguarda descontrolado y los restos fragmentados de la humanidad.',
    primaryCta: 'IR A ACERCA',
    secondaryCta: 'VOLVER A UBICACIONES',
    closeLabel: 'CERRAR ARCHIVO',
    specLabels: {
      equipment: 'EQUIPO',
      affiliation: 'AFILIACIÓN',
      status: 'ESTADO',
    },
    items: [
      {
        ...LORE_ITEMS[0],
        title: 'PERSONAJES',
        subtitle: 'Killy, Cibo y Sanakan',
        archiveTag: 'ARCHIVO 01 // EXPEDIENTE DE SUJETOS CLAVE',
        characters: [
          {
            ...LORE_ITEMS[0].characters![0],
            code: 'SUJ-01 // ERRANTE',
            name: 'KILLY',
            role: 'AGENTE DE BÚSQUEDA SILENCIOSO',
            status: 'ACTIVO // EDAD NO VERIFICADA',
            bio: 'Un viajero taciturno que recorre miles de estratos de la Megaestructura en busca incansable de un humano portador del Gen de Terminal de Red sin contaminar. Dotado de resistencia sobrenatural y rápida regeneración, Killy rara vez habla, pero nunca duda cuando el Salvaguarda o los Seres de Silicio bloquean su camino.',
            weaponOrSkill: 'Emisor de Rayos Gravitacionales (GBE)',
            affiliation: 'Independiente / Origen Pre-Salvaguarda',
          },
          {
            ...LORE_ITEMS[0].characters![1],
            code: 'SUJ-02 // CIENTÍFICA',
            name: 'CIBO',
            role: 'JEFA DE INVESTIGACIÓN BIO-ELÉCTRICA',
            status: 'SINCRONIZADA // COMPAÑERA',
            bio: 'Antigua científica jefe de la Corporación Bio-Eléctrica del Capitolio que sobrevivió a catastróficos experimentos con la Red Esfera. Brillante, tenaz e incansablemente curiosa, Cibo actúa como estratega técnica de Killy: descifra interfaces de la Administración, reconstruye cuerpos sintéticos y enlaza el conocimiento humano perdido.',
            weaponOrSkill: 'Descifrado de Red Esfera y Bio-Síntesis',
            affiliation: 'Capitolio / Aliada de Industrias Pesadas Toha',
          },
          {
            ...LORE_ITEMS[0].characters![2],
            code: 'SUJ-03 // SALVAGUARDA',
            name: 'SANAKAN',
            role: 'UNIDAD DE EJECUCIÓN DE ALTO NIVEL',
            status: 'ADAPTATIVA // PRIORIDAD LETAL',
            bio: 'Oculta inicialmente bajo la apariencia de una niña humana frágil antes de revelar su verdadera forma cibernética, Sanakan es una agente de élite del Salvaguarda diseñada para purgar habitantes sin registro. Armada con un Emisor Gravitacional integrado, sus directivas evolucionan drásticamente en las profundidades de la Red Esfera.',
            weaponOrSkill: 'GBE Integrado y Conversión Salvaguarda',
            affiliation: 'Sistema de Defensa Salvaguarda',
          },
        ],
      },
      {
        ...LORE_ITEMS[1],
        title: 'LA CIUDAD DE NIVELES',
        subtitle: 'Estratos y sectores infinitos',
        archiveTag: 'ARCHIVO 02 // TOPOLOGÍA ESTRUCTURAL',
        columns: [
          {
            id: 'megastructure',
            code: 'SEC-01 // EXPANSIÓN INFINITA',
            heading: 'LA MEGAESTRUCTURA',
            body: 'Conocida simplemente como La Ciudad, la Megaestructura es una superestructura artificial continua que se extiende a lo largo de distancias astronómicas sin centro ni frontera definidos. Impulsada por Constructores autónomos desconectados del control humano, nuevas cámaras, pozos y torres vacías crecen perpetuamente hacia el vacío.',
          },
          {
            id: 'strata',
            code: 'SEC-02 // TOPOLOGÍA VERTICAL',
            heading: 'ESTRATOS Y SEPARADORES',
            body: 'Cada estrato está separado por colosales pisos impenetrables de Megaestructura con kilómetros de espesor, perforados únicamente por escasos elevadores gravitacionales, escaleras en ruinas y conductos de energía decadentes. Viajar entre niveles contiguos puede tomarle a un viajero solitario meses o incluso años.',
          },
          {
            id: 'enclaves',
            code: 'SEC-03 // ENCLAVES AISLADOS',
            heading: 'VESTIGIOS HUMANOS',
            body: 'Dentro de estos bolsillos aislados sobreviven diminutas tribus humanas con idiomas divergentes, historias olvidadas y frágil tecnología recuperada; todos tratados como intrusos ilegales por la red automatizada del Salvaguarda cada vez que se aventuran fuera de los enclaves protegidos.',
          },
        ],
      },
      {
        ...LORE_ITEMS[2],
        title: 'SERES DE SILICIO',
        subtitle: 'Depredadores sintéticos',
        archiveTag: 'ARCHIVO 03 // AMENAZA BIO-SINTÉTICA',
        columns: [
          {
            id: 'genesis',
            code: 'BIO-01 // PROTOCOLO DE ORIGEN',
            heading: 'GÉNESIS SINTÉTICA',
            body: 'Nacidos de un antiguo culto cibernético que robó tecnología de conversión del Salvaguarda, los Seres de Silicio son entidades biomecánicas inorgánicas diseñadas para prosperar en la extensión caótica de la Ciudad. Se oponen activamente a cualquier restauración del control humano sobre la Red Esfera.',
          },
          {
            id: 'predators',
            code: 'BIO-02 // EVOLUCIÓN DE COMBATE',
            heading: 'CUERPOS DEPREDADORES',
            body: 'A diferencia de los drones rígidos del Salvaguarda, los Seres de Silicio muestran individualidad, estéticas retorcidas y astucia depredadora: modifican sus cuerpos con armamento robado, camuflaje óptico y filos de alta energía mientras cazan asentamientos humanos en busca de material genético.',
          },
          {
            id: 'agenda',
            code: 'BIO-03 // DIRECTIVA DEL CAOS',
            heading: 'AGENDA ANTI-RED',
            body: 'Dado que la expansión caótica de la Ciudad garantiza su supervivencia, las facciones de Seres de Silicio persiguen implacablemente a los portadores del Gen de Terminal de Red y a cualquiera capaz de reconectar a la humanidad con la Administración.',
          },
        ],
      },
    ],
  },
  about: {
    ariaLabel: 'Sector 04 — Acerca del proyecto',
    modulesAria: 'Módulos de archivo Acerca',
    eyebrowPrefix: '// 04 //',
    eyebrowLabel: 'ACERCA DEL PROYECTO',
    headlineTop: 'UN TRIBUTO A',
    headlineAccent: 'TSUTOMU NIHEI',
    archiveBadge: '[ ARCHIVO FAN NO OFICIAL // SIN FINES DE LUCRO ]',
    description:
      'Esta plataforma interactiva es un tributo fan no oficial y sin fines de lucro dedicado al influyente manga cyberpunk BLAME! (1997) creado por Tsutomu Nihei (弐瓶 勉). Impulsado por la admiración hacia sus colosales megaestructuras desoladas, este proyecto celebra la peregrinación interminable de Killy por el abismo sintético, así como obras afines como NOiSE, Biomega y Knights of Sidonia.',
    disclaimer:
      '// CREADO POR FANS PARA LA COMUNIDAD • NO AFILIADO A KODANSHA NI AL AUTOR',
    timelineChips: [
      'BLAME! (1997)',
      'NOiSE (2000)',
      'BIOMEGA (2004)',
      'APOSIMZ (2017)',
    ],
    ctaLabel: 'VOLVER AL LORE',
    closeLabel: 'CERRAR ARCHIVO',
    creatorTagPrefix: 'AUTOR',
    keyBibliographyLabel: '// BIBLIOGRAFÍA CLAVE',
    cards: [
      {
        id: 'meet-the-artist',
        tag: '[ 01 // EL ARTISTA ]',
        title: 'CONOCE AL ARTISTA',
        description:
          'Tsutomu Nihei: biografía, trayectoria y el arte arquitectónico de la megaestructura.',
        actionLabel: 'VER BIOGRAFÍA',
        icon: 'artist',
        modalIndex: '01',
        modalArchiveTag: 'ARCHIVO 01 // BIOGRAFÍA Y LEGADO ARQUITECTÓNICO',
        artistProfile: {
          photoSrc: '/media/picture/tsutomu-nihei.webp',
          name: 'TSUTOMU NIHEI',
          nativeName: '弐瓶 勉',
          role: 'MANGAKA Y CONSTRUCTOR DE MUNDOS ARQUITECTÓNICOS',
          specs: [
            { label: 'NACIMIENTO', value: '26 de febrero de 1971 — Kōriyama, Fukushima, Japón' },
            { label: 'FORMACIÓN', value: 'Arquitectura y Parsons School of Design (Nueva York)' },
            { label: 'DEBUT', value: 'One-shot BLAME! — Premio Afternoon Shiki (1995)' },
            { label: 'SELLO', value: 'Megaestructuras brutalistas y narrativa visual minimalista' },
          ],
          bioParagraphs: [
            'Nacido en Fukushima en 1971, Tsutomu Nihei se formó en arquitectura y trabajó en construcción antes de mudarse brevemente a Nueva York para estudiar en la Parsons School of Design. En lugar de diseñar edificios convencionales, regresó a Japón para volcar su fascinación por el hormigón monumental, las celosías de acero y las escalas vertiginosas en el manga.',
            'Tras trabajar como asistente de Tsutomu Takahashi en Jiraishin, Nihei ganó el premio Afternoon Four Seasons de Kodansha en 1995 y lanzó su obra cumbre BLAME! (1997–2003). Sus diálogos escuetos, tintas opresivas y megaestructuras imposibles consolidaron un culto internacional que influyó en el cine cyberpunk, el cómic y los videojuegos.',
            'A lo largo de tres décadas —desde sagas biomecánicas sombrías como NOiSE, ABARA y Biomega hasta la premiada ópera espacial Knights of Sidonia, APOSIMZ, Kaina of the Great Snow Sea y Tower Dungeon— Nihei ha reinventado la ciencia ficción y la fantasía oscura mediante una narrativa arquitectónica inconfundible.',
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
        tag: '[ 02 // SUS OBRAS ]',
        title: 'OBRAS PRINCIPALES',
        description:
          'Explora NOiSE, Biomega, ABARA, Knights of Sidonia, APOSIMZ y sus títulos recientes.',
        actionLabel: 'EXPLORAR OBRAS',
        icon: 'works',
        modalIndex: '02',
        modalArchiveTag: 'ARCHIVO 02 // BIBLIOGRAFÍA SELECTA DEL AUTOR',
        majorWorks: [
          {
            id: 'noise',
            code: 'OBR-01 // PRECUELA',
            year: '2000 – 2001',
            title: 'NOiSE',
            genre: 'CYBERPUNK NOIR',
            volumes: '1 TOMO (COMPLETO)',
            synopsis:
              'Ambientada siglos antes de BLAME!, la detective Musubi Susono investiga secuestros rituales ligados a un culto tecnológico clandestino, revelando el oscuro origen de los Seres de Silicio y el colapso del control humano sobre la Red Esfera.',
          },
          {
            id: 'biomega',
            code: 'OBR-02 // BIO-THRILLER',
            year: '2004 – 2009',
            title: 'BIOMEGA',
            genre: 'BIOPUNK / ACCIÓN',
            volumes: '6 TOMOS (COMPLETO)',
            synopsis:
              'Zoichi Kanoe, agente sintético de Industrias Pesadas Toha, recorre la isla artificial 9JO en su motocicleta pesada buscando humanos inmunes al virus mutagénico N5S antes de que facciones rivales rehagan la Tierra.',
          },
          {
            id: 'abara',
            code: 'OBR-03 // BIOMECÁNICA',
            year: '2005 – 2006',
            title: 'ABARA',
            genre: 'SCI-FI OSCURO / HORROR',
            volumes: '2 TOMOS (ED. DELUXE 1 TOMO)',
            synopsis:
              'En un mundo industrial desolado dominado por mausoleos colosales, un guerrero capaz de manifestar la armadura ósea de un Gauna Negro enfrenta a depredadores Gauna Blancos en combates cinéticos cargados de tinta.',
          },
          {
            id: 'knights-of-sidonia',
            code: 'OBR-04 // SPACE OPERA',
            year: '2009 – 2015',
            title: 'KNIGHTS OF SIDONIA',
            genre: 'MECHA / CIENCIA FICCIÓN',
            volumes: '15 TOMOS (COMPLETO)',
            synopsis:
              'Ganadora del 39.º Premio Manga de Kodansha. A bordo de la gigantesca nave generacional Sidonia, el piloto Nagate Tanikaze defiende a los últimos humanos frente a entidades cósmicas metamórficas llamadas Gauna.',
          },
          {
            id: 'aposimz',
            code: 'OBR-05 // CORTEZA HELADA',
            year: '2017 – 2021',
            title: 'APOSIMZ',
            genre: 'SCI-FI POSTAPOCALÍPTICO',
            volumes: '9 TOMOS (COMPLETO)',
            synopsis:
              'En un planeta artificial cubierto por una corteza helada de megaestructura blanca en ruinas, Etherow hereda un código único y a la enigmática autómata Titania para resistir al tiránico Imperio Rebedoano.',
          },
          {
            id: 'tower-dungeon',
            code: 'OBR-06 // ERA MODERNA',
            year: '2022 – PRESENTE',
            title: 'KAINA Y TOWER DUNGEON',
            genre: 'FANTASÍA ARQUITECTÓNICA',
            volumes: 'EN PUBLICACIÓN',
            synopsis:
              'Más allá del cyberpunk puro, Kaina of the Great Snow Sea (2022) y Tower Dungeon (2023) reimaginan las monumentales estructuras verticales de Nihei dentro de mundos míticos y laberintos de cien pisos.',
          },
        ],
      },
      {
        id: 'where-to-read',
        tag: '[ 03 // DÓNDE LEER ]',
        title: 'DÓNDE LEER EL MANGA',
        description:
          'Encuentra ediciones oficiales, plataformas autorizadas y publicaciones físicas.',
        actionLabel: 'DÓNDE LEER',
        icon: 'read',
        modalIndex: '03',
        modalArchiveTag: 'ARCHIVO 03 // EDICIONES OFICIALES Y ACCESO LEGAL',
        legalColumns: [
          {
            id: 'physical-editions',
            code: 'ED-01 // ARCHIVO IMPRESO',
            heading: 'EDICIONES FÍSICAS',
            summary:
              'La mejor forma de apreciar las dobles páginas arquitectónicas de Tsutomu Nihei es en papel mediante las ediciones Master y Coleccionista autorizadas.',
            highlights: [
              'Español (España / LatAm): BLAME! Master Edition publicada por Panini Manga (6 tomos de gran formato con arte remasterizado) en librerías especializadas.',
              'Inglés: BLAME! Master Edition (Vols. 1–6) publicada por Vertical / Kodansha USA en edición ómnibus de gran tamaño.',
              'Complemento imprescindible: NOiSE en edición oficial de tomo único y BLAME! Academy and So On.',
            ],
          },
          {
            id: 'digital-platforms',
            code: 'ED-02 // TIENDAS AUTORIZADAS',
            heading: 'PLATAFORMAS DIGITALES LEGALES',
            summary:
              'Lee o adquiere tomos digitales con licencia oficial en alta resolución, apoyando directamente a Kodansha y a Tsutomu Nihei.',
            links: [
              {
                label: 'KODANSHA USA — CATÁLOGO OFICIAL',
                region: 'FÍSICO Y DIGITAL (EN)',
                url: 'https://kodansha.us/series/blame/',
              },
              {
                label: 'K MANGA — APP OFICIAL',
                region: 'CAPÍTULOS Y VOLÚMENES (EN)',
                url: 'https://kmanga.kodansha.com/',
              },
              {
                label: 'BOOK☆WALKER GLOBAL',
                region: 'TIENDA DIGITAL OFICIAL (GLOBAL)',
                url: 'https://global.bookwalker.jp/',
              },
              {
                label: 'AMAZON / KINDLE — MASTER EDITION',
                region: 'TAPA BLANDA Y EBOOK (ES / EN)',
                url: 'https://www.amazon.com/s?k=BLAME+Master+Edition+Tsutomu+Nihei',
              },
            ],
          },
          {
            id: 'collector-guide',
            code: 'ED-03 // APOYA AL CREADOR',
            heading: 'COLECCIONA LEGALMENTE',
            summary:
              'Este portal no aloja escaneos ni capítulos piratas. Comprar ediciones oficiales financia reimpresiones, traducciones y los proyectos actuales de Tsutomu Nihei.',
            highlights: [
              'Verifica sellos oficiales: Panini Manga (español), Kodansha / Vertical (inglés), Glénat (francés) o Manga Cult (alemán).',
              'Orden de lectura recomendado: comienza por BLAME! Master Edition Vols. 1–6 y continúa con la precuela NOiSE.',
              'Bibliotecas y tiendas locales: muchas redes públicas y tiendas de cómics permiten encargar los 6 tomos por ISBN.',
            ],
          },
        ],
      },
    ],
  },
}
