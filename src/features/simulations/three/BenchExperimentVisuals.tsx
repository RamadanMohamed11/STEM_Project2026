import { useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import { Quaternion, Vector3, type Mesh, type MeshBasicMaterial } from 'three'
import type { BenchAdapterSession } from '../state/benchAdapterSession'
import { useLabSceneStore } from '../state/useLabSceneStore'
import { useBenchLiquidsStore } from '../state/useBenchLiquidsStore'
import { getVesselFill } from './models/library/modelSpecs'
import { usePrefersReducedMotion } from './effects/reaction/usePrefersReducedMotion'
import { BENCH_TOP } from './sceneConfig'

export function BenchExperimentVisuals({ session }: { session: BenchAdapterSession }) {
  return session.adapter.sodium ? (
    <SodiumVisual session={session} />
  ) : session.adapter.optics ? (
    <OpticalBeam session={session} />
  ) : session.adapter.conductivity ? (
    <CircuitVisual session={session} />
  ) : null
}

function SodiumVisual({ session }: { session: BenchAdapterSession }) {
  const metal = useRef<Mesh>(null)
  const reduced = usePrefersReducedMotion()
  useFrame(() => {
    if (!metal.current) return
    const n = session.adapter.sodium!,
      b = useBenchLiquidsStore.getState(),
      s = useLabSceneStore.getState()
    const id = [n.vesselId, n.toolId, n.stockId].find(
        (id) => (b.lab.containers[id]?.contents['sodium-metal'] ?? 0) > 1e-9,
      ),
      p = id ? s.positions[id] : null
    metal.current.visible = !!p
    if (!id || !p) return
    const mass = b.lab.containers[id]?.contents['sodium-metal'] ?? 0,
      inWater = id === n.vesselId
    const moving = inWater && !reduced ? Math.min(0.12, Math.max(0, mass / n.grams) * 0.12) : 0
    metal.current.position.set(
      p.x + Math.sin(b.lab.timeS * 3) * moving,
      BENCH_TOP +
        (inWater
          ? (getVesselFill(id.split('~')[0])?.heightForVolume(
              b.lab.containers[id]?.contents.water ?? 0,
            ) ?? 0.5)
          : 0.05) +
        0.025,
      p.z + Math.cos(b.lab.timeS * 4) * moving,
    )
    metal.current.scale.setScalar(Math.cbrt(mass / n.grams))
  })
  return (
    <mesh ref={metal} name="finite-sodium-piece" raycast={() => undefined}>
      <sphereGeometry args={[0.04, 16, 12]} />
      <meshStandardMaterial color="#c2cbd6" metalness={0.7} roughness={0.25} />
    </mesh>
  )
}

function CircuitVisual({ session }: { session: BenchAdapterSession }) {
  const bulb = useRef<Mesh>(null),
    wire = useRef<Mesh>(null),
    material = useRef<MeshBasicMaterial>(null)
  useFrame(() => {
    const c = session.adapter.conductivity!,
      p = useLabSceneStore.getState().positions[c.apparatusId]
    if (!p || !bulb.current || !material.current || !wire.current) return
    bulb.current.position.set(p.x + 0.06, BENCH_TOP + 0.15, p.z - 0.08)
    material.current.color.set(session.conductivityResult()?.ready ? '#ffe08a' : '#293a4c')
    const intensity = session.conductivityResult()?.currentMa ?? 0
    material.current.color.multiplyScalar(intensity > 0 ? Math.min(1, 0.08 + intensity) : 0.4)
    wire.current.position.set(p.x + 0.22, BENCH_TOP + 0.1, p.z - 0.06)
    wire.current.visible = session.circuitState().connected
  })
  return (
    <group raycast={() => undefined}>
      <mesh ref={bulb} name="conductivity-live-bulb">
        <sphereGeometry args={[0.052, 14, 10]} />
        <meshBasicMaterial ref={material} />
      </mesh>
      <mesh ref={wire} name="conductivity-closed-wire" rotation={[0, 0, Math.PI / 2]}>
        <cylinderGeometry args={[0.006, 0.006, 0.28, 8]} />
        <meshBasicMaterial color="#52ba9e" />
      </mesh>
    </group>
  )
}

function OpticalBeam({ session }: { session: BenchAdapterSession }) {
  const guide = useRef<Mesh>(null),
    scatter = useRef<Mesh>(null)
  const material = useRef<MeshBasicMaterial>(null)
  const { a, b, direction, up, q } = useMemo(
    () => ({
      a: new Vector3(),
      b: new Vector3(),
      direction: new Vector3(),
      up: new Vector3(0, 1, 0),
      q: new Quaternion(),
    }),
    [],
  )
  useFrame(() => {
    const light = session.lightState(),
      positions = useLabSceneStore.getState().positions
    const from = positions[session.adapter.optics!.sourceId],
      to = positions[light.targetId]
    if (!guide.current || !scatter.current) return
    guide.current.visible = !!(light.on && from && to)
    scatter.current.visible = false
    if (!light.on || !from || !to) return
    a.set(from.x + 0.24, BENCH_TOP + 0.075, from.z)
    b.set(to.x, BENCH_TOP + (light.alignment === 'through' ? 0.075 : 0.8), to.z)
    direction.subVectors(b, a)
    guide.current.position.copy(a).add(b).multiplyScalar(0.5)
    guide.current.scale.set(0.004, direction.length(), 0.004)
    guide.current.quaternion.copy(q.setFromUnitVectors(up, direction.normalize()))
    const result = session.opticalResult(light.targetId)
    if (result?.illuminated) {
      scatter.current.visible = true
      scatter.current.position.copy(b)
      scatter.current.quaternion.copy(guide.current.quaternion)
      scatter.current.scale.set(0.018, 0.26, 0.018)
      if (material.current) material.current.opacity = result.contrast
    }
  })
  return (
    <group raycast={() => undefined}>
      <mesh name="bench-optical-guide" ref={guide} visible={false} renderOrder={8}>
        <cylinderGeometry args={[1, 1, 1, 8]} />
        <meshBasicMaterial color="#eedb91" transparent opacity={0.16} depthWrite={false} />
      </mesh>
      <mesh name="bench-optical-scatter" ref={scatter} visible={false} renderOrder={9}>
        <cylinderGeometry args={[1, 1, 1, 12]} />
        <meshBasicMaterial
          ref={material}
          color="#fff8cc"
          transparent
          opacity={0}
          depthWrite={false}
          depthTest={false}
        />
      </mesh>
    </group>
  )
}
