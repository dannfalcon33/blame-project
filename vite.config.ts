import react from '@vitejs/plugin-react'
import { defineConfig, type Plugin } from 'vite'

const PROD_META_CSP = [
  "default-src 'self'",
  "script-src 'self'",
  "style-src 'self' 'unsafe-inline'",
  "img-src 'self' data: blob:",
  "media-src 'self' blob:",
  "font-src 'self' data:",
  "connect-src 'self'",
  "object-src 'none'",
  "base-uri 'self'",
  "form-action 'self'",
].join('; ')

const PREVIEW_CSP = `${PROD_META_CSP}; frame-src 'none'; frame-ancestors 'none'`

/**
 * Endurece el index.html únicamente en compilaciones de producción:
 * - Elimina comentarios HTML internos.
 * - Inyecta CSP y Referrer-Policy en <meta> como respaldo adicional a las cabeceras HTTP
 *   sin interferir con el HMR inline de Vite durante `npm run dev`.
 */
function prodSecurityHtmlPlugin(): Plugin {
  return {
    name: 'prod-security-html',
    apply: 'build',
    transformIndexHtml(html) {
      const stripped = html.replace(/<!--[\s\S]*?-->\s*/g, '')
      return {
        html: stripped,
        tags: [
          {
            tag: 'meta',
            attrs: {
              'http-equiv': 'Content-Security-Policy',
              content: PROD_META_CSP,
            },
            injectTo: 'head-prepend',
          },
          {
            tag: 'meta',
            attrs: {
              name: 'referrer',
              content: 'strict-origin-when-cross-origin',
            },
            injectTo: 'head-prepend',
          },
        ],
      }
    },
  }
}

export default defineConfig(({ command }) => ({
  plugins: [react(), prodSecurityHtmlPlugin()],
  css: {
    modules: {
      // En producción ofusca los nombres de clases CSS Modules para no exponer la arquitectura de componentes
      generateScopedName:
        command === 'build' ? 'rs-[hash:base64:6]' : '[name]__[local]___[hash:base64:5]',
    },
  },
  server: {
    headers: {
      'X-Frame-Options': 'DENY',
      'X-Content-Type-Options': 'nosniff',
      'Referrer-Policy': 'strict-origin-when-cross-origin',
      'Cross-Origin-Resource-Policy': 'same-origin',
    },
  },
  preview: {
    headers: {
      'Content-Security-Policy': PREVIEW_CSP,
      'X-Frame-Options': 'DENY',
      'X-Content-Type-Options': 'nosniff',
      'Referrer-Policy': 'strict-origin-when-cross-origin',
      'Permissions-Policy':
        'accelerometer=(), autoplay=(self), camera=(), display-capture=(), encrypted-media=(), fullscreen=(self), geolocation=(), gyroscope=(), magnetometer=(), microphone=(), midi=(), payment=(), picture-in-picture=(), usb=(), interest-cohort=()',
      'Cross-Origin-Opener-Policy': 'same-origin',
      'Cross-Origin-Resource-Policy': 'same-origin',
      'X-Permitted-Cross-Domain-Policies': 'none',
    },
  },
  build: {
    // Nunca generar source maps en producción (evita reconstrucción directa de src/)
    sourcemap: false,
    minify: 'oxc',
    cssMinify: 'lightningcss',
    rolldownOptions: {
      output: {
        // Nombres opacos solo por hash: evita filtrar rutas de escenas, módulos o assets en dist/assets
        entryFileNames: 'assets/c-[hash].js',
        chunkFileNames: 'assets/c-[hash].js',
        assetFileNames: 'assets/a-[hash][extname]',
        manualChunks(id) {
          if (id.includes('node_modules/three')) return 'v3'
          if (id.includes('node_modules/gsap') || id.includes('node_modules/@gsap')) {
            return 'vg'
          }
          if (id.includes('node_modules/react')) return 'vr'
          return undefined
        },
      },
    },
  },
}))
