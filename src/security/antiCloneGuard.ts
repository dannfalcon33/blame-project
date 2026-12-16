/**
 * Capa defensiva del cliente contra clonación, clickjacking, copias offline
 * y extracción casual de recursos multimedia/DOM.
 *
 * Nota de arquitectura: ninguna defensa en el navegador puede ser 100% inviolable
 * frente a herramientas de red (DevTools Network / curl), por lo que esta capa
 * complementa las cabeceras HTTP estrictas (CSP, CORP, X-Frame-Options) y la
 * protección a nivel de repositorio/WAF/CDN.
 */

const YOUTUBE_ID_PATTERN = /^[A-Za-z0-9_-]{11}$/

/**
 * Valida que una URL externa use estrictamente HTTPS antes de renderizar enlaces.
 */
export function isSafeExternalUrl(rawUrl: string): boolean {
  try {
    const parsed = new URL(rawUrl)
    return parsed.protocol === 'https:'
  } catch {
    return false
  }
}

/**
 * Valida estrictamente el formato oficial de un ID de video de YouTube (11 caracteres).
 */
export function isValidYouTubeVideoId(videoId?: string): videoId is string {
  return typeof videoId === 'string' && YOUTUBE_ID_PATTERN.test(videoId)
}

function isEmbeddedInIframe(): boolean {
  try {
    return window.self !== window.top
  } catch {
    // Si acceder a window.top lanza SecurityError (cross-origin), está embebido en otro dominio
    return true
  }
}

function isAuthorizedOrigin(): boolean {
  // Bloquea copias locales clonadas con HTTrack / "Guardar página completa" (file://)
  if (window.location.protocol === 'file:') {
    return false
  }

  // En desarrollo local permitimos cualquier host de Vite dev server
  if (!import.meta.env.PROD) {
    return true
  }

  const rawAllowlist = import.meta.env.VITE_ALLOWED_HOSTS?.trim()
  if (!rawAllowlist) {
    return true
  }

  const allowedHosts = rawAllowlist
    .split(',')
    .map((entry) => entry.trim().toLowerCase())
    .filter(Boolean)

  if (allowedHosts.length === 0) {
    return true
  }

  const currentHost = window.location.hostname.toLowerCase()
  return allowedHosts.some((allowed) => {
    if (allowed.startsWith('*.')) {
      const suffix = allowed.slice(1)
      return currentHost.endsWith(suffix) && currentHost.length > suffix.length
    }
    return currentHost === allowed
  })
}

function renderSecurityLockout(reason: string): void {
  const root = document.getElementById('root')
  const container = root ?? document.body
  container.replaceChildren()

  const wrapper = document.createElement('div')
  wrapper.setAttribute('role', 'alert')
  wrapper.style.cssText = [
    'min-height:100dvh',
    'display:flex',
    'flex-direction:column',
    'align-items:center',
    'justify-content:center',
    'gap:12px',
    'padding:24px',
    'background:#07080a',
    'color:#eceef2',
    'font-family:monospace',
    'text-align:center',
    'letter-spacing:0.08em',
  ].join(';')

  const heading = document.createElement('h1')
  heading.textContent = 'ACCESS DENIED // SAFEGUARD PROTOCOL'
  heading.style.cssText = 'color:#ff2736;font-size:1.1rem;margin:0;'

  const detail = document.createElement('p')
  detail.textContent = reason
  detail.style.cssText = 'color:#9da3ae;font-size:0.85rem;max-width:480px;margin:0;'

  wrapper.append(heading, detail)
  container.append(wrapper)
}

function silenceProductionConsole(): void {
  const noop = () => undefined
  const methods: Array<'log' | 'debug' | 'info' | 'warn' | 'dir' | 'table' | 'trace'> = [
    'log',
    'debug',
    'info',
    'warn',
    'dir',
    'table',
    'trace',
  ]
  for (const method of methods) {
    try {
      Object.defineProperty(console, method, {
        value: noop,
        configurable: false,
        writable: false,
      })
    } catch {
      // Ignora si el navegador bloquea redefinición de console
    }
  }
}

function installClientDeterrents(): void {
  // Bloquea menú contextual (Guardar imagen/video como, Inspeccionar)
  document.addEventListener(
    'contextmenu',
    (event) => {
      event.preventDefault()
    },
    { capture: true },
  )

  // Bloquea arrastre de imágenes, videos o nodos hacia el escritorio
  document.addEventListener(
    'dragstart',
    (event) => {
      event.preventDefault()
    },
    { capture: true },
  )

  // Bloquea copiado masivo de textos/contenido desde el DOM
  const blockClipboard = (event: ClipboardEvent) => {
    const target = event.target as HTMLElement | null
    if (target && (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA')) {
      return
    }
    event.preventDefault()
  }
  document.addEventListener('copy', blockClipboard, { capture: true })
  document.addEventListener('cut', blockClipboard, { capture: true })

  // Bloquea atajos comunes de guardado de página, código fuente, impresión y DevTools
  document.addEventListener(
    'keydown',
    (event) => {
      const key = event.key.toLowerCase()
      const hasPrimaryMod = event.ctrlKey || event.metaKey

      const isDevToolsShortcut =
        event.key === 'F12' ||
        (hasPrimaryMod && event.shiftKey && (key === 'i' || key === 'j' || key === 'c' || key === 'k'))

      const isSourceOrSaveShortcut =
        hasPrimaryMod && !event.shiftKey && (key === 'u' || key === 's' || key === 'p')

      if (isDevToolsShortcut || isSourceOrSaveShortcut) {
        event.preventDefault()
        event.stopPropagation()
      }
    },
    { capture: true },
  )
}

/**
 * Inicializa las defensas de integridad del cliente antes de montar React.
 * Devuelve `false` si se detectó ejecución no autorizada (iframe o clon offline/dominio ajeno).
 */
export function initSecurityGuards(): boolean {
  if (isEmbeddedInIframe()) {
    renderSecurityLockout('Embedding this portal inside an unauthorized frame is prohibited.')
    return false
  }

  if (!isAuthorizedOrigin()) {
    renderSecurityLockout('Unauthorized host or offline mirror detected. Execution halted.')
    return false
  }

  if (import.meta.env.PROD) {
    installClientDeterrents()
    silenceProductionConsole()
  }

  return true
}
