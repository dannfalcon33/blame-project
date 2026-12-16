import * as THREE from 'three'

export interface RedSphereController {
  resize: (width: number, height: number) => void
  setAnimateIdle: (enabled: boolean) => void
  dispose: () => void
}

export interface RedSphereOptions {
  /** Rotación ambiental sutil (si el usuario activa prefers-reduced-motion se mantiene estática) */
  animateIdle?: boolean
}

function createNodeGlowTexture(): THREE.CanvasTexture {
  const size = 64
  const canvas = document.createElement('canvas')
  canvas.width = size
  canvas.height = size
  const ctx = canvas.getContext('2d')

  if (ctx) {
    const half = size / 2
    const gradient = ctx.createRadialGradient(half, half, 0, half, half, half)
    gradient.addColorStop(0, 'rgba(255, 245, 246, 1)')
    gradient.addColorStop(0.24, 'rgba(255, 72, 86, 0.95)')
    gradient.addColorStop(0.58, 'rgba(230, 20, 32, 0.35)')
    gradient.addColorStop(1, 'rgba(230, 20, 32, 0)')

    ctx.fillStyle = gradient
    ctx.fillRect(0, 0, size, size)
  }

  const texture = new THREE.CanvasTexture(canvas)
  texture.flipY = false
  texture.needsUpdate = true
  return texture
}

function createAuraTexture(): THREE.CanvasTexture {
  const size = 128
  const canvas = document.createElement('canvas')
  canvas.width = size
  canvas.height = size
  const ctx = canvas.getContext('2d')

  if (ctx) {
    const half = size / 2
    const gradient = ctx.createRadialGradient(half, half, 4, half, half, half)
    gradient.addColorStop(0, 'rgba(255, 36, 52, 0.44)')
    gradient.addColorStop(0.52, 'rgba(205, 16, 28, 0.18)')
    gradient.addColorStop(0.82, 'rgba(150, 10, 18, 0.05)')
    gradient.addColorStop(1, 'rgba(0, 0, 0, 0)')

    ctx.fillStyle = gradient
    ctx.fillRect(0, 0, size, size)
  }

  const texture = new THREE.CanvasTexture(canvas)
  texture.flipY = false
  texture.needsUpdate = true
  return texture
}

function buildLatLongGridGeometry(
  radius: number,
  latLines: number,
  lonLines: number,
  segments = 64,
): THREE.BufferGeometry {
  const positions: number[] = []

  // Paralelos (latitud)
  for (let i = 1; i <= latLines; i++) {
    const phi = (i / (latLines + 1)) * Math.PI
    const y = Math.cos(phi) * radius
    const ringRadius = Math.sin(phi) * radius

    for (let s = 0; s < segments; s++) {
      const a0 = (s / segments) * Math.PI * 2
      const a1 = ((s + 1) / segments) * Math.PI * 2
      positions.push(
        Math.cos(a0) * ringRadius,
        y,
        Math.sin(a0) * ringRadius,
        Math.cos(a1) * ringRadius,
        y,
        Math.sin(a1) * ringRadius,
      )
    }
  }

  // Meridianos (longitud)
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

      positions.push(
        r0 * cosT,
        y0,
        r0 * sinT,
        r1 * cosT,
        y1,
        r1 * sinT,
      )
    }
  }

  const geometry = new THREE.BufferGeometry()
  geometry.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3))
  return geometry
}

function buildOrbitRingGeometry(
  radiusX: number,
  radiusZ: number,
  segments = 96,
): THREE.BufferGeometry {
  const pts: THREE.Vector3[] = []
  for (let i = 0; i < segments; i++) {
    const a = (i / segments) * Math.PI * 2
    pts.push(new THREE.Vector3(Math.cos(a) * radiusX, 0, Math.sin(a) * radiusZ))
  }
  return new THREE.BufferGeometry().setFromPoints(pts)
}

/**
 * Crea la escena WebGL de la Red Esfera (esfera wireframe roja, halo Fresnel GLSL,
 * anillos orbitales inclinados y nodos luminosos) con limpieza segura para React 19.
 */
export function createRedSphereScene(
  canvas: HTMLCanvasElement,
  options: RedSphereOptions = {},
): RedSphereController {
  let isAnimatingIdle = options.animateIdle ?? true

  // Restablece estados WebGL2 antes de instanciar el renderer (evita INVALID_OPERATION en texImage3D al remontar)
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
  const blockContextMenu = (e: MouseEvent) => e.preventDefault()
  canvas.addEventListener('contextmenu', blockContextMenu)
  // Limita DPR a 1.5 para ahorrar ~44% de carga de fragmentos GPU sin perder nitidez visual
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5))
  renderer.setClearColor(0x000000, 0)

  const scene = new THREE.Scene()
  const camera = new THREE.PerspectiveCamera(36, 1, 0.1, 50)
  camera.position.set(0, 0.25, 4.15)
  camera.lookAt(0, 0, 0)

  const rootGroup = new THREE.Group()
  rootGroup.rotation.z = -0.14
  rootGroup.rotation.x = 0.16
  scene.add(rootGroup)

  const sphereRadius = 1.04
  const disposables: Array<{ dispose: () => void }> = []

  // 1. Halo atmosférico suave detrás de la esfera
  const auraTexture = createAuraTexture()
  const auraMaterial = new THREE.SpriteMaterial({
    map: auraTexture,
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
  })
  const auraSprite = new THREE.Sprite(auraMaterial)
  auraSprite.scale.set(3.25, 3.25, 1)
  scene.add(auraSprite)
  disposables.push(auraTexture, auraMaterial)

  // 2. Esfera holográfica Fresnel en GLSL (geometría ligera 28x28 con igual suavidad visual)
  const fresnelGeometry = new THREE.SphereGeometry(sphereRadius * 0.995, 28, 28)
  const fresnelMaterial = new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    uniforms: {
      uCoreColor: { value: new THREE.Color('#6b060d') },
      uRimColor: { value: new THREE.Color('#ff2436') },
    },
    vertexShader: `
      varying vec3 vNormal;
      varying vec3 vViewDir;
      void main() {
        vec4 mvPosition = modelViewMatrix * vec4(position, 1.0);
        vNormal = normalize(normalMatrix * normal);
        vViewDir = normalize(-mvPosition.xyz);
        gl_Position = projectionMatrix * mvPosition;
      }
    `,
    fragmentShader: `
      uniform vec3 uCoreColor;
      uniform vec3 uRimColor;
      varying vec3 vNormal;
      varying vec3 vViewDir;
      void main() {
        float ndotv = clamp(abs(dot(normalize(vNormal), normalize(vViewDir))), 0.0, 1.0);
        float rim = pow(1.0 - ndotv, 2.35);
        float core = 0.22 * (1.0 - rim);
        vec3 color = mix(uCoreColor, uRimColor, rim * 1.15);
        float alpha = clamp(core + rim * 0.92, 0.0, 0.95);
        gl_FragColor = vec4(color, alpha);
      }
    `,
  })
  const fresnelMesh = new THREE.Mesh(fresnelGeometry, fresnelMaterial)
  rootGroup.add(fresnelMesh)
  disposables.push(fresnelGeometry, fresnelMaterial)

  // 3. Red geodésica de paralelos y meridianos en rojo
  const sphereGroup = new THREE.Group()
  rootGroup.add(sphereGroup)

  const gridGeometry = buildLatLongGridGeometry(sphereRadius, 7, 12, 40)
  const gridMaterial = new THREE.LineBasicMaterial({
    color: new THREE.Color('#ff2e3d'),
    transparent: true,
    opacity: 0.56,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
  })
  const gridLines = new THREE.LineSegments(gridGeometry, gridMaterial)
  sphereGroup.add(gridLines)
  disposables.push(gridGeometry, gridMaterial)

  // Ecuador y anillo principal más intenso
  const equatorGeo = buildOrbitRingGeometry(sphereRadius * 1.006, sphereRadius * 1.006, 64)
  const equatorMat = new THREE.LineBasicMaterial({
    color: new THREE.Color('#ff4957'),
    transparent: true,
    opacity: 0.88,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
  })
  const equatorRing = new THREE.LineLoop(equatorGeo, equatorMat)
  sphereGroup.add(equatorRing)
  disposables.push(equatorGeo, equatorMat)

  // 4. Nodos luminosos distribuidos en la Red Esfera + enlaces internos
  const nodeCoords: THREE.Vector3[] = [
    new THREE.Vector3(0.05, 0.14, 1.02),
    new THREE.Vector3(0.76, 0.42, 0.58),
    new THREE.Vector3(-0.72, 0.48, 0.56),
    new THREE.Vector3(0.68, -0.52, 0.58),
    new THREE.Vector3(-0.62, -0.62, 0.56),
    new THREE.Vector3(0.24, 0.86, 0.52),
    new THREE.Vector3(-0.34, -0.84, 0.48),
    new THREE.Vector3(0.92, 0.08, -0.45),
    new THREE.Vector3(-0.92, -0.18, -0.42),
    new THREE.Vector3(0.35, 0.62, -0.78),
    new THREE.Vector3(-0.48, -0.52, -0.76),
    new THREE.Vector3(0.0, 0.98, 0.25),
    new THREE.Vector3(0.02, -0.96, -0.28),
    new THREE.Vector3(0.44, -0.12, 0.94),
    new THREE.Vector3(-0.46, 0.08, 0.92),
    new THREE.Vector3(0.18, -0.46, 0.91),
  ].map((v) => v.normalize().multiplyScalar(sphereRadius * 1.015))

  const nodePositions = new Float32Array(nodeCoords.length * 3)
  nodeCoords.forEach((v, i) => {
    nodePositions[i * 3] = v.x
    nodePositions[i * 3 + 1] = v.y
    nodePositions[i * 3 + 2] = v.z
  })

  const nodeTexture = createNodeGlowTexture()
  const nodesGeometry = new THREE.BufferGeometry()
  nodesGeometry.setAttribute('position', new THREE.BufferAttribute(nodePositions, 3))
  const nodesMaterial = new THREE.PointsMaterial({
    map: nodeTexture,
    size: 0.23,
    transparent: true,
    opacity: 0.95,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
    sizeAttenuation: true,
  })
  const nodesPoints = new THREE.Points(nodesGeometry, nodesMaterial)
  sphereGroup.add(nodesPoints)
  disposables.push(nodeTexture, nodesGeometry, nodesMaterial)

  // Conexiones finas entre nodos de red
  const linkPairs = [
    [0, 1],
    [0, 2],
    [0, 13],
    [0, 14],
    [1, 5],
    [2, 5],
    [3, 13],
    [4, 14],
    [4, 6],
    [13, 15],
    [14, 15],
    [1, 7],
    [2, 8],
  ]
  const linkVerts: number[] = []
  for (const [a, b] of linkPairs) {
    const va = nodeCoords[a]
    const vb = nodeCoords[b]
    linkVerts.push(va.x, va.y, va.z, vb.x, vb.y, vb.z)
  }
  const linksGeometry = new THREE.BufferGeometry()
  linksGeometry.setAttribute('position', new THREE.Float32BufferAttribute(linkVerts, 3))
  const linksMaterial = new THREE.LineBasicMaterial({
    color: new THREE.Color('#ff5d69'),
    transparent: true,
    opacity: 0.45,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
  })
  const linkLines = new THREE.LineSegments(linksGeometry, linksMaterial)
  sphereGroup.add(linkLines)
  disposables.push(linksGeometry, linksMaterial)

  // 5. Anillos orbitales elípticos inclinados (como en el mockup)
  const orbitsGroup = new THREE.Group()
  rootGroup.add(orbitsGroup)

  const orbitSpecs = [
    { rx: 1.44, rz: 1.18, rotX: 0.56, rotY: 0.22, rotZ: -0.44, opacity: 0.62 },
    { rx: 1.38, rz: 1.14, rotX: -0.64, rotY: -0.32, rotZ: 0.52, opacity: 0.48 },
    { rx: 1.24, rz: 1.24, rotX: 1.18, rotY: 0.14, rotZ: 0.18, opacity: 0.34 },
  ]

  const orbitLoops: THREE.LineLoop[] = []
  orbitSpecs.forEach((spec) => {
    const geo = buildOrbitRingGeometry(spec.rx, spec.rz, 64)
    const mat = new THREE.LineBasicMaterial({
      color: new THREE.Color('#ff2d3c'),
      transparent: true,
      opacity: spec.opacity,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    })
    const loop = new THREE.LineLoop(geo, mat)
    loop.rotation.set(spec.rotX, spec.rotY, spec.rotZ)
    orbitsGroup.add(loop)
    orbitLoops.push(loop)
    disposables.push(geo, mat)
  })

  // Satélites luminosos sobre el primer anillo orbital
  const satPositions = new Float32Array([
    1.44, 0, 0,
    -1.08, 0, 0.78,
    0.34, 0, -1.14,
  ])
  const satGeo = new THREE.BufferGeometry()
  satGeo.setAttribute('position', new THREE.BufferAttribute(satPositions, 3))
  const satMat = new THREE.PointsMaterial({
    map: nodeTexture,
    size: 0.2,
    transparent: true,
    opacity: 0.9,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
  })
  const satPoints = new THREE.Points(satGeo, satMat)
  orbitLoops[0].add(satPoints)
  disposables.push(satGeo, satMat)

  const resize = (width: number, height: number) => {
    const safeW = Math.max(1, Math.round(width))
    const safeH = Math.max(1, Math.round(height))
    camera.aspect = safeW / safeH
    camera.updateProjectionMatrix()
    renderer.setSize(safeW, safeH, false)
    renderer.render(scene, camera)
  }

  let rafId: number | null = null
  let isDisposed = false
  let lastRenderTime = performance.now()
  const TARGET_FRAME_MS = 1000 / 30 // 30 FPS: rotación lenta totalmente fluida con la mitad de consumo GPU

  const prefersReducedMotion = window.matchMedia(
    '(prefers-reduced-motion: reduce)',
  ).matches

  const renderFrame = (now: number) => {
    if (isDisposed) return

    const elapsedMs = now - lastRenderTime
    if (elapsedMs >= TARGET_FRAME_MS) {
      const delta = Math.min(elapsedMs / 1000, 0.1)
      lastRenderTime = now

      if (isAnimatingIdle && !prefersReducedMotion && !document.hidden) {
        sphereGroup.rotation.y += delta * 0.16
        orbitLoops[0].rotation.y -= delta * 0.12
        orbitLoops[1].rotation.y += delta * 0.09
        renderer.render(scene, camera)
      }
    }

    if (isAnimatingIdle && !prefersReducedMotion) {
      rafId = window.requestAnimationFrame(renderFrame)
    } else {
      rafId = null
    }
  }

  const setAnimateIdle = (enabled: boolean) => {
    isAnimatingIdle = enabled
    if (enabled && !prefersReducedMotion && !isDisposed && rafId === null) {
      lastRenderTime = performance.now()
      rafId = window.requestAnimationFrame(renderFrame)
    }
  }

  renderer.render(scene, camera)
  if (isAnimatingIdle && !prefersReducedMotion) {
    rafId = window.requestAnimationFrame(renderFrame)
  }

  return {
    resize,
    setAnimateIdle,
    dispose: () => {
      isDisposed = true
      if (rafId !== null) {
        window.cancelAnimationFrame(rafId)
      }
      disposables.forEach((item) => item.dispose())
      canvas.removeEventListener('contextmenu', blockContextMenu)
      const gl = renderer.getContext()
      gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, 0)
      gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, 0)
      renderer.dispose()
    },
  }
}
