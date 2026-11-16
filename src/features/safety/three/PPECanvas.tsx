import { Canvas, useFrame, useThree, type ThreeEvent } from '@react-three/fiber'
import { OrbitControls, useGLTF } from '@react-three/drei'
import {
  Suspense,
  useCallback,
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
  type ComponentRef,
  type ReactNode,
  type RefObject,
} from 'react'
import {
  Color,
  Mesh,
  MeshStandardMaterial,
  Vector3,
  type Group,
  type Material,
  type Object3D,
} from 'three'
import { usePageVisibility } from '@/hooks/usePageVisibility'
import {
  getPPEHotspot,
  getPPEItemForMeshName,
  ppeHotspots,
  ppeViews,
  type PPEItemId,
  type PPEView,
  type PPEViewCommand,
} from '../data/ppeViewer'

interface SavedMaterialState {
  material: Material
  hasEmissive: boolean
  baseEmissive: Color
  baseEmissiveIntensity: number
}

interface IndexedMesh {
  mesh: Mesh
  itemId: PPEItemId | null
  basePosition: Vector3
  materials: SavedMaterialState[]
}

const HIGHLIGHT_DARK_EMISSIVE = new Color('#a8c5e0')
const HIGHLIGHT_LIGHT_EMISSIVE = new Color('#6b8cae')
const HOVER_EMISSIVE = new Color('#6b8cae')
const DARK_ITEMS = new Set<PPEItemId>(['shoes', 'hair-clothing', 'gloves'])

function usePrefersReducedMotion() {
  const [reduced, setReduced] = useState(
    () =>
      typeof window !== 'undefined' &&
      typeof window.matchMedia === 'function' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches,
  )
  useEffect(() => {
    if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') return
    const media = window.matchMedia('(prefers-reduced-motion: reduce)')
    const update = () => setReduced(media.matches)
    update()
    media.addEventListener('change', update)
    return () => media.removeEventListener('change', update)
  }, [])
  return reduced
}

function cloneMaterialWithSavedState(source: Material): SavedMaterialState {
  const cloned = source.clone()
  const std = cloned as MeshStandardMaterial
  const hasEmissive = 'emissive' in std && std.emissive instanceof Color
  return {
    material: cloned,
    hasEmissive,
    baseEmissive: hasEmissive ? std.emissive.clone() : new Color(0x000000),
    baseEmissiveIntensity: hasEmissive ? (std.emissiveIntensity ?? 0) : 0,
  }
}

function PPEModel({
  view,
  selectedItemId,
  hoveredItemId,
  reducedMotion,
  onReady,
  onSelectItem,
  onHoverItem,
}: {
  view: PPEView
  selectedItemId: PPEItemId | null
  hoveredItemId: PPEItemId | null
  reducedMotion: boolean
  onReady: () => void
  onSelectItem: (id: PPEItemId) => void
  onHoverItem: (id: PPEItemId | null) => void
}) {
  const { scene } = useGLTF(ppeViews[view].model)
  const invalidate = useThree((state) => state.invalidate)
  const groupRef = useRef<Group>(null)
  const sceneStateRef = useRef<{ meshes: IndexedMesh[]; itemCenters: Map<PPEItemId, Vector3> }>({
    meshes: [],
    itemCenters: new Map(),
  })
  const selectionRef = useRef({ selectedItemId, hoveredItemId, reducedMotion })
  const pulseRef = useRef({ active: false, startMs: 0, durationMs: 420 })

  const applyVisuals = useCallback((swell: number, pop: number) => {
    const { meshes, itemCenters } = sceneStateRef.current
    const { selectedItemId: currentSelected, hoveredItemId: currentHovered } = selectionRef.current
    for (const entry of meshes) {
      const isSelected = entry.itemId !== null && entry.itemId === currentSelected
      const isHovered = !isSelected && entry.itemId !== null && entry.itemId === currentHovered

      for (const saved of entry.materials) {
        if (!saved.hasEmissive) continue
        const std = saved.material as MeshStandardMaterial
        if (isSelected && entry.itemId) {
          const useLightGlow = DARK_ITEMS.has(entry.itemId)
          std.emissive.copy(useLightGlow ? HIGHLIGHT_DARK_EMISSIVE : HIGHLIGHT_LIGHT_EMISSIVE)
          std.emissiveIntensity = (useLightGlow ? 0.48 : 0.34) + swell * 0.24
        } else if (isHovered) {
          std.emissive.copy(HOVER_EMISSIVE)
          std.emissiveIntensity = 0.22
        } else {
          std.emissive.copy(saved.baseEmissive)
          std.emissiveIntensity = saved.baseEmissiveIntensity
        }
      }

      if (entry.itemId) {
        const center = itemCenters.get(entry.itemId)
        if (center) {
          const s = isSelected ? 1 + 0.075 * pop : isHovered ? 1.025 : 1
          const liftZ = isSelected ? 0.045 * pop : isHovered ? 0.015 : 0
          entry.mesh.scale.setScalar(s)
          entry.mesh.position.set(
            entry.basePosition.x + center.x * (1 - s),
            entry.basePosition.y + center.y * (1 - s),
            entry.basePosition.z + center.z * (1 - s) + liftZ,
          )
        }
      }
    }
  }, [])

  useEffect(() => {
    const group = groupRef.current
    if (!group) return
    const root = scene.clone(true)
    const indexed: IndexedMesh[] = []
    const itemBoxes = new Map<PPEItemId, { min: Vector3; max: Vector3 }>()

    root.traverse((obj: Object3D) => {
      if (!(obj instanceof Mesh)) return
      const itemId = getPPEItemForMeshName(obj.name)
      const sourceMaterials = Array.isArray(obj.material) ? obj.material : [obj.material]
      const saved = sourceMaterials.map(cloneMaterialWithSavedState)
      obj.material = Array.isArray(obj.material) ? saved.map((s) => s.material) : saved[0].material

      indexed.push({
        mesh: obj,
        itemId,
        basePosition: obj.position.clone(),
        materials: saved,
      })

      if (itemId && view === 'equipment') {
        obj.geometry.computeBoundingBox()
        const box = obj.geometry.boundingBox
        if (box) {
          const prev = itemBoxes.get(itemId)
          if (!prev) {
            itemBoxes.set(itemId, { min: box.min.clone(), max: box.max.clone() })
          } else {
            prev.min.min(box.min)
            prev.max.max(box.max)
          }
        }
      }
    })

    const centers = new Map<PPEItemId, Vector3>()
    for (const [id, bounds] of itemBoxes) {
      centers.set(id, bounds.min.clone().add(bounds.max).multiplyScalar(0.5))
    }

    group.add(root)
    sceneStateRef.current = { meshes: indexed, itemCenters: centers }
    const { selectedItemId: activeId, reducedMotion: reduce } = selectionRef.current
    if (activeId && !reduce) {
      pulseRef.current = { active: true, startMs: performance.now(), durationMs: 420 }
      applyVisuals(0, 0)
    } else {
      pulseRef.current.active = false
      applyVisuals(0, activeId ? 1 : 0)
    }
    invalidate()
    onReady()

    return () => {
      group.remove(root)
      for (const entry of indexed) {
        for (const saved of entry.materials) saved.material.dispose()
      }
      sceneStateRef.current = { meshes: [], itemCenters: new Map() }
    }
  }, [scene, view, onReady, invalidate, applyVisuals])

  useEffect(() => {
    const selectionChanged = selectionRef.current.selectedItemId !== selectedItemId
    selectionRef.current = { selectedItemId, hoveredItemId, reducedMotion }
    if (!selectedItemId || reducedMotion) {
      pulseRef.current.active = false
      applyVisuals(0, selectedItemId ? 1 : 0)
    } else if (selectionChanged) {
      pulseRef.current = { active: true, startMs: performance.now(), durationMs: 420 }
      applyVisuals(0, 0)
    } else if (!pulseRef.current.active) {
      applyVisuals(0, 1)
    }
    invalidate()
  }, [selectedItemId, hoveredItemId, reducedMotion, applyVisuals, invalidate])

  useFrame(() => {
    if (!pulseRef.current.active) return
    const elapsed = performance.now() - pulseRef.current.startMs
    const t = Math.min(1, Math.max(0, elapsed / pulseRef.current.durationMs))
    const ease = 1 - Math.pow(1 - t, 3)
    const swell = Math.sin(Math.PI * t)
    applyVisuals(swell, ease)
    if (t < 1) {
      invalidate()
    } else {
      pulseRef.current.active = false
      applyVisuals(0, 1)
    }
  })

  const handleClick = (event: ThreeEvent<MouseEvent>) => {
    if (event.delta > 6) return
    const itemId = getPPEItemForMeshName(event.object.name)
    if (!itemId) return
    event.stopPropagation()
    onSelectItem(itemId)
  }

  const handlePointerMove = (event: ThreeEvent<PointerEvent>) => {
    const itemId = getPPEItemForMeshName(event.object.name)
    if (!itemId) {
      onHoverItem(null)
      return
    }
    event.stopPropagation()
    onHoverItem(itemId)
  }

  return (
    <group
      ref={groupRef}
      onClick={handleClick}
      onPointerMove={handlePointerMove}
      onPointerOut={() => onHoverItem(null)}
    />
  )
}

function ViewControlsAndHotspots({
  view,
  ready,
  selectedItemId,
  command,
  focusRequest,
  reducedMotion,
  hotspotElementsRef,
}: {
  view: PPEView
  ready: boolean
  selectedItemId: PPEItemId | null
  command: PPEViewCommand
  focusRequest: { id: PPEItemId; revision: number } | null
  reducedMotion: boolean
  hotspotElementsRef: RefObject<Partial<Record<PPEItemId, HTMLButtonElement | null>>>
}) {
  const controls = useRef<ComponentRef<typeof OrbitControls>>(null)
  const invalidate = useThree((state) => state.invalidate)
  const camera = useThree((state) => state.camera)
  const size = useThree((state) => state.size)
  const scratch = useMemo(() => new Vector3(), [])
  const pinsReady = useRef(ready)
  const inspectedItem = useRef(selectedItemId)

  const focusAnimRef = useRef({
    active: false,
    startMs: 0,
    durationMs: 420,
    fromAzimuth: 0,
    toAzimuth: 0,
    fromTargetX: 0,
    toTargetX: 0,
    fromTargetY: 0.95,
    toTargetY: 0.95,
    fromDistance: 4.35,
    toDistance: 4.35,
  })

  const projectHotspots = useCallback(() => {
    const pins = hotspotElementsRef.current
    if (!pins || size.width <= 0 || size.height <= 0) return
    for (const hotspot of ppeHotspots) {
      const btn = pins[hotspot.id]
      if (!btn) continue
      const anchor = view === 'student' ? hotspot.studentAnchor : hotspot.equipmentAnchor
      scratch.set(anchor[0], anchor[1], anchor[2]).project(camera)
      const inFront = scratch.z >= -1 && scratch.z <= 1
      const rawX = (scratch.x * 0.5 + 0.5) * size.width
      const rawY = (-scratch.y * 0.5 + 0.5) * size.height
      const inFrame =
        (!inspectedItem.current || inspectedItem.current === hotspot.id) &&
        pinsReady.current &&
        inFront &&
        rawX >= 24 &&
        rawX <= size.width - 24 &&
        rawY >= 24 &&
        rawY <= size.height - 24
      const x = Math.max(24, Math.min(size.width - 24, rawX))
      const y = Math.max(24, Math.min(size.height - 24, rawY))
      btn.style.left = `${x.toFixed(1)}px`
      btn.style.top = `${y.toFixed(1)}px`
      btn.hidden = !inFrame
      btn.style.display = inFrame ? '' : 'none'
      btn.style.opacity = inFrame ? '1' : '0'
      btn.style.pointerEvents = inFrame ? 'auto' : 'none'
    }
  }, [hotspotElementsRef, view, camera, size.width, size.height, scratch])

  const frameItem = useCallback(
    (azimuth: number, targetX: number, targetY: number, distance: number) => {
      const current = controls.current
      if (!current) return
      const polar = current.getPolarAngle()
      current.target.set(targetX, targetY, 0)
      camera.position.set(
        targetX + distance * Math.sin(polar) * Math.sin(azimuth),
        targetY + distance * Math.cos(polar),
        distance * Math.sin(polar) * Math.cos(azimuth),
      )
      current.update()
    },
    [camera],
  )

  useEffect(() => {
    const current = controls.current
    if (!current) return
    focusAnimRef.current.active = false
    if (command.action === 'reset') {
      // OrbitControls saves its constructor's origin before React applies the target prop.
      current.target.set(0, 0.95, 0)
      camera.position.set(0, 1.1, 4.35)
    } else
      current.setAzimuthalAngle(
        current.getAzimuthalAngle() + ((command.action === 'left' ? -1 : 1) * Math.PI) / 6,
      )
    current.update()
    invalidate()
    projectHotspots()
  }, [command, invalidate, camera, projectHotspots])

  useEffect(() => {
    if (!focusRequest) {
      focusAnimRef.current.active = false
      return
    }
    const current = controls.current
    if (!current) return
    const hotspot = getPPEHotspot(focusRequest.id)
    const goal = view === 'student' ? hotspot.studentCamera : hotspot.equipmentCamera
    const fromAz = current.getAzimuthalAngle()
    const shortestDelta = Math.atan2(
      Math.sin(goal.azimuth - fromAz),
      Math.cos(goal.azimuth - fromAz),
    )

    if (reducedMotion) {
      focusAnimRef.current.active = false
      frameItem(goal.azimuth, goal.targetX, goal.targetY, goal.distance)
      invalidate()
      projectHotspots()
      return
    }

    focusAnimRef.current = {
      active: true,
      startMs: performance.now(),
      durationMs: 420,
      fromAzimuth: fromAz,
      toAzimuth: fromAz + shortestDelta,
      fromTargetX: current.target.x,
      toTargetX: goal.targetX,
      fromTargetY: current.target.y,
      toTargetY: goal.targetY,
      fromDistance: current.getDistance(),
      toDistance: goal.distance,
    }
    invalidate()
  }, [focusRequest, view, reducedMotion, invalidate, projectHotspots, frameItem])

  useLayoutEffect(() => {
    pinsReady.current = ready
    inspectedItem.current = selectedItemId
    projectHotspots()
  }, [projectHotspots, ready, selectedItemId, view, size.width, size.height])

  useFrame(() => {
    const anim = focusAnimRef.current
    const current = controls.current
    if (anim.active && current) {
      const elapsed = performance.now() - anim.startMs
      const t = Math.min(1, Math.max(0, elapsed / anim.durationMs))
      const ease = 1 - Math.pow(1 - t, 3)
      const targetY = anim.fromTargetY + (anim.toTargetY - anim.fromTargetY) * ease
      const targetX = anim.fromTargetX + (anim.toTargetX - anim.fromTargetX) * ease
      const distance = anim.fromDistance + (anim.toDistance - anim.fromDistance) * ease
      const az = anim.fromAzimuth + (anim.toAzimuth - anim.fromAzimuth) * ease
      frameItem(az, targetX, targetY, distance)
      if (t < 1) {
        invalidate()
      } else {
        anim.active = false
      }
    }
    projectHotspots()
  })

  return (
    <OrbitControls
      ref={controls}
      makeDefault
      target={[0, 0.95, 0]}
      enablePan={false}
      enableZoom={false}
      enableDamping={false}
      minPolarAngle={Math.PI / 2 - 0.32}
      maxPolarAngle={Math.PI / 2 + 0.15}
      onStart={() => {
        focusAnimRef.current.active = false
      }}
      onChange={projectHotspots}
    />
  )
}

/** One on-demand renderer shared by the two Safety views; no scientific state or lab scene imports. */
export default function PPECanvas({
  view,
  ready,
  command,
  focusRequest,
  active,
  selectedItemId,
  hoveredItemId,
  hotspotElementsRef,
  fallback,
  onReady,
  onUnavailable,
  onSelectItem,
  onHoverItem,
}: {
  view: PPEView
  ready: boolean
  command: PPEViewCommand
  focusRequest: { id: PPEItemId; revision: number } | null
  active: boolean
  selectedItemId: PPEItemId | null
  hoveredItemId: PPEItemId | null
  hotspotElementsRef: RefObject<Partial<Record<PPEItemId, HTMLButtonElement | null>>>
  fallback: ReactNode
  onReady: () => void
  onUnavailable: () => void
  onSelectItem: (id: PPEItemId) => void
  onHoverItem: (id: PPEItemId | null) => void
}) {
  const pageVisible = usePageVisibility()
  const reducedMotion = usePrefersReducedMotion()
  const [lost, setLost] = useState(false)
  const cleanup = useRef<(() => void) | null>(null)
  useEffect(() => () => cleanup.current?.(), [])
  useEffect(() => {
    if (lost) onUnavailable()
  }, [lost, onUnavailable])
  if (lost) return fallback
  return (
    <Canvas
      className={hoveredItemId ? 'h-full w-full cursor-pointer' : 'h-full w-full cursor-grab'}
      camera={{ position: [0, 1.1, 4.35], fov: 32, near: 0.1, far: 20 }}
      dpr={[1, 1.5]}
      frameloop={active && pageVisible ? 'demand' : 'never'}
      gl={{ antialias: true, alpha: false, powerPreference: 'low-power' }}
      role="img"
      aria-label={ppeViews[view].description}
      style={{ touchAction: 'pan-y' }}
      // R3F mounts this inside <canvas> even when WebGL works. Keep it side-effect free.
      fallback={fallback}
      onCreated={({ gl }) => {
        gl.setClearColor('#e8f1fa')
        const onLost = (event: Event) => {
          event.preventDefault()
          setLost(true)
        }
        gl.domElement.addEventListener('webglcontextlost', onLost)
        cleanup.current = () => gl.domElement.removeEventListener('webglcontextlost', onLost)
      }}
    >
      <ambientLight intensity={1.2} />
      <directionalLight position={[3, 5, 4]} intensity={2.1} />
      <directionalLight position={[-3, 2, -2]} intensity={1.0} />
      <Suspense fallback={null}>
        <PPEModel
          view={view}
          selectedItemId={selectedItemId}
          hoveredItemId={hoveredItemId}
          reducedMotion={reducedMotion}
          onReady={onReady}
          onSelectItem={onSelectItem}
          onHoverItem={onHoverItem}
        />
      </Suspense>
      <ViewControlsAndHotspots
        view={view}
        ready={ready}
        selectedItemId={selectedItemId}
        command={command}
        focusRequest={focusRequest}
        reducedMotion={reducedMotion}
        hotspotElementsRef={hotspotElementsRef}
      />
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.012, 0]}>
        <circleGeometry args={[0.68, 48]} />
        <meshStandardMaterial color="#cde1f2" roughness={1} />
      </mesh>
    </Canvas>
  )
}
