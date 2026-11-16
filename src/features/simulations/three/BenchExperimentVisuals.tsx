import { useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import { Quaternion, Vector3, type Mesh, type MeshBasicMaterial } from 'three'
import type { BenchAdapterSession } from '../state/benchAdapterSession'
import { useLabSceneStore } from '../state/useLabSceneStore'
import { BENCH_TOP } from './sceneConfig'

export function BenchExperimentVisuals({ session }: { session: BenchAdapterSession }) {
  return session.adapter.optics ? <OpticalBeam session={session} /> : null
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
