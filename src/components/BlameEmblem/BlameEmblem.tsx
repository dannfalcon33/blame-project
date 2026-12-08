import { useId } from 'react'
import styles from './BlameEmblem.module.css'

export interface BlameEmblemProps {
  size?: 'header' | 'footer'
  className?: string
}

/**
 * Emblema vectorial fiel al logotipo clásico del manga BLAME! de Tsutomu Nihei:
 * tipografía condensada industrial ultra-pesada con cortes/erosión horizontal tipo stencil.
 */
export function BlameEmblem({ size = 'header', className }: BlameEmblemProps) {
  const maskId = useId()

  return (
    <span
      className={`${styles.emblem} ${styles[size]} ${className ?? ''}`}
      aria-label="BLAME!"
      role="img"
    >
      <svg
        className={styles.svg}
        viewBox="0 0 226 58"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
      >
        <defs>
          <mask id={maskId}>
            <rect x="0" y="0" width="226" height="58" fill="white" />
            {/* Fracturas y desgaste horizontal característico del título del manga */}
            <path
              d="M2 14.5 L18 13.8 L16 15.6 L2 15.9 Z
                 M28 31.2 L42 30.6 L41 32.1 L29 32.4 Z
                 M45 45.5 L68 44.8 L67 46.2 L44 46.5 Z
                 M82 18.2 L106 17.5 L105 19.1 L81 19.4 Z
                 M120 38.4 L148 37.8 L146 39.2 L119 39.5 Z
                 M163 22.8 L194 22.1 L192 23.6 L162 24.0 Z
                 M176 46.2 L198 45.7 L197 47.0 L175 47.2 Z
                 M206 19.5 L224 19.1 L223 20.6 L205 20.9 Z"
              fill="black"
              opacity="0.88"
            />
            {/* Micro-muescas de erosión industrial en bordes */}
            <rect x="11" y="3" width="3.5" height="2.2" fill="black" />
            <rect x="52" y="19" width="2.5" height="4.5" fill="black" />
            <rect x="94" y="51.5" width="4.5" height="2.5" fill="black" />
            <rect x="135" y="4" width="3.2" height="2.6" fill="black" />
            <rect x="149" y="29" width="3" height="2.4" fill="black" />
            <rect x="184" y="9" width="5" height="2" fill="black" />
            <rect x="211" y="34" width="4" height="2.2" fill="black" />
            <polygon points="33,4 37,4 35,8" fill="black" />
            <polygon points="116,54 121,54 118.5,49.5" fill="black" />
            <polygon points="169,54 174,54 171,50" fill="black" />
          </mask>
        </defs>

        <g fill="currentColor" mask={`url(#${maskId})`}>
          {/* B — Bloque condensado con contrapunto industrial */}
          <path
            fillRule="evenodd"
            clipRule="evenodd"
            d="M4 4H30.5C36.8 4 40 7.4 40 13.6V21.5C40 25.4 38.2 27.6 34.8 28.6C38.8 29.6 41 32.4 41 36.8V44.4C41 50.8 37.4 54 30.8 54H4V4ZM16.8 13.5V24.2H25.2C27 24.2 27.8 23.2 27.8 21.2V16.4C27.8 14.4 27 13.5 25.2 13.5H16.8ZM16.8 33.4V44.5H25.8C27.8 44.5 28.6 43.4 28.6 41.2V36.6C28.6 34.4 27.8 33.4 25.8 33.4H16.8Z"
          />

          {/* L — Vertical pesada de base compacta */}
          <path d="M46.5 4H59.8V43.6H74.5V54H46.5V4Z" />

          {/* A — Geometría angular pesada con corte superior recto */}
          <path
            fillRule="evenodd"
            clipRule="evenodd"
            d="M88.2 4H104.2L116.5 54H103.2L100.8 43.2H91.2L88.8 54H75.8L88.2 4ZM93.2 33.4H98.9L96.1 17.8L93.2 33.4Z"
          />

          {/* M — Pilares gruesos y vértice central agudo */}
          <path d="M121 4H136.4L142.8 30.6L149.2 4H164.6V54H152.8V23.2L146.2 54H139.4L132.8 23.2V54H121V4Z" />

          {/* E — Brazos cuadrados contundentes */}
          <path d="M170.5 4H201.5V14.2H183.4V23.8H198.2V33.6H183.4V43.8H202V54H170.5V4Z" />

          {/* ! — Barra gruesa ligeramente cónica + bloque cuadrado inferior */}
          <path d="M207.2 4H221.8L219.6 39.2H209.4L207.2 4ZM208.2 43.6H220.8V54H208.2V43.6Z" />
        </g>
      </svg>
    </span>
  )
}
