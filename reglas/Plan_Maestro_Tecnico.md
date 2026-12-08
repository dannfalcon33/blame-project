# Plan Maestro Técnico — RED SPHERE (BLAME!)

> **Estado:** Propuesta para revisión y aprobación  
> **Documentos relacionados:** `reglas/Plan_Proyecto.md` | `reglas/Auditoria_y_Propuesta.md`  
> **Referencia visual estricta:** `mockups/section-hero-mockup.png`  
> **Modelo de experiencia:** Web inmersiva **sin scroll**, basada en **escenas/tarjetas a pantalla completa (`100dvh`)**, con fondos animados en **WebM** (provistos por el autor en fases posteriores), **Three.js** para la Red Esfera y **GSAP** para posicionamiento inicial (Fase 1) y transiciones de inmersión (Fase 2+).

---

## 1. Arquitectura de Escenario Inmersivo ("Card-Stage Sin Scroll")

Al tratarse de una experiencia tipo tarjeta sin scroll tradicional, toda la aplicación vivirá dentro de un escenario fijo de viewport (`width: 100vw; height: 100dvh; overflow: hidden` en desktop), compuesto por **4 capas estrictamente separadas** para que los futuros videos **WebM**, el **WebGL de Three.js** y las **transiciones GSAP** convivan a 60 FPS constantes:

| Capa | `z-index` | Componente / Rol | Estado en Fase 1 | Estado en Fase 2+ |
| :--- | :---: | :--- | :--- | :--- |
| **Capa 0 — Fondo WebM** | `0` | `<SceneBackdrop />` | Lienzo oscuro técnico (`#07080a`) sin video | `<video>` WebM en loop por escena (Hero, Locations, Lore, About) |
| **Capa 1 — Atmósfera** | `1` | `.stage-vignette` | Sutil degradado técnico neutro | Viñeta / gradiente de contraste para legibilidad sobre el WebM |
| **Capa 2 — HUD Activo** | `10` | `<StageLayout />` + Escena activa (`HeroScene`, etc.) | Header + Rail HUD + Hero + SideNav + Destinations + RedSphereWidget | Cambio dinámico de tarjetas/escenas con GSAP Timelines |
| **Capa 3 — Transición** | `20` | `<TransitionOverlay />` | Reservada (sin renders activos) | Efectos de inmersión a la Red Esfera (zoom, scanline, flash/portal HUD) |

---

## 2. Stack Tecnológico Definitivo

Ajustado específicamente a **escenas sin scroll + fondos WebM + React 19.3 + Vite 8 + TypeScript 6**:

### 2.1. Fase 1 — Núcleo a instalar ahora

| Tecnología | Paquete | Rol exacto en el proyecto |
| :--- | :--- | :--- |
| **React + TypeScript** | *(ya instalado)* | Arquitectura modular de escenas y componentes HUD tipados. |
| **GSAP Core** | `gsap` | Posicionamiento estático inicial (`gsap.set`) y base del motor de transiciones. |
| **GSAP React Hook** | `@gsap/react` | Hook `useGSAP()` seguro para `React.StrictMode` en React 19 (limpieza automática de contextos). |
| **Three.js Vanilla** | `three`, `@types/three` | Renderizado WebGL del mapa holográfico **Red Sphere** (wireframe, Fresnel shader, órbitas, nodos). Más ligero y 100% estable con React 19.3 + Vite 8 que wrappers externos. |
| **Tipografías locales** | `@fontsource/orbitron`, `@fontsource/chakra-petch`, `@fontsource/jetbrains-mono` | Fidelidad tipográfica exacta al mockup, empaquetadas con Vite sin parpadeo externo (FOUT). |
| **CSS Puro + CSS Modules** | *(nativo en Vite)* | Tokens 100% fluidos con `clamp()`, cascada limpia con `@layer (reset, tokens, stage, components)` y estilos encapsulados `.module.css`. |
| **SVG Geométrico Nativo** | *(componentes TSX)* | Emblema auténtico del manga *BLAME!*, marcos achaflanados de precisión exacta (CTA y panel Destinations), retículas/miras e íconos HUD. |

### 2.2. Fase 2+ — Transiciones Inmersivas (ya incluidos en `gsap`, sin dependencias extra)

> **Ajuste importante respecto a la auditoría anterior:** Al confirmarse que **no habrá scroll**, **se descartan `Lenis` y `ScrollTrigger`**. En su lugar se usarán herramientas nativas de GSAP pensadas para escenarios sin scroll:

| Plugin / Tecnología | Origen | Uso en Fase 2+ |
| :--- | :--- | :--- |
| **GSAP `Observer`** | Incluido en `gsap` | Detecta rueda del ratón, gestos táctiles (swipe) y teclas para disparar transiciones entre tarjetas/escenas (`01 → 02 → 03 → 04`) **sin barra de scroll**. |
| **GSAP `DrawSVGPlugin`** | Incluido en `gsap` | Dibuja dinámicamente la línea roja perimetral de los botones CTA, el riel izquierdo y los marcos HUD al entrar o al cambiar de escena. |
| **GSAP `ScrambleTextPlugin`** | Incluido en `gsap` | Efecto de decodificación cibernética en coordenadas (`35.6895°N 139.6917°E`), estado `ONLINE` y cambio de títulos del menú lateral. |
| **GSAP `Flip`** | Incluido en `gsap` | Permite que una tarjeta de `Destinations` o un módulo HUD se expanda suavemente para "adentrarnos" en una nueva vista. |
| **GLSL Shaders (Three.js)** | Nativo en `three` | Brillo Fresnel holográfico, pulso de nodos y sincronización visual con el paso entre escenas. |

### 2.3. Optimización conjunta WebM + Three.js + GSAP
Para garantizar 60 FPS cuando se integren los fondos `.webm`:
- Cada video WebM vivirá en su propia capa compuesta de GPU (`transform: translateZ(0)`) y **se pausará automáticamente** cuando su escena no esté activa.
- Se evitará abusar de `backdrop-filter: blur(...)` sobre superficies gigantes encima de video 60 FPS; se usará cristal oscuro semiopaco con gradientes finos (y blur acotado solo en paneles pequeños si se requiere).
- El canvas de Three.js limitará `devicePixelRatio` a `Math.min(window.devicePixelRatio, 2)` y usará `ResizeObserver` en lugar de eventos globales de ventana.

---

## 3. Especificación de Fidelidad Estricta al Mockup

### 3.1. Header Superior (`<Header />`)
- **Bloque Izquierdo:**
  - Corchete vertical HUD `[`
  - **Emblema auténtico de *BLAME!*** (`<BlameEmblem />`): SVG vectorial fiel a las proporciones condensadas, pesadas y con fracturas/erosión horizontal típicas del logotipo del manga de Tsutomu Nihei.
  - Divisor vertical fino `|`
  - Título apilado: `RED SPHERE` (rojo `#ff1e2d`) + `INTERACTIVE PORTAL` (gris técnico).
- **Centro:** **Eliminado** (regla confirmada: la navegación pasa íntegramente al menú lateral derecho).
- **Bloque Derecho:**
  - Retícula/radar circular roja luminosa (SVG multicapa listo para futuras micro-rotaciones).
  - Telemetría: `RED SPHERE CORE` + `35.6895°N 139.6917°E`.

### 3.2. Rail HUD Izquierdo (`<HudLeftRail />`)
- Línea vertical ultra fina en el margen izquierdo conectando la zona del Header con el panel inferior `Destinations`.
- Incluye marcas milimétricas de telemetría, segmento vertical rojo iluminado con glow, bloque de micro-barras rojas y punto nodal rojo inferior.

### 3.3. Bloque Principal del Hero (`<HeroCore />`)
- Eyebrow: `// THE RED SPHERE` (rojo, `JetBrains Mono`, tracking amplio).
- Display `<h1>` (`Orbitron` ExtraBold/Black):
  - `A VAST WORLD` (blanco plateado `#eceeef`)
  - `OF MECHANICAL` (blanco plateado `#eceeef`)
  - `RUINS` (rojo intenso `#eb1c26` con sutil resplandor)
- Párrafo descriptivo (`JetBrains Mono`, interlineado holgado):
  > *"In a world of endless structures, the Red Sphere connects all. Explore its depths, uncover its secrets, and witness the last remnants of humanity."*

### 3.4. Botones CTA — Fidelidad Idéntica + Solución Técnica (`<HudButton />`)
Para replicar de forma **exacta** el diseño del mockup (sin chaflanes deformados ni sombras recortadas):

- **Excepción técnica controlada (Geometría SVG Dinámica):**
  En lugar de `clip-path` con bordes CSS rotos o `SVG` estirado (`preserveAspectRatio="none"`, que distorsiona los ángulos de 45°), `<HudButton />` medirá su caja con `ResizeObserver` y trazará dos `<path>` SVG con **chaflanes exactos a 45°** y vértices ligeramente suavizados:
  1. **Trazado interior (cuerpo del botón):** Forma octogonal achaflanada con relleno oscuro translúcido y borde fino.
  2. **Trazado perimetral exterior (efecto envolvente rojo):** Contorno paralelo ligeramente separado que rodea el botón (con remates y glow carmesí) idéntico al borde que envuelve a `ENTER THE RED SPHERE` en el mockup.
- **Estado en reposo (ambos botones):**
  - Apariencia gris metálica oscura idéntica al botón derecho `WATCH TRAILER` del mockup: borde fino gris translúcido, texto blanco/plateado, sin iluminación roja externa.
- **Estado en hover (ambos botones se iluminan en rojo como `ENTER THE RED SPHERE`):**
  - El botón adquiere iluminación roja interna (gradiente radial carmesí) + resplandor externo (`drop-shadow`).
  - Se enciende/traza la **línea roja perimetral envolvente** alrededor del cuerpo achaflanado.
  - En `ENTER THE RED SPHERE`: el ícono izquierdo de **mira/retícula (`◎`)** se ilumina en rojo con glow y la flecha derecha `→` se desplaza sutilmente.
  - En `WATCH TRAILER`: mantiene su ícono `▶` iluminado en rojo (con opción de activar micro-mira envolvente alrededor del `▶` para total cohesión visual) y adopta exactamente el mismo borde rojo envolvente e iluminación del botón principal.

### 3.5. Menú Lateral Derecho (`<SideNav />`)
- Posicionado en el borde derecho, centrado verticalmente en la zona del Hero.
- 4 ítems fieles al mockup:
  - `01` / `// EXPLORE` (activo por defecto en Fase 1)
  - `02` / `/LOCATIONS`
  - `03` / `LORE`
  - `04` / `ABOUT`
- **Microtransiciones (CSS de precisión):**
  - Barra vertical roja con brillo que indica el ítem activo y se desplaza/activa suavemente al cambiar de selección.
  - Transición fluida de color, halo lateral rojo sutil, aparición del prefijo `//` y micro-desplazamiento horizontal en hover/selección.
  - Preparado arquitectónicamente como el controlador de cambio de escenas (`activeSceneId`) para la Fase 2.

### 3.6. Módulo Inferior Izquierdo: `DESTINATIONS` y Tarjetas con Curvaturas (`<DestinationsPanel />`)
- **Marco Exterior del Panel (Excepción SVG + `clip-path` sincronizado):**
  - Replica exactamente la silueta asimétrica del mockup: corte diagonal amplio en la esquina superior izquierda, escalón superior elevado que abraza las 4 tarjetas, chaflán derecho y trazo metálico de `1px` con muescas HUD.
  - Columna izquierda: `DESTINATIONS` (rojo), `EXPLORE THE RED SPHERE` (blanco condensado), descripción corta en mono gris y enlace `VIEW MAP →` (rojo).
- **Las 4 Tarjetas Inclinadas (`THE CITY`, `THE SEWERS`, `THE ACADEMY`, `THE NET TERMINAL`):**
  - **Geometría exacta de inclinación + curvaturas reales:**
    - Cada tarjeta usa un contenedor paralelogramo (`transform: skewX(-20deg)`) con **`border-radius` real fluido (`clamp()`)**, `overflow: hidden` y borde fino metálico (`1px solid`) que sigue suavemente las curvas sin dientes de sierra.
    - La primera tarjeta (`THE CITY`) acentúa el radio curvo en su esquina superior izquierda siguiendo el ángulo interior del marco, y la última (`THE NET TERMINAL`) acompaña el remate derecho del contenedor, exactamente como en el mockup.
    - El contenido interno (imagen monocromática + degradado inferior + texto inferior izquierdo + mini mira roja `⊕` inferior derecha) aplica contradeformación (`transform: skewX(20deg)`) para mantenerse totalmente recto y nítido.
  - **Imágenes de las 4 tarjetas:** Se configurará un registro limpio en `src/data/heroData.ts` apuntando a `src/assets/destinations/` (si aún no subes las 4 fotos finales, se dejará un placeholder técnico monocromático oscuro elegante y listo para sustituir 1:1 en segundos, o podemos generar/preparar las 4 imágenes si así lo prefieres).

### 3.7. Módulo Inferior Derecho: Mapa 3D `RED SPHERE` (`<RedSphereWidget />`)
- Contenedor HUD achaflanado simétrico al panel inferior izquierdo, con bordes finos metálicos y muescas de esquina.
- **Lado izquierdo — Canvas WebGL (`src/three/createRedSphereScene.ts`):**
  - Esfera wireframe roja con líneas de latitud/longitud nítidas.
  - Esfera interior con **GLSL Fresnel Shader** (núcleo oscuro/carmesí profundo y borde perimetral rojo brillante).
  - 2–3 anillos orbitales elípticos inclinados rodeando la esfera.
  - Nodos luminosos (`THREE.Points` con textura radial procedural) distribuidos sobre la esfera y sus órbitas.
  - Fondo transparente (`alpha: true`) para fundirse con el panel HUD.
  - Modo configurable (`static` o rotación ambiental ultra sutil — controlable mediante una prop `animateIdle`).
- **Lado derecho — Telemetría:**
  - `RED SPHERE` (blanco) + `STATUS` (gris).
  - `● ONLINE` (indicador rojo luminoso + texto técnico).
  - Gráfico vertical de barras de señal/espectro (12–14 barras de alturas escalonadas fieles al mockup).

### 3.8. Franja Inferior (`<FooterStrip />` — Modular)
- Se diseñará como un componente desacoplado en la base del `100dvh`:
  - Izquierda: `<BlameEmblem />` compacto | `RED SPHERE PORTAL // A PROJECT INSPIRED BY TSUTOMU NIHEI`.
  - Derecha: `LANGUAGE: EN JP ES` (`EN` activo en rojo con subrayado) | íconos SVG (`X`, `YouTube`, `Discord`).
- Su visibilidad o presencia podrá activarse/desactivarse fácilmente según definas si entra desde el inicio en la tarjeta Hero.

---

## 4. Sistema de Tokens `clamp()` y Responsive Sin Scroll

Al ser una interfaz **sin scroll (`100dvh`)**, el escalado con `clamp()` debe responder tanto al **ancho (`vw`)** como a la **altura disponible (`vh` / `vmin`)** para que en laptops (`1366×768`), monitores estándar (`1440×900`) y Full HD/4K (`1920×1080+`) todo encaje sin recortes ni desbordes:

```css
/* Ejemplo de arquitectura en src/styles/tokens.css */
:root {
  /* Paleta */
  --color-bg-stage: #07080a;
  --color-surface-hud: rgba(11, 13, 16, 0.78);
  --color-border-hud: rgba(255, 255, 255, 0.16);
  --color-border-hud-strong: rgba(255, 255, 255, 0.32);
  --color-red-core: #eb1c26;
  --color-red-bright: #ff2a38;
  --color-red-glow: rgba(235, 28, 38, 0.55);
  --color-text-primary: #eceeef;
  --color-text-muted: #9a9fa8;

  /* Tipografía fluida con clamp() */
  --fs-hero-display: clamp(1.9rem, 3.6vw + 0.5vh, 4.15rem);
  --fs-hero-ruins: clamp(2.15rem, 4.1vw + 0.5vh, 4.65rem);
  --fs-body: clamp(0.76rem, 0.75vw + 0.2vh, 0.98rem);
  --fs-eyebrow: clamp(0.66rem, 0.65vw, 0.82rem);
  --fs-cta: clamp(0.68rem, 0.72vw, 0.86rem);
  --fs-hud-xs: clamp(0.6rem, 0.58vw, 0.74rem);

  /* Layout y geometría HUD */
  --stage-pad-x: clamp(1.25rem, 3.2vw, 3.5rem);
  --stage-pad-y: clamp(0.85rem, 1.8vh, 1.75rem);
  --chamfer-btn: clamp(8px, 0.75vw, 13px);
  --card-radius: clamp(10px, 1vw, 18px);
  --card-height: clamp(120px, 19vh, 215px);
  --sphere-canvas: clamp(115px, 17.5vh, 195px);
}
```

- **Desktop / Laptop (`>= 1024px`):** Escenario bloqueado a `100dvh` sin scroll, replicando la composición 16:9 exacta del mockup.
- **Tablet / Móvil (`< 1024px`):** Adaptación inteligente de las tarjetas y del widget 3D mediante breakpoints CSS fluidos (permitiendo scroll vertical de seguridad únicamente en móviles muy pequeños si el contenido supera la altura física de la pantalla).

---

## 5. Contrato GSAP (Fase 1 Estática → Fase 2 Inmersión)

En Fase 1 **no se ejecutarán tweens de movimiento**. Toda la colocación inicial con GSAP seguirá un patrón limpio en `<HeroScene />`:

- Cada bloque estructural tendrá un marcador dedicado (`data-hud="header"`, `data-hud="rail"`, `data-hud="hero-copy"`, `data-hud="cta-group"`, `data-hud="side-nav"`, `data-hud="destinations"`, `data-hud="sphere-widget"`, `data-hud="footer"`).
- Dentro de `useGSAP()` (con `{ scope: stageRef }`), ejecutaremos `gsap.set(...)` para fijar el estado estático inicial exacto (`x: 0, y: 0, autoAlpha: 1, scale: 1`, `transformOrigin` y offsets finos de encuadre donde corresponda).
- **Preparado para Fase 2:** Al tener ya todos los nodos registrados y gobernados por `useGSAP()`, las transiciones de entrada/salida hacia otras tarjetas (`02 /LOCATIONS`, `03 LORE`, `04 ABOUT`) solo requerirán construir funciones `enterScene(tl)` y `exitScene(tl)` sobre los mismos `data-hud`.

---

## 6. Especificación del Slot para Futuros Fondos WebM

Se dejará creado el componente `<SceneBackdrop />` (inactivo/negro técnico en Fase 1) listo para recibir tus archivos `.webm`:

- **Interfaz preparada:**
  ```ts
  interface SceneBackdropConfig {
    id: string;
    webmSrc?: string;       // Ej: "/media/hero-red-sphere.webm"
    posterSrc?: string;     // Frame inicial opcional para carga instantánea
    opacity?: number;
    playbackRate?: number;
  }
  ```
- **Recomendaciones para cuando exportes tus `.webm`:**
  - **Codec:** VP9 (`libvpx-vp9`) o AV1, **sin pista de audio** (`-an`) para asegurar `autoPlay` sin bloqueos del navegador.
  - **Resolución y peso sugerido:** `1920×1080` a `24–30 fps`, loop limpio de `6–12 s`, idealmente entre `2 MB y 6 MB` por escena.
  - **Ubicación prevista:** `public/media/` (servido directo por Vite sin inflar el bundle JS).

---

## 7. Estructura de Carpetas del Proyecto

```text
public/
└── media/                       # Carpeta reservada para tus futuros fondos .webm
src/
├── assets/
│   └── destinations/            # Imágenes de las 4 tarjetas (city, sewers, academy, net-terminal)
├── components/
│   ├── BlameEmblem/             # SVG auténtico del logo del manga BLAME!
│   ├── SceneBackdrop/           # Slot preparado para video WebM (oscuro neutro en Fase 1)
│   ├── Header/                  # Logo + RED SPHERE + Telemetría (sin nav superior)
│   ├── HudLeftRail/             # Rail vertical técnico izquierdo con acento rojo
│   ├── HudButton/               # CTA achaflanado SVG (reposo gris -> hover rojo + mira + borde envolvente)
│   ├── SideNav/                 # Menú lateral derecho (01..04) con microtransiciones en rojo
│   ├── DestinationsPanel/       # Marco HUD asimétrico + 4 tarjetas inclinadas con curvaturas
│   ├── RedSphereWidget/         # Panel inferior derecho: Canvas Three.js + STATUS ONLINE + barras
│   └── FooterStrip/             # Franja inferior modular (BLAME! + idioma + redes)
├── scenes/
│   └── HeroScene/               # Escena 01 completa + orquestación estática con useGSAP (gsap.set)
├── data/
│   └── heroData.ts              # Textos, coordenadas, ítems de menú y metadata de tarjetas
├── styles/
│   ├── reset.css                # Reset base y bloqueo de viewport 100dvh
│   ├── tokens.css               # Design tokens fluidos con clamp()
│   └── stage.css                # Capas de escenario y utilidades HUD globales
├── three/
│   └── createRedSphereScene.ts  # Escena WebGL encapsulada (esfera, Fresnel GLSL, órbitas, nodos)
├── App.tsx
└── main.tsx
```

---

## 8. Plan de Ejecución por Hitos (Para tu Aprobación)

Una vez apruebes este plan, avanzaremos paso a paso en orden:

- [x] **Hito 1 — Base e Instalación:** Instalar `gsap`, `@gsap/react`, `three`, `@types/three` y `@fontsource/*`; configurar `@layer`, `reset.css`, `tokens.css` (con `clamp()`) y el contenedor de escenario sin scroll (`100dvh`) + `<SceneBackdrop />` vacío.
- [x] **Hito 2 — Identidad y Primitivas HUD:** Crear `<BlameEmblem />` (SVG fiel al manga), `<HudLeftRail />` y `<HudButton />` con geometría SVG exacta (estado gris en reposo → hover rojo iluminado con mira y línea perimetral envolvente).
- [x] **Hito 3 — Header, Hero Core y SideNav:** Maquetar `<Header />` (sin menú central), bloque de título/copy y `<SideNav />` derecho con microtransiciones en rojo.
- [x] **Hito 4 — Módulo `DestinationsPanel`:** Construir el contenedor poligonal HUD asimétrico y las 4 tarjetas inclinadas con curvaturas reales, bordes finos, etiquetas y retículas rojas.
- [x] **Hito 5 — Mapa 3D `RedSphereWidget` (Three.js):** Implementar `createRedSphereScene.ts` (wireframe, Fresnel shader, anillos orbitales, nodos brillantes) junto al panel `RED SPHERE STATUS / ONLINE` y barras de señal.
- [x] **Hito 6 — Posicionamiento GSAP Estático y Revisión Visual:** Conectar `useGSAP` (`gsap.set`) en `<HeroScene />`, verificar el encuadre contra `mockups/section-hero-mockup.png` en navegador y confirmar fidelidad antes de pasar a la Fase 2 (WebM + transiciones inmersivas).

---

### Confirmación final para iniciar el Hito 1
Si apruebas este plan, confírmame únicamente estos 3 detalles rápidos al dar luz verde:
1. **Imágenes de las 4 tarjetas:** ¿Dejamos placeholders técnicos oscuros listos para tus imágenes, o prefieres que generemos 4 imágenes estilo *BLAME!* monocromáticas acordes al mockup?
2. **Franja inferior (`FooterStrip`):** ¿La incluimos desde el Hito 3 para completar todo el marco del mockup, o la dejamos fuera por ahora?
3. **Esfera Three.js:** ¿Completamente estática en Fase 1, o con rotación ambiental muy sutil?
