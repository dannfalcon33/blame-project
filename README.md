# BLAME! — RED SPHERE // Interactive Portal

<p align="center">
  <a href="#español">🇪🇸 Español</a> ·
  <a href="#english">🇬🇧 English</a> ·
  <a href="#português-brasil">🇧🇷 Português (Brasil)</a>
</p>

![BLAME! — RED SPHERE Preview](./screenshot.png)

---

## Español

### Acerca del proyecto

**BLAME! — RED SPHERE** es una experiencia web interactiva de estética **cyberpunk brutalista** inspirada en la obra ***BLAME!*** de **Tsutomu Nihei (弐瓶 勉)**.

El portal funciona como una **interfaz inmersiva sin scroll (`100dvh`) basada en 4 escenas cinematográficas**, combinando fondos animados en **WebM (VP9)** de triple ciclo (`intro → loop → exit`), gráficos 3D en **Three.js**, geometría HUD vectorial en **SVG/CSS puro**, coreografías de terminal con **GSAP** y traducción en tiempo real en **3 idiomas (`EN` / `JP` / `ES`)**.

---

### Funcionamiento y arquitectura de escenas

#### 1. Pantalla de carga (`Preloader`) y cascarón HUD persistente
- **Preloader inicial (~2s):** Fondo negro con gradiente radial gris oscuro, emblema auténtico de **BLAME!** en SVG, barra de progreso roja animada con GSAP y precarga simultánea de fuentes locales, imágenes `.webp` y el primer clip WebM.
- **Cascarón HUD fijo en toda la navegación:** El **Header** (emblema BLAME!, subtítulo y telemetría `RED SPHERE CORE` con coordenadas sintéticas actualizadas por ref sin re-renders), el **Rail izquierdo** (escáner láser rojo continuo), el **Menú lateral derecho (`01` a `04`)** y el **Footer** (créditos, selector de idioma y enlaces sociales) nunca se desmontan al cambiar de sección.

#### 2. Ciclo de fondos WebM y transiciones (`SceneBackdrop`)
Cada una de las 4 secciones ejecuta un ciclo completo de 3 clips WebM sin cortes ni saltos:
1. **`intro` (`*-frame.webm`):** Arranca sobre un `poster` WebP instantáneo para evitar parpadeos negros. Al segundo `4s` (en `01 EXPLORE`) o `3s` (en `02`, `03` y `04`) dispara la coreografía de entrada del contenido HUD. A los `2s` precarga el bucle en segundo plano.
2. **`loop` (`*-loop.webm`):** Releva al clip intro de forma continua y desmonta el video intro para liberar memoria de video (VRAM).
3. **`exit` (`*-end.webm`):** Al elegir otra sección desde el menú lateral o los botones CTA, se reproduce el video de salida; al segundo `1.5s`, el contenido derecho se recoge hacia la derecha y el izquierdo hacia la izquierda antes de montar la nueva escena. La transición específica `02 LOCATIONS → 03 LORE` utiliza el clip dedicado `background-explore-frame-end-to-targets.webm`.

#### 3. Las 4 secciones interactivas y sus modales holográficos
- **`01 // EXPLORE` (Escena Principal / Hero):**
  - Coreografía secuencial: subtítulo H2 (parpadeo señal perdida de TV) → titular H1 (deletreo carácter por carácter A→Z / Katakana) → párrafo (tipeo estilo teclado con cursor rojo) → 2 CTAs achaflanados (`ENTER THE RED SPHERE` y `WATCH TRAILER`) → panel desplegable `DESTINATIONS` con 4 tarjetas inclinadas (`THE CITY`, `THE SEWERS`, `THE ACADEMY`, `THE NET TERMINAL`) → widget 3D `RED SPHERE STATUS` (esfera Three.js con shader Fresnel GLSL, barras de espectro animadas en GPU y punto `ONLINE` pulsante) → menú lateral derecho.
  - **Modales:**
    - Clic en cualquiera de las 4 tarjetas: abre `DestinationModal` (holograma parpadeante con haz rojo láser perimetral, imagen con sintonización TV y 3 párrafos tipeados).
    - Clic en `VIEW MAP`: abre `RedSphereMapModal`, un mapa radar táctico 3D fijo en **Three.js** con las 5 ubicaciones conectadas por una ruta luminosa.
    - Clic en `WATCH TRAILER`: abre `TrailerModal`, ventana holográfica 16:9 preparada para integración con la API de YouTube.
- **`02 /LOCATIONS`:**
  - Bloque informativo con CTAs (`ABOUT LORE` y `BACK TO EXPLORE`) y componente reutilizable **`LocationTargetCard`** (sin marco exterior) para navegar con flechas entre los **5 objetivos** de la Red Esfera (`THE CITY`, `THE SEWERS`, `THE ACADEMY`, `THE NET TERMINAL` y `CENTRAL RED SPHERE`), con interferencia TV automática cada `6s` y re-tipeo al cambiar de sector.
- **`03 // LORE`:**
  - Contenido principal con CTAs (`GO TO ABOUT` y `BACK TO LOCATIONS`) y 3 tarjetas apiladas que entran de derecha a izquierda e iluminan en rojo láser al hacer hover:
    - **`01 // CHARACTERS`**: modal amplio de **3 columnas** dedicado a **Killy**, **Cibo** y **Sanakan** con sus ilustraciones, biografías y fichas técnicas.
    - **`02 // THE LEVEL CITY`** y **`03 // SILICON LIFE`**: modales del mismo tamaño con encabezado visual sintonizado y **3 columnas de texto** tipeado estilo teclado.
- **`04 // ABOUT`:**
  - Homenaje a **Tsutomu Nihei** con cronología editorial, botón `BACK TO LORE` y 3 tarjetas con remates láser y marcas de agua vectoriales:
    - **`01 // MEET THE ARTIST`**: retrato de Tsutomu Nihei, ficha biográfica, 3 párrafos tipeados y bibliografía clave.
    - **`02 // MAJOR WORKS`**: catálogo 3×2 de sus demás obras (`NOiSE`, `BIOMEGA`, `ABARA`, `Knights of Sidonia`, `APOSIMZ`, `Kaina & Tower Dungeon`).
    - **`03 // WHERE TO READ THE MANGA`**: guía en 3 columnas con ediciones físicas y enlaces directos a plataformas oficiales para leer y adquirir ***BLAME!*** de forma legal.

#### 4. Sistema multi-idioma en vivo (`EN` / `JP` / `ES`)
- El selector del Footer (`EN`, `JP`, `ES`) traduce en vivo toda la interfaz: Header, Footer, navegación lateral, las 4 escenas, tarjetas de destinos, selector de objetivos, nodos del mapa radar 3D y todos los modales.
- Guarda automáticamente la preferencia en `localStorage`, actualiza el atributo `<html lang="...">`, adapta el efecto de deletreo para letras con acento en español y glifos Katakana en japonés, y sincroniza los textos tipeados sin reiniciar la escena activa.

#### 5. Optimizaciones de rendimiento
- *Code-splitting* manual en Vite (`vendor-react`, `vendor-gsap`, `vendor-three`) + carga diferida de las escenas Three.js.
- WebGL limitado a **30 FPS** y `DPR ≤ 1.5`, con pausa automática al ocultar la pestaña (`visibilitychange`).
- Liberación automática del `<video>` intro al completar el relevo hacia el bucle WebM.
- Animaciones ambientales delegadas a CSS puro en GPU y mediciones SVG seguras mediante `offsetWidth` / `offsetHeight` (inmunes a transformaciones `scaleY` de GSAP).

---

### Stack tecnológico

- **React 19** + **TypeScript** + **Vite 8**
- **GSAP 3** + **`@gsap/react`** (timelines, sintonización TV, deletreo A–Z / Katakana, tipeo y hologramas)
- **Three.js** + **Shaders GLSL** (esfera Fresnel 3D y mapa táctico radar 3D)
- **CSS Puro** (`@layer`, CSS Modules y tokens fluidos con `clamp()`)
- **SVG Geométrico dinámico** (emblema *BLAME!*, marcos octogonales láser y favicon de mirilla roja)
- **WebM (VP9)** + **WebP** y tipografías autoalojadas (`@fontsource`: `Orbitron`, `Chakra Petch`, `JetBrains Mono`)

---

### Estructura del proyecto

```text
public/
├── favicon.svg                  # Favicon vectorial de mirilla roja táctica
└── media/
    ├── backgrounds/             # Posters WebP instantáneos por escena
    ├── characters/              # Ilustraciones WebP (Killy, Cibo, Sanakan, Silicon Life)
    ├── picture/                 # Retrato WebP de Tsutomu Nihei
    └── webm/                    # Clips WebM (intro, loop y exit de las 4 secciones)
src/
├── animations/                  # hudChoreography.ts (TV tune, señal perdida, A-Z/Katakana, teclado)
├── assets/images/               # Miniaturas WebP de destinos y categorías Lore
├── components/                  # Preloader, Header, HudLeftRail, SideNav, FooterStrip, SceneBackdrop,
│                                # HudButton, HeroCore, DestinationsPanel, RedSphereWidget,
│                                # LocationTargetCard, LoreCard, AboutCard y todos los Modales
├── data/                        # Slots de medios WebM/imágenes y estructuras base de contenido
├── i18n/                        # Contexto React + diccionarios completos EN, ES y JP
├── scenes/                      # HeroScene, LocationsScene, LoreScene, AboutScene
├── styles/                      # reset.css, tokens.css (clamp + soporte CJK) y stage.css
└── three/                       # createRedSphereScene.ts y createRedSphereMapScene.ts
```

---

### Ejecución local

```bash
# Instalar dependencias
npm install

# Iniciar servidor de desarrollo
npm run dev

# Verificar reglas de ESLint
npm run lint

# Generar build de producción (TypeScript + Vite)
npm run build

# Previsualizar el build de producción
npm run preview
```

> **Aviso legal:** Este es un proyecto tributo no oficial y sin fines de lucro inspirado en ***BLAME!*** de **Tsutomu Nihei**. No aloja escaneos ni capítulos del manga y no está afiliado a Kodansha ni al autor.

---
---

## English

### About the Project

**BLAME! — RED SPHERE** is a **brutalist cyberpunk** interactive web experience inspired by **Tsutomu Nihei's (弐瓶 勉)** landmark manga ***BLAME!***.

Designed as a **no-scroll (`100dvh`) cinematic scene-based interface**, the portal combines triple-clip **WebM (VP9)** backgrounds (`intro → loop → exit`), **Three.js** 3D telemetry visuals, precision vector HUD frames in **SVG & pure CSS**, terminal-style **GSAP** choreography, and live trilingual localization (**`EN` / `JP` / `ES`**).

---

### How the Web Experience Works

#### 1. Preloader & Persistent HUD Shell
- **Initial Preloader (~2s):** Pitch-black backdrop with a dark radial center gradient, authentic vector **BLAME!** emblem, GSAP-animated crimson progress bar, and parallel preloading of local fonts, `.webp` assets, and the opening WebM clip.
- **Persistent HUD Chrome:** The **Header** (BLAME! emblem, subtitle, and live synthetic `RED SPHERE CORE` coordinates updated via DOM ref with zero React re-renders), **Left Laser Rail** (continuous vertical crimson scanner), **Right Side Navigation (`01`–`04`)**, and **Footer** (credits, language switcher, and social links) remain mounted across every scene transition.

#### 2. Triple-Clip WebM Backdrop Engine (`SceneBackdrop`)
All 4 scenes follow a seamless 3-clip WebM playback cycle:
1. **`intro` (`*-frame.webm`):** Launches over an instant WebP `poster` to eliminate black flashes. Triggers the scene's GSAP entrance choreography at `4s` (`01 EXPLORE`) or `3s` (`02`, `03`, `04`), while lazily preloading the loop clip at `2s`.
2. **`loop` (`*-loop.webm`):** Cross-fades smoothly into a native hardware-accelerated loop and unmounts the intro `<video>` element to release VRAM.
3. **`exit` (`*-end.webm`):** When navigating via the side menu or CTAs, plays the departure clip; at `1.5s`, right-hand panels retract right and left-hand content retracts left before mounting the destination scene. Navigating `02 LOCATIONS → 03 LORE` uses the dedicated custom transition `background-explore-frame-end-to-targets.webm`.

#### 3. The 4 Interactive Scenes & Holographic Modals
- **`01 // EXPLORE` (Hero Scene):**
  - Choreographed sequence: H2 (lost TV signal flicker) → H1 (A→Z / Katakana character decode) → paragraph (keyboard typewriter with crimson caret) → 2 chamfered CTAs (`ENTER THE RED SPHERE`, `WATCH TRAILER`) → left-to-right `DESTINATIONS` panel with 4 curved slanted cards (`THE CITY`, `THE SEWERS`, `THE ACADEMY`, `THE NET TERMINAL`) → 3D `RED SPHERE STATUS` widget (Three.js GLSL Fresnel sphere, GPU CSS transmission bars, slow pulsing `ONLINE` dot) → right-side navigation.
  - **Modals:**
    - Clicking any destination card opens `DestinationModal` (flickering hologram entry, orbiting crimson laser border, TV-tuned header image, and 3 keyboard-typed paragraphs).
    - Clicking `VIEW MAP` opens `RedSphereMapModal`, a locked **Three.js** 3D tactical radar map plotting all 5 locations along a glowing traversal route.
    - Clicking `WATCH TRAILER` opens `TrailerModal`, a 16:9 holographic container ready for YouTube IFrame API playback.
- **`02 /LOCATIONS`:**
  - Sector overview with `ABOUT LORE` and `BACK TO EXPLORE` CTAs paired with the reusable frameless **`LocationTargetCard`** component, cycling through **5 targets** (`THE CITY`, `THE SEWERS`, `THE ACADEMY`, `THE NET TERMINAL`, `CENTRAL RED SPHERE`) with automatic `6s` TV interference pulses and fast typewriter updates.
- **`03 // LORE`:**
  - Archive overview with `GO TO ABOUT` and `BACK TO LOCATIONS` CTAs plus 3 stacked cards entering right-to-left with crimson laser hover glow:
    - **`01 // CHARACTERS`**: wide **3-column dossier modal** featuring **Killy**, **Cibo**, and **Sanakan** with custom portraits, biographies, and technical specs.
    - **`02 // THE LEVEL CITY`** & **`03 // SILICON LIFE`**: matching full-width modals with a TV-tuned visual banner and **3 columns** of keyboard-typed lore text.
- **`04 // ABOUT`:**
  - Tribute to **Tsutomu Nihei** with publication timeline chips, `BACK TO LORE` CTA, and 3 corner-laser cards with custom SVG watermarks:
    - **`01 // MEET THE ARTIST`**: portrait of Tsutomu Nihei, biographical specs, 3 typewriter bio paragraphs, and key bibliography chips.
    - **`02 // MAJOR WORKS`**: 3×2 showcase of Nihei's other major manga (`NOiSE`, `BIOMEGA`, `ABARA`, `Knights of Sidonia`, `APOSIMZ`, `Kaina & Tower Dungeon`).
    - **`03 // WHERE TO READ THE MANGA`**: 3-column guide to legal physical editions and direct links to authorized digital stores (`Kodansha USA`, `K MANGA`, `BOOK☆WALKER`, `Amazon / Kindle`).

#### 4. Live Multilingual Support (`EN` / `JP` / `ES`)
- Selecting **`EN`**, **`JP`**, or **`ES`** in the Footer translates the entire application in real time—including persistent HUD elements, all 4 scenes, target selector telemetry, 3D radar map labels, and every modal.
- Persists the chosen language in `localStorage`, updates `<html lang="...">`, adapts character decoding for Spanish accented characters and authentic Japanese Katakana/Kanji terminology, and updates live DOM text without restarting the current scene.

#### 5. Performance Optimizations
- Manual Vite vendor chunking (`vendor-react`, `vendor-gsap`, `vendor-three`) + dynamic `import()` for Three.js modules.
- WebGL render loops capped at **30 FPS** and `DPR ≤ 1.5`, automatically pausing when the browser tab is hidden.
- Automatic VRAM cleanup by unmounting intro `<video>` layers after handing off to the loop clip.
- GPU-composited CSS animations for ambient HUD motion and transform-safe SVG measurements via `offsetWidth` / `offsetHeight`.

---

### Tech Stack

- **React 19** + **TypeScript** + **Vite 8**
- **GSAP 3** + **`@gsap/react`**
- **Three.js** + **GLSL Shaders**
- **Pure CSS** (`@layer`, CSS Modules, fluid `clamp()` tokens)
- **Dynamic Geometric SVG** (*BLAME!* emblem, chamfered laser frames, red targeting reticle favicon)
- **WebM (VP9)** + **WebP** + self-hosted `@fontsource` fonts (`Orbitron`, `Chakra Petch`, `JetBrains Mono`)

---

### Local Setup

```bash
# Install dependencies
npm install

# Start development server
npm run dev

# Run ESLint
npm run lint

# Build for production (TypeScript + Vite)
npm run build

# Preview production build
npm run preview
```

> **Disclaimer:** This is an unofficial, non-commercial fan tribute inspired by **Tsutomu Nihei's** ***BLAME!***. It hosts no manga scans or chapters and is not affiliated with Kodansha or the author.

---
---

## Português (Brasil)

### Sobre o projeto

**BLAME! — RED SPHERE** é uma experiência web interativa de estética **cyberpunk brutalista** inspirada no mangá ***BLAME!*** de **Tsutomu Nihei (弐瓶 勉)**.

Concebido como uma **interface imersiva sem rolagem (`100dvh`) baseada em 4 cenas cinematográficas**, o portal combina fundos animados em **WebM (VP9)** com ciclo triplo (`intro → loop → exit`), gráficos 3D em **Three.js**, molduras HUD vetoriais em **SVG/CSS puro**, coreografias de terminal com **GSAP** e tradução em tempo real para **3 idiomas (`EN` / `JP` / `ES`)**.

---

### Como a web funciona

#### 1. Tela de carregamento (`Preloader`) e HUD persistente
- **Preloader inicial (~2s):** Fundo preto com gradiente radial cinza-escuro, emblema autêntico de **BLAME!** em SVG, barra de progresso vermelha animada com GSAP e pré-carregamento paralelo de fontes locais, imagens `.webp` e do vídeo WebM de abertura.
- **Estrutura HUD fixa durante toda a navegação:** O **Header** (emblema BLAME!, subtítulo e telemetria `RED SPHERE CORE` com coordenadas sintéticas atualizadas diretamente por ref, sem re-renders), a **Barra lateral esquerda** (scanner laser vermelho contínuo), o **Menu lateral direito (`01` a `04`)** e o **Footer** (créditos, seletor de idioma e redes sociais) permanecem montados em todas as transições.

#### 2. Motor de fundos WebM de ciclo triplo (`SceneBackdrop`)
Todas as 4 seções executam um ciclo completo de 3 clipes WebM sem cortes:
1. **`intro` (`*-frame.webm`):** Inicia sobre um `poster` WebP instantâneo para evitar telas pretas. No segundo `4s` (`01 EXPLORE`) ou `3s` (`02`, `03` e `04`), dispara a coreografia de entrada do conteúdo HUD e pré-carrega o loop aos `2s`.
2. **`loop` (`*-loop.webm`):** Assume a reprodução contínua via aceleração de hardware e desmonta o `<video>` de introdução para liberar memória de vídeo (VRAM).
3. **`exit` (`*-end.webm`):** Ao trocar de seção pelo menu lateral ou pelos botões CTA, reproduz o clipe de saída; no segundo `1.5s`, os elementos da direita recolhem-se para a direita e os da esquerda para a esquerda antes de montar a próxima cena. A rota `02 LOCATIONS → 03 LORE` utiliza o clipe dedicado `background-explore-frame-end-to-targets.webm`.

#### 3. As 4 seções interativas e seus modais holográficos
- **`01 // EXPLORE` (Cena Principal / Hero):**
  - Coreografia sequencial: subtítulo H2 (efeito de sinal perdido de TV) → título H1 (decodificação letra por letra A→Z / Katakana) → parágrafo (digitação estilo teclado com cursor vermelho) → 2 CTAs chanfrados (`ENTER THE RED SPHERE` e `WATCH TRAILER`) → painel `DESTINATIONS` com 4 cartões inclinados (`THE CITY`, `THE SEWERS`, `THE ACADEMY`, `THE NET TERMINAL`) → widget 3D `RED SPHERE STATUS` (esfera Three.js com shader Fresnel GLSL, barras de espectro em GPU e ponto `ONLINE` pulsante) → menu lateral direito.
  - **Modais:**
    - Clique em qualquer um dos 4 cartões: abre o `DestinationModal` (abertura holográfica cintilante, borda vermelha laser animada, imagem com sintonia de TV e 3 parágrafos digitados).
    - Clique em `VIEW MAP`: abre o `RedSphereMapModal`, um mapa radar tático 3D fixo em **Three.js** conectando os 5 pontos de destino por uma rota luminosa.
    - Clique em `WATCH TRAILER`: abre o `TrailerModal`, contêiner holográfico 16:9 preparado para integração com a API do YouTube.
- **`02 /LOCATIONS`:**
  - Bloco informativo com CTAs (`ABOUT LORE` e `BACK TO EXPLORE`) e o componente reutilizável **`LocationTargetCard`** (sem moldura externa) para navegar por setas entre os **5 objetivos** da Red Sphere (`THE CITY`, `THE SEWERS`, `THE ACADEMY`, `THE NET TERMINAL` e `CENTRAL RED SPHERE`), com interferência de TV a cada `6s` e redigitação rápida ao trocar de setor.
- **`03 // LORE`:**
  - Apresentação com CTAs (`GO TO ABOUT` e `BACK TO LOCATIONS`) e 3 cartões empilhados entrando da direita para a esquerda com brilho vermelho laser no hover:
    - **`01 // CHARACTERS`**: modal amplo em **3 colunas** dedicado a **Killy**, **Cibo** e **Sanakan** com ilustrações, biografias e fichas técnicas.
    - **`02 // THE LEVEL CITY`** e **`03 // SILICON LIFE`**: modais no mesmo formato amplo com cabeçalho visual sintonizado e **3 colunas de texto** digitado estilo teclado.
- **`04 // ABOUT`:**
  - Tributo a **Tsutomu Nihei** com linha do tempo editorial, botão `BACK TO LORE` e 3 cartões com detalhes laser e marcas d'água vetoriais:
    - **`01 // MEET THE ARTIST`**: retrato de Tsutomu Nihei, ficha biográfica, 3 parágrafos digitados e lista das obras principais.
    - **`02 // MAJOR WORKS`**: catálogo 3×2 com outras obras marcantes do autor (`NOiSE`, `BIOMEGA`, `ABARA`, `Knights of Sidonia`, `APOSIMZ`, `Kaina & Tower Dungeon`).
    - **`03 // WHERE TO READ THE MANGA`**: guia em 3 colunas sobre edições físicas oficiais e links diretos para plataformas digitais autorizadas onde ler e comprar ***BLAME!*** legalmente.

#### 4. Sistema multilíngue em tempo real (`EN` / `JP` / `ES`)
- O seletor no Footer (`EN`, `JP`, `ES`) traduz instantaneamente toda a aplicação: Header, Footer, menu lateral, as 4 cenas, o seletor de objetivos, os marcadores do mapa 3D e todos os modais.
- Salva automaticamente o idioma escolhido em `localStorage`, atualiza `<html lang="...">`, adapta a decodificação para acentos em espanhol e glifos Katakana em japonês, e sincroniza o texto visível sem reiniciar a cena atual.

#### 5. Otimizações de desempenho
- Divisão manual de bundles no Vite (`vendor-react`, `vendor-gsap`, `vendor-three`) + carregamento sob demanda (*lazy loading*) das cenas Three.js.
- WebGL limitado a **30 FPS** e `DPR ≤ 1.5`, pausando automaticamente quando a aba fica em segundo plano.
- Liberação automática de VRAM ao desmontar o `<video>` de introdução após a transição para o loop.
- Animações ambientes em CSS puro na GPU e medições vetoriais seguras via `offsetWidth` / `offsetHeight`.

---

### Stack tecnológico

- **React 19** + **TypeScript** + **Vite 8**
- **GSAP 3** + **`@gsap/react`**
- **Three.js** + **Shaders GLSL**
- **CSS Puro** (`@layer`, CSS Modules e design tokens fluidos com `clamp()`)
- **SVG Geométrico dinâmico** (emblema *BLAME!*, molduras octogonais laser e favicon de mira vermelha)
- **WebM (VP9)** + **WebP** e fontes hospedadas localmente (`@fontsource`: `Orbitron`, `Chakra Petch`, `JetBrains Mono`)

---

### Execução local

```bash
# Instalar dependências
npm install

# Iniciar servidor de desenvolvimento
npm run dev

# Executar verificação do ESLint
npm run lint

# Gerar build de produção (TypeScript + Vite)
npm run build

# Visualizar o build de produção
npm run preview
```

> **Aviso legal:** Este é um projeto tributo não oficial e sem fins lucrativos inspirado em ***BLAME!*** de **Tsutomu Nihei**. Não hospeda scans nem capítulos do mangá e não possui vínculo com a Kodansha ou com o autor.
