# BLAME! — RED SPHERE // Interactive Portal

> **Estado del proyecto:** 🚧 **En desarrollo activo (WIP)** — Actualmente completada la **Fase 1 (Preloader + Escena Hero interactiva)**. Las siguientes escenas (`Locations`, `Lore`, `About`) y transiciones entre vistas se encuentran en progreso.

![BLAME! — RED SPHERE Preview](./screenshot.png)

---

## Acerca del proyecto

**RED SPHERE** es una experiencia web interactiva de estética cyberpunk brutalista inspirada en la obra ***BLAME!*** de **Tsutomu Nihei**.

El portal está concebido como una **interfaz inmersiva sin scroll (`100dvh`) basada en escenas/tarjetas**, combinando fondos animados en **WebM**, una escena holográfica 3D en **Three.js**, geometría HUD de precisión en **SVG/CSS** y coreografías de terminal/señal de transmisión con **GSAP**.

---

## Características implementadas (Fase 1 — Hero)

- **Pantalla de carga (`Preloader`):** Fondo negro con gradiente radial gris oscuro, emblema auténtico de **BLAME!** en SVG vectorial, barra de progreso roja luminosa y precarga de fuentes, imágenes `.webp` y video intro.
- **Fondo cinematográfico WebM de doble flujo:** Reproducción inicial del plano de acercamiento (`hero-background-frame.webm`), sincronización exacta del HUD al segundo `4s`, fundido continuo hacia un bucle dedicado (`hero-loop.webm`) y desmontaje del video intro para liberar VRAM.
- **Coreografía GSAP reutilizable:**
  - Efecto de **sintonización de canal de TV** en Header, tarjetas de ubicaciones, enlace `VIEW MAP`, widget 3D y menú lateral derecho.
  - **Parpadeo tipo señal perdida** en subtítulos (`// THE RED SPHERE`).
  - **Deletreo alfabético A → Z** letra por letra en titulares principales.
  - **Tipeado estilo teclado** con cursor rojo en descripciones y telemetría.
  - **Escáner láser rojo** continuo en el rail izquierdo y **coordenadas sintéticas** en vivo bajo `RED SPHERE CORE`.
- **Primitivas HUD y Tarjetas:**
  - Botones CTA achaflanados en SVG dinámico (`ResizeObserver`) con estado gris en reposo e iluminación roja carmesí + línea perimetral envolvente + mira activa en hover.
  - Panel `DESTINATIONS` desplegable de izquierda a derecha con 4 tarjetas inclinadas de curvaturas reales (`THE CITY`, `THE SEWERS`, `THE ACADEMY`, `THE NET TERMINAL`) y parpadeo de sintonización con borde rojo láser en hover.
- **Mapa 3D `RED SPHERE` (Three.js):** Esfera geodésica roja con shader **Fresnel GLSL**, anillos orbitales inclinados, nodos luminosos, barras de transmisión en vivo y punto `ONLINE` pulsante, cargada mediante *code-splitting* diferido y optimizada a 30 FPS.

---

## Stack tecnológico

- **React 19** + **TypeScript** + **Vite 8**
- **GSAP** + **`@gsap/react`** (coreografía, timeline y utilidades reutilizables)
- **Three.js** + **GLSL Shaders** (mapa holográfico 3D *Red Sphere*)
- **CSS Puro** (`@layer`, CSS Modules y design tokens 100% fluidos con `clamp()`)
- **SVG Geométrico** (emblema *BLAME!*, marcos HUD achaflanados y retículas)
- **WebM (VP9)** + **WebP** para video e ilustraciones optimizadas
- **Tipografías autoalojadas (`@fontsource`):** `Orbitron`, `Chakra Petch` y `JetBrains Mono`

---

## Estructura principal

```text
public/
└── media/webm/              # Videos WebM (intro, loop y poster)
src/
├── animations/              # Coreografías GSAP reutilizables (TV tune, A-Z, teclado)
├── assets/images/           # Imágenes WebP de las tarjetas de destinos
├── components/              # Preloader, Header, HudButton, DestinationsPanel, RedSphereWidget, SideNav, etc.
├── data/                    # Contenido textual y configuración de slots WebM/imágenes
├── scenes/                  # Escenas de viewport completo (HeroScene)
├── styles/                  # reset.css, tokens.css (clamp) y stage.css
└── three/                   # Escena WebGL encapsulada de la Red Esfera
```

---

## Ejecución local

```bash
# Instalar dependencias
npm install

# Iniciar servidor de desarrollo
npm run dev

# Verificar ESLint
npm run lint

# Generar build de producción
npm run build
```

---

## Próximas fases (En progreso)

- [ ] Escenas completas para `02 /LOCATIONS`, `03 LORE` y `04 ABOUT`
- [ ] Transiciones inmersivas entre tarjetas con GSAP (`Observer` + Timelines)
- [ ] Fondos WebM dedicados para cada sección
- [ ] Soporte multi-idioma funcional (`EN` / `JP` / `ES`)

---

*Proyecto personal / tributo interactivo inspirado en la obra **BLAME!** de Tsutomu Nihei.*
