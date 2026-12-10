import styles from './LoreScene.module.css'

/**
 * Escena 03 — LORE:
 * Por ahora muestra únicamente el escenario limpio sobre `background-lore.webp`
 * manteniendo Header, Footer, Rail láser izquierdo y SideNav persistentes,
 * listo para añadir el contenido y coreografía de Lore en el siguiente paso.
 */
export function LoreScene() {
  return (
    <section
      className={styles.scene}
      aria-label="Sector 03 — Lore"
      data-scene="lore"
    />
  )
}
