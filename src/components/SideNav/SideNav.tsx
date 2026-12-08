import { SIDE_NAV_ITEMS } from '../../data/heroData'
import type { SceneId } from '../../data/mediaSlots'
import styles from './SideNav.module.css'

export interface SideNavProps {
  activeScene: SceneId
  onSelectScene: (sceneId: SceneId) => void
}

/**
 * Menú lateral derecho con microtransiciones en rojo.
 * Sus ítems aparecen uno por uno con efecto de sintonización de TV al cierre de la coreografía.
 */
export function SideNav({ activeScene, onSelectScene }: SideNavProps) {
  const activeIndex = Math.max(
    0,
    SIDE_NAV_ITEMS.findIndex((item) => item.id === activeScene),
  )

  return (
    <nav
      className={styles.sideNav}
      aria-label="Navegación de secciones Red Sphere"
      data-hud="side-nav"
    >
      <div className={styles.track} data-hud="side-nav-track" aria-hidden="true">
        <span
          className={styles.activeBar}
          style={{
            '--active-index': activeIndex,
            '--item-count': SIDE_NAV_ITEMS.length,
          } as React.CSSProperties}
        />
      </div>

      <ul className={styles.list}>
        {SIDE_NAV_ITEMS.map((item) => {
          const isActive = item.id === activeScene
          const prefix = isActive ? '// ' : (item.inactivePrefix ?? '')

          return (
            <li
              key={item.id}
              className={styles.listItem}
              data-hud="side-nav-item"
            >
              <button
                type="button"
                className={`${styles.navButton} ${isActive ? styles.active : ''}`}
                aria-current={isActive ? 'page' : undefined}
                onClick={() => onSelectScene(item.id)}
              >
                <span className={styles.index}>{item.index}</span>
                <span className={styles.label}>
                  {prefix ? (
                    <span className={styles.prefix}>{prefix}</span>
                  ) : null}
                  {item.label}
                </span>
              </button>
            </li>
          )
        })}
      </ul>
    </nav>
  )
}
