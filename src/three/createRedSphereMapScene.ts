import * as THREE from 'three'

export interface ProjectedMapNode {
  id: string
  index: string
  label: string
  sector: string
  xPct: number
  yPct: number
  isCore?: boolean
  visible?: boolean
}

export type MapControlMode = 'pan' | 'orbit'

export interface RedSphereMapOptions {
  /** Habilita movimiento/zoom/órbita táctil y por puntero (usado en responsive <= 1024px) */
  interactive?: boolean
  /** Callback de proyección en tiempo real al mover la cámara */
  onProjectUpdate?: (nodes: ProjectedMapNode[]) => void
}

export interface RedSphereMapController {
  resize: (width: number, height: number) => ProjectedMapNode[]
  setInteractive: (enabled: boolean) => void
  setControlMode: (mode: MapControlMode) => void
  zoomBy: (delta: number) => void
  resetView: () => void
  dispose: () => void
}

interface RadarWaypointDef {
  id: string
  index: string
  label: string
  sector: string
  position: [number, number, number]
  isCore?: boolean
}

/**
 * 5 ubicaciones distribuidas en el mapa táctico 3D de la Red Esfera,
 * conectadas en orden secuencial como ruta de recorrido del personaje.
 */
const RADAR_WAYPOINTS: RadarWaypointDef[] = [
  {
    id: 'city',
    index: '01',
    label: 'THE CITY',
    sector: 'STRATA 4082',
    position: [-4.6, 0.75, 2.35],
  },
  {
    id: 'sewers',
    index: '02',
    label: 'THE SEWERS',
    sector: 'DEPTH -9140',
    position: [-2.15, -0.55, 2.85],
  },
  {
    id: 'academy',
    index: '03',
    label: 'THE ACADEMY',
    sector: 'VAULT 1187',
    position: [-0.45, 0.55, 0.45],
  },
  {
    id: 'net-terminal',
    index: '04',
    label: 'THE NET TERMINAL',
    sector: 'RELAY RING',
    position: [2.05, 1.25, 1.35],
  },
  {
    id: 'central-red-sphere',
    index: '05',
    label: 'CENTRAL RED SPHERE',
    sector: 'CORE 00',
    position: [3.45, 0.95, -1.65],
    isCore: true,
  },
]

function createRadialGlowTexture(
  innerRgba: string,
  midRgba: string,
  outerRgba: string,
): THREE.CanvasTexture {
  const size = 64
  const canvas = document.createElement('canvas')
  canvas.width = size
  canvas.height = size
  const ctx = canvas.getContext('2d')

  if (ctx) {
    const half = size / 2
    const grad = ctx.createRadialGradient(half, half, 0, half, half, half)
    grad.addColorStop(0, innerRgba)
    grad.addColorStop(0.28, midRgba)
    grad.addColorStop(0.65, outerRgba)
    grad.addColorStop(1, 'rgba(0, 0, 0, 0)')
    ctx.fillStyle = grad
    ctx.fillRect(0, 0, size, size)
  }

  const tex = new THREE.CanvasTexture(canvas)
  tex.flipY = false
  tex.needsUpdate = true
  return tex
}

function buildRingGeometry(radius: number, segments = 72): THREE.BufferGeometry {
  const pts: THREE.Vector3[] = []
  for (let i = 0; i < segments; i++) {
    const a = (i / segments) * Math.PI * 2
    pts.push(new THREE.Vector3(Math.cos(a) * radius, 0, Math.sin(a) * radius))
  }
  return new THREE.BufferGeometry().setFromPoints(pts)
}

function buildSphereWireframe(
  radius: number,
  latLines: number,
  lonLines: number,
  segments = 44,
): THREE.BufferGeometry {
  const positions: number[] = []

  for (let i = 1; i <= latLines; i++) {
    const phi = (i / (latLines + 1)) * Math.PI
    const y = Math.cos(phi) * radius
    const r = Math.sin(phi) * radius
    for (let s = 0; s < segments; s++) {
      const a0 = (s / segments) * Math.PI * 2
      const a1 = ((s + 1) / segments) * Math.PI * 2
      positions.push(
        Math.cos(a0) * r,
        y,
        Math.sin(a0) * r,
        Math.cos(a1) * r,
        y,
        Math.sin(a1) * r,
      )
    }
  }

  for (let j = 0; j < lonLines; j++) {
    const theta = (j / lonLines) * Math.PI * 2
    const cosT = Math.cos(theta)
    const sinT = Math.sin(theta)
    for (let s = 0; s < segments; s++) {
      const p0 = (s / segments) * Math.PI
      const p1 = ((s + 1) / segments) * Math.PI
      const r0 = Math.sin(p0) * radius
      const y0 = Math.cos(p0) * radius
      const r1 = Math.sin(p1) * radius
      const y1 = Math.cos(p1) * radius
      positions.push(r0 * cosT, y0, r0 * sinT, r1 * cosT, y1, r1 * sinT)
    }
  }

  const geo = new THREE.BufferGeometry()
  geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3))
  return geo
}

/**
 * Construye estructuras wireframes arquitectónicas en líneas rojas (torres, puentes, estratos)
 * distribuidas en el plano del radar para dar escala de la Megaestructura de BLAME!.
 */
function buildMegastructureLinework(baseY: number): THREE.BufferGeometry {
  const verts: number[] = []

  const addBoxEdges = (
    cx: number,
    cz: number,
    w: number,
    d: number,
    h: number,
    yStart = baseY,
  ) => {
    const x0 = cx - w / 2
    const x1 = cx + w / 2
    const z0 = cz - d / 2
    const z1 = cz + d / 2
    const y0 = yStart
    const y1 = yStart + h

    const edges: Array<[number, number, number, number, number, number]> = [
      // Base
      [x0, y0, z0, x1, y0, z0],
      [x1, y0, z0, x1, y0, z1],
      [x1, y0, z1, x0, y0, z1],
      [x0, y0, z1, x0, y0, z0],
      // Techo
      [x0, y1, z0, x1, y1, z0],
      [x1, y1, z0, x1, y1, z1],
      [x1, y1, z1, x0, y1, z1],
      [x0, y1, z1, x0, y1, z0],
      // Pilares verticales
      [x0, y0, z0, x0, y1, z0],
      [x1, y0, z0, x1, y1, z0],
      [x1, y0, z1, x1, y1, z1],
      [x0, y0, z1, x0, y1, z1],
    ]
    for (const e of edges) verts.push(...e)
  }

  // Torres megalíticas (zona The City)
  addBoxEdges(-5.2, 1.9, 0.75, 0.75, 2.3)
  addBoxEdges(-4.35, 2.75, 0.55, 0.55, 1.95)
  addBoxEdges(-5.7, 0.6, 0.9, 0.8, 2.6)
  addBoxEdges(-3.8, 1.2, 0.65, 0.65, 1.65)

  // Conductos / bloques subterráneos (zona The Sewers)
  addBoxEdges(-2.45, 3.1, 1.4, 0.55, 0.65)
  addBoxEdges(-1.6, 2.4, 0.7, 1.1, 0.9)

  // Ciudadela central (zona The Academy)
  addBoxEdges(-0.5, 0.3, 1.15, 1.15, 2.05)
  addBoxEdges(-1.35, -0.75, 0.8, 0.7, 1.55)
  addBoxEdges(0.35, -0.95, 0.7, 0.7, 1.75)

  // Torres del enlace orbital (zona Net Terminal)
  addBoxEdges(2.05, 1.35, 0.62, 0.62, 2.65)
  addBoxEdges(1.15, 2.25, 0.55, 0.55, 1.4)
  addBoxEdges(3.35, 1.95, 0.75, 0.75, 1.65)

  // Siluetas de fondo de la Megaestructura
  addBoxEdges(-3.2, -3.2, 1.2, 1.0, 3.1)
  addBoxEdges(-0.8, -3.6, 1.5, 1.1, 3.4)
  addBoxEdges(1.2, -3.4, 1.1, 0.9, 2.9)
  addBoxEdges(5.4, -0.4, 0.9, 1.2, 2.7)

  const geo = new THREE.BufferGeometry()
  geo.setAttribute('position', new THREE.Float32BufferAttribute(verts, 3))
  return geo
}

/**
 * Escena WebGL tipo radar táctico 3D de la Red Esfera:
 * - En escritorio (>1024px): cámara fija de mapa radar.
 * - En responsive (<=1024px, `interactive: true`): permite desplazarse (pan), rotar (orbit)
 *   y hacer zoom (pinch / rueda / botones) para visualizar todo el mapa 3D y sus 5 nodos.
 */
export function createRedSphereMapScene(
  canvas: HTMLCanvasElement,
  options?: RedSphereMapOptions,
): RedSphereMapController {
  const existingGl = canvas.getContext('webgl2') ?? canvas.getContext('webgl')
  if (existingGl) {
    existingGl.pixelStorei(existingGl.UNPACK_FLIP_Y_WEBGL, 0)
    existingGl.pixelStorei(existingGl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, 0)
  }

  const renderer = new THREE.WebGLRenderer({
    canvas,
    alpha: true,
    antialias: true,
    powerPreference: 'default',
    preserveDrawingBuffer: false,
  })
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5))
  renderer.setClearColor(0x000000, 0)

  const scene = new THREE.Scene()
  scene.fog = new THREE.FogExp2(0x070406, 0.036)

  // Parámetros base de cámara isométrica (idénticos al encuadre original de escritorio)
  const DEFAULT_TARGET = new THREE.Vector3(0.1, 0.2, 0.15)
  const DEFAULT_OFFSET = new THREE.Vector3(0.05, 6.0, 9.7)
  const DEFAULT_SPHERICAL = new THREE.Spherical().setFromVector3(DEFAULT_OFFSET)

  const camera = new THREE.PerspectiveCamera(38, 16 / 9, 0.1, 100)
  let interactive = options?.interactive ?? false
  let controlMode: MapControlMode = 'pan'
  let viewportWidth = 960
  let viewportHeight = 540
  let baseRadius = DEFAULT_SPHERICAL.radius

  // Estado actual y objetivo (para inercia/damping suave al arrastrar)
  const curTarget = DEFAULT_TARGET.clone()
  const goalTarget = DEFAULT_TARGET.clone()
  let curRadius = DEFAULT_SPHERICAL.radius
  let goalRadius = DEFAULT_SPHERICAL.radius
  let curTheta = DEFAULT_SPHERICAL.theta
  let goalTheta = DEFAULT_SPHERICAL.theta
  let curPhi = DEFAULT_SPHERICAL.phi
  let goalPhi = DEFAULT_SPHERICAL.phi

  const applyCameraTransform = () => {
    const sph = new THREE.Spherical(curRadius, curPhi, curTheta)
    const offset = new THREE.Vector3().setFromSpherical(sph)
    camera.position.copy(curTarget).add(offset)
    camera.lookAt(curTarget)
  }
  applyCameraTransform()

  const disposables: Array<{ dispose: () => void }> = []
  const baseY = -1.15

  // 1. Grilla base del mapa radar en rojo sutil
  const gridSize = 16
  const gridDivisions = 28
  const gridVerts: number[] = []
  const half = gridSize / 2
  const step = gridSize / gridDivisions
  for (let i = 0; i <= gridDivisions; i++) {
    const p = -half + i * step
    gridVerts.push(-half, baseY, p, half, baseY, p)
    gridVerts.push(p, baseY, -half, p, baseY, half)
  }
  const gridGeo = new THREE.BufferGeometry()
  gridGeo.setAttribute('position', new THREE.Float32BufferAttribute(gridVerts, 3))
  const gridMat = new THREE.LineBasicMaterial({
    color: new THREE.Color('#8a1019'),
    transparent: true,
    opacity: 0.28,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
  })
  scene.add(new THREE.LineSegments(gridGeo, gridMat))
  disposables.push(gridGeo, gridMat)

  // 2. Anillos concéntricos de radar y ejes cardinales
  const radarRadii = [1.8, 3.6, 5.4, 7.2]
  radarRadii.forEach((radius, idx) => {
    const rGeo = buildRingGeometry(radius, 88)
    const rMat = new THREE.LineBasicMaterial({
      color: new THREE.Color('#ff2436'),
      transparent: true,
      opacity: idx === 1 || idx === 3 ? 0.34 : 0.18,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    })
    const loop = new THREE.LineLoop(rGeo, rMat)
    loop.position.y = baseY + 0.01
    scene.add(loop)
    disposables.push(rGeo, rMat)
  })

  // Barrido de línea de radar (único movimiento sutil del radar sin rotar el mapa)
  const sweepPivot = new THREE.Group()
  sweepPivot.position.set(0, baseY + 0.025, 0)
  scene.add(sweepPivot)

  const sweepGeo = new THREE.BufferGeometry().setFromPoints([
    new THREE.Vector3(0, 0, 0),
    new THREE.Vector3(7.2, 0, 0),
  ])
  const sweepMat = new THREE.LineBasicMaterial({
    color: new THREE.Color('#ff4d5a'),
    transparent: true,
    opacity: 0.55,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
  })
  sweepPivot.add(new THREE.Line(sweepGeo, sweepMat))
  disposables.push(sweepGeo, sweepMat)

  // Cono translúcido detrás de la línea de barrido del radar
  const wedgeGeo = new THREE.CircleGeometry(7.2, 24, 0, 0.38)
  wedgeGeo.rotateX(-Math.PI / 2)
  const wedgeMat = new THREE.MeshBasicMaterial({
    color: new THREE.Color('#ff1e2d'),
    transparent: true,
    opacity: 0.075,
    side: THREE.DoubleSide,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
  })
  const wedgeMesh = new THREE.Mesh(wedgeGeo, wedgeMat)
  wedgeMesh.rotation.y = 0.01
  sweepPivot.add(wedgeMesh)
  disposables.push(wedgeGeo, wedgeMat)

  // 3. Estructuras wireframe de la Megaestructura en líneas rojas
  const megaGeo = buildMegastructureLinework(baseY)
  const megaMat = new THREE.LineBasicMaterial({
    color: new THREE.Color('#c81926'),
    transparent: true,
    opacity: 0.34,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
  })
  scene.add(new THREE.LineSegments(megaGeo, megaMat))
  disposables.push(megaGeo, megaMat)

  // Anillo orbital suspendido en Nodo 04 (THE NET TERMINAL)
  const netPos = RADAR_WAYPOINTS[3].position
  const netRingGeo = buildRingGeometry(0.88, 56)
  const netRingMat = new THREE.LineBasicMaterial({
    color: new THREE.Color('#ff3344'),
    transparent: true,
    opacity: 0.62,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
  })
  const netRing = new THREE.LineLoop(netRingGeo, netRingMat)
  netRing.position.set(netPos[0], netPos[1] + 0.08, netPos[2])
  scene.add(netRing)
  disposables.push(netRingGeo, netRingMat)

  // 4. Gran Red Esfera central en líneas rojas (Nodo 05 — CENTRAL RED SPHERE)
  const corePos = RADAR_WAYPOINTS[4].position
  const coreGroup = new THREE.Group()
  coreGroup.position.set(corePos[0], corePos[1], corePos[2])
  scene.add(coreGroup)

  const sphereRadius = 1.65
  const sphereWireGeo = buildSphereWireframe(sphereRadius, 8, 14, 44)
  const sphereWireMat = new THREE.LineBasicMaterial({
    color: new THREE.Color('#ff2a38'),
    transparent: true,
    opacity: 0.62,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
  })
  coreGroup.add(new THREE.LineSegments(sphereWireGeo, sphereWireMat))
  disposables.push(sphereWireGeo, sphereWireMat)

  // Shader Fresnel interior de la Red Esfera
  const fresnelGeo = new THREE.SphereGeometry(sphereRadius * 0.985, 28, 28)
  const fresnelMat = new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    uniforms: {
      uCore: { value: new THREE.Color('#5a050c') },
      uRim: { value: new THREE.Color('#ff2436') },
    },
    vertexShader: `
      varying vec3 vNormal;
      varying vec3 vViewDir;
      void main() {
        vec4 mvPos = modelViewMatrix * vec4(position, 1.0);
        vNormal = normalize(normalMatrix * normal);
        vViewDir = normalize(-mvPos.xyz);
        gl_Position = projectionMatrix * mvPos;
      }
    `,
    fragmentShader: `
      uniform vec3 uCore;
      uniform vec3 uRim;
      varying vec3 vNormal;
      varying vec3 vViewDir;
      void main() {
        float ndotv = clamp(abs(dot(normalize(vNormal), normalize(vViewDir))), 0.0, 1.0);
        float rim = pow(1.0 - ndotv, 2.2);
        vec3 col = mix(uCore, uRim, rim * 1.15);
        float alpha = clamp(0.18 + rim * 0.78, 0.0, 0.9);
        gl_FragColor = vec4(col, alpha);
      }
    `,
  })
  coreGroup.add(new THREE.Mesh(fresnelGeo, fresnelMat))
  disposables.push(fresnelGeo, fresnelMat)

  // Órbitas alrededor de la Red Esfera
  const coreOrbits = [
    { r: 2.15, rx: 0.45, rz: -0.32, op: 0.52 },
    { r: 2.38, rx: -0.58, rz: 0.38, op: 0.35 },
  ]
  coreOrbits.forEach((o) => {
    const og = buildRingGeometry(o.r, 72)
    const om = new THREE.LineBasicMaterial({
      color: new THREE.Color('#ff3242'),
      transparent: true,
      opacity: o.op,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    })
    const loop = new THREE.LineLoop(og, om)
    loop.rotation.set(o.rx, 0, o.rz)
    coreGroup.add(loop)
    disposables.push(og, om)
  })

  // 5. Balizas 3D de las 5 ubicaciones (pin vertical + anillo pulsante en suelo + núcleo luminoso)
  const beaconTex = createRadialGlowTexture(
    'rgba(255, 250, 250, 1)',
    'rgba(255, 58, 74, 0.95)',
    'rgba(230, 18, 30, 0.32)',
  )
  disposables.push(beaconTex)

  const pulseRings: THREE.LineLoop[] = []
  const waypointVectors: THREE.Vector3[] = []

  RADAR_WAYPOINTS.forEach((wp) => {
    const vec = new THREE.Vector3(wp.position[0], wp.position[1], wp.position[2])
    waypointVectors.push(vec)

    // Línea vertical de proyección al plano base del radar
    const dropGeo = new THREE.BufferGeometry().setFromPoints([
      vec,
      new THREE.Vector3(vec.x, baseY, vec.z),
    ])
    const dropMat = new THREE.LineBasicMaterial({
      color: new THREE.Color('#ff3646'),
      transparent: true,
      opacity: wp.isCore ? 0.82 : 0.62,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    })
    scene.add(new THREE.Line(dropGeo, dropMat))
    disposables.push(dropGeo, dropMat)

    // Anillo táctico en la base
    const baseRingGeo = buildRingGeometry(wp.isCore ? 0.72 : 0.38, 40)
    const baseRingMat = new THREE.LineBasicMaterial({
      color: new THREE.Color('#ff2736'),
      transparent: true,
      opacity: 0.78,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    })
    const baseRing = new THREE.LineLoop(baseRingGeo, baseRingMat)
    baseRing.position.set(vec.x, baseY + 0.02, vec.z)
    scene.add(baseRing)
    pulseRings.push(baseRing)
    disposables.push(baseRingGeo, baseRingMat)

    // Sprite luminoso del nodo
    const spriteMat = new THREE.SpriteMaterial({
      map: beaconTex,
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    })
    const sprite = new THREE.Sprite(spriteMat)
    sprite.position.copy(vec)
    const s = wp.isCore ? 0.95 : 0.56
    sprite.scale.set(s, s, 1)
    scene.add(sprite)
    disposables.push(spriteMat)
  })

  // 6. Camino 3D conectado que recorre el personaje (01 -> 02 -> 03 -> 04 -> 05)
  const routeCurve = new THREE.CatmullRomCurve3(waypointVectors, false, 'catmullrom', 0.35)
  const sampledPoints = routeCurve.getPoints(120)

  // Línea brillante principal de la ruta
  const routeLineGeo = new THREE.BufferGeometry().setFromPoints(sampledPoints)
  const routeLineMat = new THREE.LineBasicMaterial({
    color: new THREE.Color('#ff8a92'),
    transparent: true,
    opacity: 0.96,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
  })
  scene.add(new THREE.Line(routeLineGeo, routeLineMat))
  disposables.push(routeLineGeo, routeLineMat)

  // Tubo fino translúcido rojo láser alrededor del camino para darle volumen luminoso
  const routeTubeGeo = new THREE.TubeGeometry(routeCurve, 110, 0.036, 8, false)
  const routeTubeMat = new THREE.MeshBasicMaterial({
    color: new THREE.Color('#ff1e2d'),
    transparent: true,
    opacity: 0.55,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
  })
  scene.add(new THREE.Mesh(routeTubeGeo, routeTubeMat))
  disposables.push(routeTubeGeo, routeTubeMat)

  // Proyección sombra/guía del camino sobre el suelo del radar
  const floorRoutePts = sampledPoints.map((p) => new THREE.Vector3(p.x, baseY + 0.02, p.z))
  const floorRouteGeo = new THREE.BufferGeometry().setFromPoints(floorRoutePts)
  const floorRouteMat = new THREE.LineBasicMaterial({
    color: new THREE.Color('#ff2736'),
    transparent: true,
    opacity: 0.34,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
  })
  scene.add(new THREE.Line(floorRouteGeo, floorRouteMat))
  disposables.push(floorRouteGeo, floorRouteMat)

  // Pulsos luminosos viajando a lo largo del camino (simulan el recorrido del personaje 01 -> 05)
  const pulseCount = 4
  const routePulses: THREE.Sprite[] = []
  for (let i = 0; i < pulseCount; i++) {
    const pMat = new THREE.SpriteMaterial({
      map: beaconTex,
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    })
    const pSprite = new THREE.Sprite(pMat)
    pSprite.scale.set(0.42, 0.42, 1)
    scene.add(pSprite)
    routePulses.push(pSprite)
    disposables.push(pMat)
  }

  const projectWaypoints = (): ProjectedMapNode[] => {
    camera.updateMatrixWorld()
    return RADAR_WAYPOINTS.map((wp, i) => {
      const projected = waypointVectors[i].clone().project(camera)
      const xPct = ((projected.x + 1) / 2) * 100
      const yPct = ((1 - projected.y) / 2) * 100
      const visible =
        projected.z >= -1 &&
        projected.z <= 1 &&
        xPct >= -15 &&
        xPct <= 115 &&
        yPct >= -15 &&
        yPct <= 115
      return {
        id: wp.id,
        index: wp.index,
        label: wp.label,
        sector: wp.sector,
        xPct,
        yPct,
        isCore: wp.isCore,
        visible,
      }
    })
  }

  const clampCameraGoals = () => {
    goalTarget.x = THREE.MathUtils.clamp(goalTarget.x, -5.6, 5.4)
    goalTarget.z = THREE.MathUtils.clamp(goalTarget.z, -3.6, 4.2)
    goalPhi = THREE.MathUtils.clamp(goalPhi, 0.42, 1.32)
    goalRadius = THREE.MathUtils.clamp(goalRadius, 6.4, Math.max(19.5, baseRadius * 1.45))
  }

  const computeBaseRadiusForAspect = (aspect: number): number => {
    if (!interactive) return DEFAULT_SPHERICAL.radius
    if (aspect < 1.25) {
      // Aleja suavemente la cámara en pantallas verticales/estrechas para abarcar más ruta inicial
      const narrowFactor = THREE.MathUtils.clamp(1.25 / Math.max(aspect, 0.48), 1, 1.62)
      return DEFAULT_SPHERICAL.radius * narrowFactor
    }
    return DEFAULT_SPHERICAL.radius
  }

  const resetView = () => {
    goalTarget.copy(DEFAULT_TARGET)
    goalTheta = DEFAULT_SPHERICAL.theta
    goalPhi = DEFAULT_SPHERICAL.phi
    goalRadius = baseRadius
  }

  const setInteractive = (enabled: boolean) => {
    if (interactive === enabled) return
    interactive = enabled
    baseRadius = computeBaseRadiusForAspect(viewportWidth / Math.max(1, viewportHeight))
    resetView()
    if (!enabled) {
      curTarget.copy(goalTarget)
      curTheta = goalTheta
      curPhi = goalPhi
      curRadius = goalRadius
      applyCameraTransform()
      renderer.render(scene, camera)
      options?.onProjectUpdate?.(projectWaypoints())
    }
  }

  const setControlMode = (mode: MapControlMode) => {
    controlMode = mode
  }

  const zoomBy = (delta: number) => {
    if (!interactive) return
    goalRadius += delta
    clampCameraGoals()
  }

  // Interacción táctil y con puntero (arrastre pan/órbita + pellizco 2 dedos + rueda)
  const activePointers = new Map<number, { x: number; y: number }>()
  let lastPinchDist: number | null = null
  let activeDragMode: MapControlMode = 'pan'

  const getPinchDistance = (): number | null => {
    if (activePointers.size < 2) return null
    const pts = Array.from(activePointers.values())
    return Math.hypot(pts[0].x - pts[1].x, pts[0].y - pts[1].y)
  }

  const panByPixels = (dx: number, dy: number) => {
    const panScale = (curRadius / Math.max(viewportHeight, 260)) * 0.92
    const forward = new THREE.Vector3()
    camera.getWorldDirection(forward)
    forward.y = 0
    if (forward.lengthSq() > 0.0001) forward.normalize()
    else forward.set(0, 0, -1)

    const right = new THREE.Vector3().crossVectors(forward, THREE.Object3D.DEFAULT_UP).normalize()
    goalTarget.addScaledVector(right, -dx * panScale)
    goalTarget.addScaledVector(forward, dy * panScale)
    clampCameraGoals()
  }

  const orbitByPixels = (dx: number, dy: number) => {
    goalTheta -= dx * 0.0075
    goalPhi -= dy * 0.006
    clampCameraGoals()
  }

  const handlePointerDown = (e: PointerEvent) => {
    if (!interactive) return
    canvas.setPointerCapture(e.pointerId)
    activePointers.set(e.pointerId, { x: e.clientX, y: e.clientY })
    if (activePointers.size === 1) {
      activeDragMode = e.button === 2 || e.shiftKey ? 'orbit' : controlMode
      lastPinchDist = null
    } else if (activePointers.size === 2) {
      lastPinchDist = getPinchDistance()
    }
  }

  const handlePointerMove = (e: PointerEvent) => {
    if (!interactive || !activePointers.has(e.pointerId)) return
    const prev = activePointers.get(e.pointerId)!
    const dx = e.clientX - prev.x
    const dy = e.clientY - prev.y
    activePointers.set(e.pointerId, { x: e.clientX, y: e.clientY })

    if (activePointers.size === 1) {
      if (activeDragMode === 'orbit') {
        orbitByPixels(dx, dy)
      } else {
        panByPixels(dx, dy)
      }
    } else if (activePointers.size === 2) {
      const dist = getPinchDistance()
      if (dist !== null && lastPinchDist !== null) {
        const delta = (lastPinchDist - dist) * 0.04
        goalRadius += delta
        clampCameraGoals()
      }
      lastPinchDist = dist
    }
  }

  const handlePointerUp = (e: PointerEvent) => {
    activePointers.delete(e.pointerId)
    if (canvas.hasPointerCapture(e.pointerId)) {
      canvas.releasePointerCapture(e.pointerId)
    }
    if (activePointers.size < 2) {
      lastPinchDist = null
    }
  }

  const handleWheel = (e: WheelEvent) => {
    if (!interactive) return
    e.preventDefault()
    goalRadius += e.deltaY * 0.01
    clampCameraGoals()
  }

  const handleContextMenu = (e: MouseEvent) => {
    if (interactive) e.preventDefault()
  }

  canvas.addEventListener('pointerdown', handlePointerDown)
  canvas.addEventListener('pointermove', handlePointerMove)
  canvas.addEventListener('pointerup', handlePointerUp)
  canvas.addEventListener('pointercancel', handlePointerUp)
  canvas.addEventListener('wheel', handleWheel, { passive: false })
  canvas.addEventListener('contextmenu', handleContextMenu)

  const resize = (width: number, height: number): ProjectedMapNode[] => {
    const safeW = Math.max(1, Math.round(width))
    const safeH = Math.max(1, Math.round(height))
    viewportWidth = safeW
    viewportHeight = safeH
    const aspect = safeW / safeH
    camera.aspect = aspect
    camera.updateProjectionMatrix()

    const nextBaseRadius = computeBaseRadiusForAspect(aspect)
    if (Math.abs(nextBaseRadius - baseRadius) > 0.05) {
      baseRadius = nextBaseRadius
      goalRadius = nextBaseRadius
      curRadius = nextBaseRadius
      applyCameraTransform()
    }

    renderer.setSize(safeW, safeH, false)
    renderer.render(scene, camera)
    return projectWaypoints()
  }

  // Bucle ligero a 30 FPS (el mapa permanece fijo; solo anima el barrido radar, anillos y pulsos del camino)
  let rafId: number | null = null
  let isDisposed = false
  let lastRenderTime = performance.now()
  let elapsedSec = 0
  const TARGET_FRAME_MS = 1000 / 30

  const prefersReducedMotion = window.matchMedia(
    '(prefers-reduced-motion: reduce)',
  ).matches

  const updateRoutePulses = (tBase: number) => {
    routePulses.forEach((sprite, idx) => {
      const u = (tBase + idx / pulseCount) % 1
      const pos = routeCurve.getPointAt(u)
      sprite.position.copy(pos)
    })
  }

  updateRoutePulses(0.12)
  renderer.render(scene, camera)

  const renderLoop = (now: number) => {
    if (isDisposed) return

    const dtMs = now - lastRenderTime
    if (dtMs >= TARGET_FRAME_MS) {
      const delta = Math.min(dtMs / 1000, 0.1)
      lastRenderTime = now

      if (!document.hidden) {
        let cameraMoved = false

        if (interactive) {
          const damp = 0.2
          const nextX = THREE.MathUtils.lerp(curTarget.x, goalTarget.x, damp)
          const nextZ = THREE.MathUtils.lerp(curTarget.z, goalTarget.z, damp)
          const nextR = THREE.MathUtils.lerp(curRadius, goalRadius, damp)
          const nextTheta = THREE.MathUtils.lerp(curTheta, goalTheta, damp)
          const nextPhi = THREE.MathUtils.lerp(curPhi, goalPhi, damp)

          if (
            Math.abs(nextX - curTarget.x) > 0.0008 ||
            Math.abs(nextZ - curTarget.z) > 0.0008 ||
            Math.abs(nextR - curRadius) > 0.0008 ||
            Math.abs(nextTheta - curTheta) > 0.0005 ||
            Math.abs(nextPhi - curPhi) > 0.0005
          ) {
            curTarget.x = nextX
            curTarget.z = nextZ
            curRadius = nextR
            curTheta = nextTheta
            curPhi = nextPhi
            applyCameraTransform()
            cameraMoved = true
          }
        }

        if (!prefersReducedMotion) {
          elapsedSec += delta

          // Barrido radar constante
          sweepPivot.rotation.y -= delta * 0.48

          // Pulso sutil en los anillos base de las 5 ubicaciones
          pulseRings.forEach((ring, idx) => {
            const wave = 1 + Math.sin(elapsedSec * 2.4 + idx * 0.95) * 0.16
            ring.scale.set(wave, 1, wave)
          })

          // Avance continuo de señales a lo largo de la ruta 01 -> 05
          updateRoutePulses((elapsedSec * 0.14) % 1)
        }

        if (!prefersReducedMotion || cameraMoved) {
          renderer.render(scene, camera)
          if (cameraMoved) {
            options?.onProjectUpdate?.(projectWaypoints())
          }
        }
      }
    }

    rafId = window.requestAnimationFrame(renderLoop)
  }

  rafId = window.requestAnimationFrame(renderLoop)

  return {
    resize,
    setInteractive,
    setControlMode,
    zoomBy,
    resetView,
    dispose: () => {
      isDisposed = true
      if (rafId !== null) window.cancelAnimationFrame(rafId)
      canvas.removeEventListener('pointerdown', handlePointerDown)
      canvas.removeEventListener('pointermove', handlePointerMove)
      canvas.removeEventListener('pointerup', handlePointerUp)
      canvas.removeEventListener('pointercancel', handlePointerUp)
      canvas.removeEventListener('wheel', handleWheel)
      canvas.removeEventListener('contextmenu', handleContextMenu)
      disposables.forEach((d) => d.dispose())
      const gl = renderer.getContext()
      gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, 0)
      gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, 0)
      renderer.dispose()
    },
  }
}
