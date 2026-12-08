# Fondos Animados WebM (`public/media/webm`)

Coloca aquí tus archivos de video **`.webm`** para el fondo animado de cada escena/tarjeta del portal **RED SPHERE**.

## Nombres previstos por escena
- `hero-red-sphere.webm` → Escena 01 (`EXPLORE` / Hero)
- `locations.webm` → Escena 02 (`LOCATIONS`)
- `lore.webm` → Escena 03 (`LORE`)
- `about.webm` → Escena 04 (`ABOUT`)

## Especificación recomendada al exportar
- **Codec:** VP9 (`libvpx-vp9`) o AV1
- **Audio:** Sin pista de audio (`-an`) para permitir `autoPlay` automático en todos los navegadores
- **Resolución:** `1920x1080` a `24-30 fps`, loop continuo
- **Poster opcional:** Puedes acompañar cada video con un frame inicial (ej. `hero-red-sphere-poster.webp`) para carga visual instantánea
