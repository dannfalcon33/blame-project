# Auditoría Técnica y Propuesta de Arquitectura — RED SPHERE (BLAME!)

> **Documento base auditado:** `reglas/Plan_Proyecto.md`  
> **Referencia visual estricta:** `mockups/section-hero-mockup.png`  
> **Alcance actual:** Fase 1 — Maquetación fiel de `Header` + `Hero` (sin imagen de fondo principal), posicionamiento estático inicial con GSAP, módulo 3D *Red Sphere* con Three.js y sistema responsive con `clamp()`.

---

## 1. Resumen Ejecutivo

El plan definido en `Plan_Proyecto.md` es **técnicamente sólido, coherente con la estética brutalista/cyberpunk de Tsutomu Nihei (*BLAME!*) y 100% viable** sobre el stack base (`React + TypeScript + Vite + GSAP + Three.js + CSS`).

Sin embargo, el análisis detallado del mockup `section-hero-mockup.png` frente al estado actual del repositorio revela **4 puntos críticos** que deben resolverse desde la arquitectura para lograr fidelidad visual estricta sin comprometer el rendimiento ni futuras fases de animación:

1. **Geometría de tarjetas inclinadas con curvaturas reales:** Un `clip-path: polygon()` estándar genera esquinas afiladas y corta los bordes CSS (`border`). Respetar fielmente las curvas y bordes luminosos requiere una combinación controlada de geometría SVG (`<clipPath>` / `<svg>` overlay) o `skewX` con contradeformación.
2. **Convivencia entre CSS `clamp()` y GSAP estático:** Usar GSAP para posicionamiento inicial (`gsap.set()`) debe complementar —no sustituir— el layout responsive CSS; de lo contrario se rompería la fluidez entre viewports.
3. **Assets faltantes en el proyecto:** El repositorio solo contiene la plantilla inicial de Vite; aún no existen las 4 imágenes de las tarjetas de destinos (`THE CITY`, `THE SEWERS`, `THE ACADEMY`, `THE NET TERMINAL`) ni el archivo vectorial del emblema oficial de *BLAME!*.
4. **Compatibilidad con React 19.3 + Vite 8 + TypeScript 6:** Conviene usar **Three.js vanilla encapsulado** en un componente/controlador dedicado (en lugar de wrappers pesados con posibles conflictos de peer dependencies) junto con `@gsap/react`.

---

## 2. Auditoría del Estado Actual del Repositorio

| Aspecto | Estado actual en el repo | Observación / Acción requerida |
| :--- | :--- | :--- |
| **Framework** | `react@19.3.1`, `react-dom@19.3.1` | Última versión estable. Requiere limpieza estricta de efectos (`StrictMode`) para WebGL y GSAP. |
| **Build & TS** | `vite@8.4.0`, `typescript@~6.0.3` | Stack muy moderno y rápido. Ideal para CSS moderno y shaders GLSL importados. |
| **GSAP** | No instalado | Instalar `gsap` y `@gsap/react`. |
| **Three.js** | No instalado | Instalar `three` y `@types/three`. |
| **Tipografías** | Sin fuentes configuradas | Cargar/autoalojar las familias equivalentes al mockup (ver sección 3.8). |
| **Imágenes de Destinos** | Faltantes (solo hay `src/assets/hero.png` de Vite) | Se requieren 4 imágenes monocromáticas/megastructura para las tarjetas inferiores. |
| **Emblema BLAME!** | Faltante | Crear componente `<BlameLogo />` SVG fiel al logotipo original del manga. |

---

## 3. Auditoría Punto por Punto: Mockup vs. Reglas

### 3.1. Exclusión temporal del Background
- **Regla:** *"Por ahora no agregues el background, solo las demas imagenes."*
- **Análisis:** En el mockup, el fondo es una megaestructura oscura con Killy y la esfera gigante en el fondo derecho. Al omitirlo en esta fase, el lienzo base debe usar un fondo oscuro técnico neutro (ej. `#07080a` con un degradado radial muy sutil opcional o color sólido oscuro) para que los bordes translúcidos, líneas HUD de `1px`, tipografías blancas y brillos rojos mantengan el mismo contraste que en el diseño.
- **Preparación futura:** Dejar reservado un contenedor capa cero (`.hero-bg-layer`, `z-index: 0`) vacío y listo para inyectar la escena o imagen de fondo sin alterar el flujo del HUD.

### 3.2. Header y Eliminación del Menú Superior
- **Regla:** *"Con microtransciones la seleccion en rojo del menu lateral derecho, asi que el nav de arriba del header no va."*
- **Análisis del mockup:**
  - **Izquierda (se mantiene):** Corchete HUD izquierdo `[`, emblema auténtico **BLAME!**, separador vertical `|`, bloque `RED SPHERE` (rojo) + `INTERACTIVE PORTAL` (gris técnico).
  - **Centro (se elimina según regla):** Se retiran `EXPLORE`, `LOCATIONS`, `TECHNOLOGY`, `LORE`, `ABOUT`.
  - **Derecha (se mantiene):** Ícono circular de radar/mira rojo + telemetría `RED SPHERE CORE` y coordenadas `35.6895°N 139.6917°E`.
- **Observación visual:** Al quitar el bloque central del header, el espacio superior central quedará despejado, reforzando el protagonismo del título principal y del futuro fondo de la megaestructura.

### 3.3. Menú Lateral Derecho con Microtransiciones
- **Elementos observados en el mockup:**
  - `01 // EXPLORE` (activo: barra vertical roja luminosa a la izquierda, texto rojo, leve halo lateral y prefijo `//`).
  - `02 /LOCATIONS`
  - `03 LORE`
  - `04 ABOUT`
- **Microtransiciones propuestas (CSS + estado React / micro-feedback):**
  - Indicador vertical rojo que se desliza suavemente o cambia de opacidad/altura con `cubic-bezier(0.22, 1, 0.36, 1)`.
  - Transición de color, `text-shadow` rojo sutil, aparición del prefijo `//` y ligero desplazamiento horizontal (`translateX`) al seleccionar o pasar el cursor.
- **Nota de auditoría:** En el mockup, el nav superior tenía 5 ítems (incluía `TECHNOLOGY`), mientras que el menú lateral derecho tiene 4 (`01 EXPLORE`, `02 LOCATIONS`, `03 LORE`, `04 ABOUT`). Se respetarán los 4 ítems del menú lateral salvo que indiques agregar `TECHNOLOGY`.

### 3.4. Bloque Hero Principal y Comportamiento de Botones CTA
- **Jerarquía del bloque izquierdo:**
  - Eyebrow: `// THE RED SPHERE` (rojo, monoespaciado, tracking amplio).
  - Título `<h1>`:
    - Línea 1: `A VAST WORLD` (blanco plateado)
    - Línea 2: `OF MECHANICAL` (blanco plateado)
    - Línea 3: `RUINS` (rojo carmesí intenso con brillo sutil)
  - Párrafo descriptivo en tipografía monoespaciada limpia y alto contraste legible.
  - Rail vertical decorativo HUD en el borde izquierdo (línea fina, muescas de telemetría, segmento rojo luminoso y nodo circular rojo).
- **Regla de los botones CTA:**
  > *"Con los botones el efectos hover es el boton rojo CTA, este tiene un objeto como mira y una linea roja que lo rodea, es un efecto que lo rodean y el boton se ilumina en rojo, cuando no esta en hover es gris como el cta de la derecha."*
- **Auditoría técnica del botón CTA:**
  - **Estado base (reposo):** Ambos botones (`ENTER THE RED SPHERE` y `WATCH TRAILER`) inician con apariencia gris metálica/oscura, borde fino gris translúcido y esquinas achaflanadas (octágono HUD), idénticos al botón `WATCH TRAILER` del mockup.
  - **Estado hover (encendido rojo):**
    1. El fondo adquiere un resplandor interno rojo carmesí (`radial-gradient` + `box-shadow` / `drop-shadow`).
    2. Una **línea perimetral roja SVG** rodea la silueta achaflanada (con doble trazo o recorrido animado `stroke-dashoffset` para lograr el efecto envolvente que rodea el botón).
    3. El elemento de **mira/retícula** (`◎` con cruz central) se ilumina/rota sutilmente en rojo junto con la flecha `→` desplazándose unos píxeles a la derecha.
  - **Riesgo detectado:** Si se usa `clip-path` para las esquinas cortadas, `box-shadow` y `border` se recortan. **Solución:** Usar un contenedor relativo con `<svg>` de fondo/borde (`vector-effect="non-scaling-stroke"`) para el contorno achaflanado + `filter: drop-shadow(...)` en el wrapper padre. Así la línea perimetral y el glow rojo se ven nítidos en cualquier tamaño.

### 3.5. Módulo Inferior Izquierdo: `EXPLORE THE RED SPHERE` y Tarjetas con Curvaturas
- **Regla:** *"Debes respetar el diseno de interfaz y las curvaturas de las targetas."*
- **Auditoría geométrica del mockup (clave):**
  1. **Contenedor externo (`DESTINATIONS`):** Es un panel poligonal HUD asimétrico con chaflán diagonal en la esquina superior izquierda, escalón superior sobre las tarjetas, bordes metálicos finos y muescas técnicas.
  2. **Las 4 tarjetas (`THE CITY`, `THE SEWERS`, `THE ACADEMY`, `THE NET TERMINAL`):**
     - Son **paralelogramos inclinados** (~18° a 22° hacia la derecha).
     - Presentan **esquinas redondeadas/curvas** (especialmente visibles en el vértice superior izquierdo de la primera tarjeta y en los empalmes internos/inferiores), además de un borde fino sutil y un degradado inferior oscuro que integra el título y la mini mira roja `⊕` en la esquina inferior derecha.
- **Análisis de implementación CSS/SVG:**
  - *Enfoque descartado:* `clip-path: polygon(...)` puro — no permite curvas en los vértices y destruye el borde de `1px`.
  - *Enfoque recomendado:* **Contenedor inclinado (`transform: skewX(-18deg)`) con `border-radius` fluido (`clamp()`) + `overflow: hidden` + `border: 1px solid ...`**, aplicando **contradeformación (`transform: skewX(18deg) scale(1.18)`)** únicamente a la imagen interna y al bloque de texto/ícono.
    - **Ventaja:** Curvaturas 100% reales y suaves, bordes nativos sin dientes de sierra, hover limpio y excelente compatibilidad responsive con `clamp()`.
    - Para el marco exterior del panel `DESTINATIONS` (que tiene escalones asimétricos), usar un **marco SVG responsivo** combinado con `clip-path` en el fondo translúcido.

### 3.6. Módulo Inferior Derecho: Mapa de la Red Esfera en Three.js
- **Regla:** *"Utiliza three.js para recrear el circulo rojo de la inferior derecha que es el mapa de la red esfera."*
- **Anatomía visual exacta observada en el mockup:**
  - Contenedor HUD achaflanado dividido en dos columnas internas:
    - **Izquierda (Canvas WebGL Three.js):**
      - Esfera wireframe roja con meridianos y paralelos finos (`SphereGeometry` / líneas latitud-longitud custom).
      - Núcleo rojo translúcido con efecto **Fresnel** (más brillante en los bordes que en el centro, simulando holograma).
      - **Anillos orbitales inclinados** (2–3 órbitas elípticas finas en rojo brillante que rodean la esfera en distintos ángulos).
      - **Nodos de datos luminosos** (puntos brillantes blanco-rojo sobre la superficie y las órbitas, algunos unidos por arcos/conexiones finas).
      - Fondo del canvas completamente **transparente** (`alpha: true`) para integrarse al panel HUD.
    - **Derecha (Panel de Telemetría):**
      - Encabezado `RED SPHERE` / `STATUS`.
      - Indicador `● ONLINE` (punto rojo con brillo).
      - Gráfico de barras de señal/espectro vertical en la parte inferior derecha.
- **Auditoría de rendimiento WebGL:**
  - Canvas dimensionado con `ResizeObserver` y `devicePixelRatio` acotado (`Math.min(window.devicePixelRatio, 2)`).
  - Limpieza explícita de geometrías, materiales y renderer en el `cleanup` del `useEffect` (vital en React 19 StrictMode para evitar fugas de contextos WebGL).
  - Efecto glow logrado mediante **Shader GLSL Fresnel + Blending Aditivo (`THREE.AdditiveBlending`)** y halo radial ligero, evitando un pipeline de postprocesado pesado solo para un widget pequeño (aunque se puede escalar fácilmente si luego crece a escena completa).

### 3.7. Sistema de Tokens con `clamp()` y Estrategia Responsive
- **Regla:** *"Utiliza clamp() css para los tokens y los responsive."*
- **Propuesta de sistema de tokens (`src/styles/tokens.css`):**
  - Centralizar en `:root` todas las métricas escalables usando `clamp(min, fluid-vw, max)`:
    - Tipografía: `--fs-hero-display`, `--fs-hero-accent`, `--fs-body`, `--fs-eyebrow`, `--fs-hud-xs`, `--fs-card-title`.
    - Espaciado y layout: `--space-hud-x`, `--space-hud-y`, `--gap-cta`, `--gap-cards`, `--panel-pad`.
    - Geometría HUD: `--chamfer-sm`, `--chamfer-md`, `--chamfer-lg`, `--card-radius`, `--card-width`, `--card-height`, `--sphere-size`.
  - **Comportamiento por resolución:**
    - **Desktop widescreen (`>= 1200px`, foco principal 16:9):** Replicación exacta de la composición del mockup en un viewport `min-height: 100dvh` equilibrado.
    - **Laptop / Tablet (`768px – 1199px`):** Reducción fluida vía `clamp()`; ajuste del ancho del panel de destinos y la caja de Three.js para evitar colisiones.
    - **Móvil (`< 768px`):** Flujo vertical limpio: Header compacto → Hero + CTAs → menú lateral convertido en barra horizontal compacta o rail compacto → tarjetas de destinos con scroll horizontal suave (`scroll-snap`) o grid de 2 columnas → widget 3D Red Sphere centrado.

### 3.8. Posicionamiento Estático Inicial con GSAP
- **Regla:** *"Con GSAP ubica cada elemento para que quede como en la imagen, por ahora no vamos a agregar las transsiciones de tween para el movimiento, solo el posicionamiento estático inicial. Luego vamos a ubicar los demas."*
- **Auditoría de buenas prácticas (MUY IMPORTANTE):**
  - Usar `useGSAP()` (de `@gsap/react`) en el contenedor principal del Hero.
  - **Responsabilidad separada:**
    - **CSS (`clamp()` + Grid/Flex):** Define la estructura base responsive, anchos, alturas y alineación macro.
    - **GSAP (`gsap.set()`):** Registra y establece el estado estático inicial exacto de cada zona (`header`, `rail`, `heroTitle`, `heroCopy`, `ctaGroup`, `sideNav`, `destinationsPanel`, `destinationCards`, `sphereWidget`, `footer`) mediante atributos/refs dedicados (`x`, `y`, `opacity: 1`, `autoAlpha: 1`, `transformOrigin`, offsets finos de encuadre y `clearProps` controlado con `gsap.matchMedia()`).
  - **Beneficio para futuras fases:** Cuando pasemos a la fase de animaciones, solo habrá que reemplazar o encadenar `gsap.from()` / `gsap.timeline()` sobre los mismos selectores/refs y usar `gsap.matchMedia()` para adaptar animaciones por breakpoint, sin reescribir el HTML ni el CSS.

### 3.9. Tipografía y Emblema Auténtico de BLAME!
- **Regla:** *"La tipografia ya esta definida en este mockup, pero el emblema de BLAME! debe ser el autentico como en el la obra del manga."*
- **Mapeo tipográfico auditado del mockup:**
  - **Display Hero (`A VAST WORLD OF MECHANICAL RUINS`):** `Orbitron` (pesos `700`, `800`, `900`) — coincide estrechamente con la geometría ancha, ángulos rectos y terminaciones técnicas de `A`, `V`, `R`, `O`, `S` del mockup.
  - **Subtítulos / UI HUD (`RED SPHERE`, `EXPLORE THE RED SPHERE`, `01 // EXPLORE`):** `Chakra Petch` o `Rajdhani` (pesos `500`, `600`, `700`) — condensada, angulosa y de alta legibilidad en mayúsculas.
  - **Cuerpo / Telemetría / Etiquetas (`In a world of endless...`, coordenadas, nombres de tarjetas):** `JetBrains Mono` o `IBM Plex Mono` (pesos `400`, `500`) — estética de terminal industrial fiel al tono de la Red Esfera.
- **Emblema auténtico de *BLAME!*:**
  - El logotipo icónico del manga de Tsutomu Nihei utiliza letras condensadas muy altas, pesadas y verticales (`BLAME!`) con un característico desgaste/fractura horizontal tipo stencil/grunge industrial.
  - **Propuesta:** Construir un componente vectorial `<BlameEmblem />` en **SVG puro** diseñado fielmente a las proporciones y estética del manga (reutilizable en el Header y, si se incluye, en el Footer), escalable con `clamp()` sin pérdida de nitidez.

### 3.10. Barra Inferior (Footer Strip del Mockup)
- En la parte más baja de `section-hero-mockup.png` aparece una delgada barra horizontal:
  - Izquierda: `BLAME!` | `RED SPHERE PORTAL // A PROJECT INSPIRED BY TSUTOMU NIHEI`
  - Derecha: `LANGUAGE: EN JP ES` (`EN` activo en rojo) | íconos sociales (`X`, `YouTube`, `Discord`).
- **Observación:** Aunque `Plan_Proyecto.md` indica recrear *section header y hero*, esta franja cierra visualmente el marco 16:9 del mockup. Conviene confirmar si deseas incluirla ahora como parte del marco del Hero o dejarla para una fase posterior.

---

## 4. Sugerencias de Tecnologías Complementarias

Respetando estrictamente tu stack base (**React, GSAP, Three.js, CSS**), se proponen estas herramientas clasificadas por prioridad:

### A. Imprescindibles para la Fase 1 (Instalar ahora)

| Tecnología / Paquete | Propósito | Por qué se recomienda |
| :--- | :--- | :--- |
| **`gsap`** | Motor de posicionamiento inicial (`gsap.set`) y futuras animaciones | Requerido por el plan. Además, desde GSAP 3.13 todos los plugins antes pagos (`SplitText`, `DrawSVGPlugin`, `ScrambleTextPlugin`, `ScrollTrigger`) son **gratuitos**, lo que encaja perfecto con este proyecto. |
| **`@gsap/react`** | Hook oficial `useGSAP()` | Evita bugs con `React.StrictMode` en React 19 y gestiona limpieza automática (`gsap.context()`). |
| **`three` + `@types/three`** | Renderizado WebGL de la *Red Sphere* | Versión vanilla directa: más liviana, control total de shaders/rendimiento y cero conflictos con React 19.3 + Vite 8. |
| **`@fontsource/orbitron`**, **`@fontsource/chakra-petch`**, **`@fontsource/jetbrains-mono`** *(o Google Fonts)* | Tipografías técnicas del mockup | `@fontsource` autoaloja las fuentes localmente en Vite: carga más rápida, sin parpadeo externo (FOUT) y funciona offline. |
| **CSS Modules (`.module.css`) + `@layer`** | Arquitectura de estilos en CSS puro | Mantiene el CSS puro (sin añadir frameworks como Tailwind), evita colisiones de clases y organiza cascada (`reset`, `tokens`, `layout`, `components`). |

### B. Recomendadas para la Fase 2 (Microtransiciones, Animaciones y Pulido)

| Tecnología / Recurso | Propósito | Aporte al proyecto *BLAME!* |
| :--- | :--- | :--- |
| **GSAP `DrawSVGPlugin`** *(incluido en `gsap`)* | Trazado dinámico de bordes SVG | Ideal para animar el borde rojo perimetral de los botones CTA y las líneas HUD al entrar o hacer hover. |
| **GSAP `ScrambleTextPlugin`** *(incluido en `gsap`)* | Efecto de decodificación de terminal | Perfecto para las coordenadas (`35.6895°N 139.6917°E`), estado `ONLINE` y cambio del menú lateral (`01 // EXPLORE`). |
| **GLSL Shaders personalizados** *(nativo en Three.js)* | Brillo Fresnel, scanlines y pulso de nodos | Logra el aspecto holográfico rojo del mockup con mínimo consumo de GPU y fondo transparente limpio. |
| **`lenis`** *(cuando existan más secciones)* | Scroll suave sincronizado con `ScrollTrigger` | Sensación cinematográfica pesada y precisa al navegar entre *Explore*, *Locations*, *Lore* y *About*. |

### C. Opcionales (Fases Futuras / Escalabilidad)

| Tecnología | Cuándo usarla |
| :--- | :--- |
| **`@react-three/fiber` + `@react-three/drei`** | **No necesaria en Fase 1.** Solo considerar si más adelante toda la web evoluciona a un escenario 3D interactivo a pantalla completa con múltiples modelos y cámara controlada por scroll. |
| **Web Audio API (ligero, opt-in con botón Mute)** | Para micro-sonidos cibernéticos/mecánicos en hover de CTA y cambios del menú lateral (opcional, desactivado por defecto). |
| **Diccionario tipado i18n (`src/data/locales.ts`)** | Prepara el selector `EN / JP / ES` visible en el mockup sin añadir dependencias pesadas al inicio. |

---

## 5. Arquitectura Propuesta de Archivos (Fase 1)

```text
src/
├── assets/
│   └── destinations/          # Imágenes de las 4 tarjetas (city, sewers, academy, net-terminal)
├── components/
│   ├── BlameEmblem/           # SVG auténtico del logo del manga BLAME!
│   ├── Header/                # Logo + RED SPHERE + Telemetría derecha (sin nav central)
│   ├── Hero/                  # Orquestador del Hero + uso de useGSAP (gsap.set inicial)
│   ├── HudButton/             # Botón CTA achaflanado (reposo gris -> hover rojo + mira + borde envolvente)
│   ├── SideNav/               # Menú lateral derecho (01..04) con microtransiciones en rojo
│   ├── DestinationsPanel/     # Contenedor HUD inferior izquierdo + 4 tarjetas inclinadas con curvas
│   ├── RedSphereWidget/       # Panel inferior derecho: Canvas Three.js + STATUS ONLINE + espectro
│   └── FooterStrip/           # (Opcional según confirmación) Barra inferior con idioma y redes
├── data/
│   └── heroData.ts            # Textos, coordenadas, ítems de menú lateral y metadata de destinos
├── styles/
│   ├── reset.css              # Reset mínimo limpio
│   ├── tokens.css             # Colores, glows, tipografías y dimensiones 100% fluidas con clamp()
│   └── hud.css                # Utilidades HUD (líneas, riel izquierdo, acentos)
├── three/
│   └── createRedSphereScene.ts # Módulo aislado de Three.js (esfera wireframe, Fresnel, órbitas, nodos)
├── App.tsx
└── main.tsx
```

---

## 6. Plan de Implementación Paso a Paso (Propuesto)

1. **Paso 1 — Dependencias y Sistema Base:** Instalar `gsap`, `@gsap/react`, `three`, `@types/three` y fuentes; crear `tokens.css` (con `clamp()`) y reset global.
2. **Paso 2 — Identidad y Primitivas HUD:** Construir `<BlameEmblem />` (SVG fiel al manga), el riel HUD izquierdo y el componente `<HudButton />` con su estado gris en reposo y su efecto hover rojo con mira y línea envolvente.
3. **Paso 3 — Estructura Header + Hero Core + SideNav:** Implementar `<Header />` (sin nav superior), titular/copy principal y `<SideNav />` derecho con microtransiciones activas.
4. **Paso 4 — Módulo `DestinationsPanel`:** Construir el marco HUD asimétrico y las 4 tarjetas paralelogramo con curvaturas reales, bordes finos, etiquetas y mini retículas rojas.
5. **Paso 5 — Módulo `RedSphereWidget` (Three.js):** Desarrollar `createRedSphereScene.ts` (esfera wireframe roja, glow Fresnel, anillos orbitales y nodos) junto al panel `STATUS: ONLINE` y gráfico de barras.
6. **Paso 6 — Integración GSAP Estático y Verificación Visual:** Configurar `useGSAP()` + `gsap.set()` para el posicionamiento estático inicial y validar fidelidad frente a `mockups/section-hero-mockup.png` en desktop y responsive.

---

## 7. Decisiones a Confirmar Antes de Comenzar el Desarrollo

Antes de escribir el código de la Fase 1, conviene confirmar estos 5 puntos:

1. **Imágenes de las 4 tarjetas (`THE CITY`, `THE SEWERS`, `THE ACADEMY`, `THE NET TERMINAL`):** Actualmente no están en el proyecto. ¿Nos las vas a subir a `src/assets/` o prefieres que generemos/recortemos imágenes provisionales inspiradas en el mockup para avanzar?
2. **Barra inferior (Footer Strip):** En el mockup aparece abajo (`BLAME! | RED SPHERE PORTAL // A PROJECT INSPIRED BY TSUTOMU NIHEI` + `EN JP ES` + iconos sociales). ¿La incluimos en esta Fase 1 junto al Hero o la dejamos fuera por ahora?
3. **Esfera Three.js (movimiento vs. estático):** La regla de GSAP indica posicionamiento estático sin tweens por ahora. Para la esfera 3D de Three.js, ¿la dejamos completamente estática en esta fase o con una rotación ambiental muy lenta (propia de WebGL)?
4. **Ícono del botón `WATCH TRAILER` en hover:** En reposo ambos botones serán grises. Al hacer hover sobre `WATCH TRAILER`, ¿mantiene su ícono `▶` iluminado en rojo con el borde perimetral envolvente, o también incorpora la mira `◎` como `ENTER THE RED SPHERE`?
5. **Ítems del menú lateral derecho:** ¿Conservamos exactamente los 4 del mockup (`01 // EXPLORE`, `02 /LOCATIONS`, `03 LORE`, `04 ABOUT`) o deseas añadir `TECHNOLOGY` (que aparecía en el nav superior eliminado)?
