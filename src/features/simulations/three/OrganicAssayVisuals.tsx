import { useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import { Quaternion, Vector3, type Group, type Mesh, type MeshStandardMaterial } from 'three'
import type { BenchAdapterSession } from '../state/benchAdapterSession'
import { useLabSceneStore } from '../state/useLabSceneStore'
import { BENCH_TOP } from './sceneConfig'

export function OrganicAssayVisuals({ session }: { session: BenchAdapterSession }) {
  const config = session.adapter.organicAssay!
  const heater = useRef<Mesh>(null)
  const drySample = useRef<Mesh>(null)
  const wetSample = useRef<Mesh>(null)
  const lines = useRef<Group>(null)
  const routes = useMemo(() => {
    const positions = session.adapter.initialLayout.positions
    const point = (id: string, height: number, offset = 0) =>
      new Vector3(positions[id].x + offset, BENCH_TOP + height, positions[id].z)
    const start = point(config.generatorId, 0.52, 0.45)
    const dry = point(config.dryerId, 0.9)
    const wet = point(config.receiverId, 0.9)
    return [
      [start, point(config.dryerId, 0.9, -0.28)],
      [point(config.dryerId, 0.9, -0.28), dry],
      [dry, point(config.dryerId, 1.03, 0.24)],
      [point(config.dryerId, 1.03, 0.24), wet],
      [wet, point(config.receiverId, 0.16)],
    ].map(([a, b]) => ({
      position: a.clone().lerp(b, 0.5),
      rotation: new Quaternion().setFromUnitVectors(
        new Vector3(0, 1, 0),
        b.clone().sub(a).normalize(),
      ),
      length: a.distanceTo(b),
    }))
  }, [config, session])
  useFrame(() => {
    const assay = session.assayState()
    const p = useLabSceneStore.getState()
    const gen = p.positions[config.generatorId]
    const dry = p.positions[config.dryerId]
    const wet = p.positions[config.receiverId]
    if (!assay || !gen || !dry || !wet) return
    if (lines.current) lines.current.visible = assay.connected
    if (heater.current) {
      heater.current.position.set(gen.x - 0.14, BENCH_TOP + 0.29, gen.z)
      const mat = heater.current.material as MeshStandardMaterial
      mat.emissiveIntensity = assay.heating ? 0.95 : assay.hot ? 0.22 : 0
    }
    if (drySample.current) {
      drySample.current.position.set(dry.x, BENCH_TOP + 0.055, dry.z)
      const mat = drySample.current.material as MeshStandardMaterial
      mat.color.set(assay.moistureG >= 0.003 ? '#4386c7' : '#f5f1e9')
    }
    if (wetSample.current) {
      wetSample.current.visible = assay.carbonateG > 0.00001
      wetSample.current.position.set(wet.x, BENCH_TOP + 0.16, wet.z)
      const mat = wetSample.current.material as MeshStandardMaterial
      mat.opacity = 0.67 * Math.min(1, assay.carbonateG / 0.008)
    }
  })
  return (
    <group raycast={() => undefined}>
      <mesh ref={heater}>
        <boxGeometry args={[0.53, 0.34, 0.33]} />
        <meshStandardMaterial color="#354454" emissive="#e16d29" emissiveIntensity={0} />
      </mesh>
      <mesh ref={drySample}>
        <sphereGeometry args={[0.069, 18, 12]} />
        <meshStandardMaterial color="#f5f1e9" roughness={0.9} />
      </mesh>
      <mesh ref={wetSample} visible={false}>
        <cylinderGeometry args={[0.075, 0.067, 0.22, 24]} />
        <meshStandardMaterial color="#f4f2ed" transparent opacity={0.5} depthWrite={false} />
      </mesh>
      <group ref={lines} visible={false}>
        {routes.map((route, index) => (
          <mesh key={index} position={route.position} quaternion={route.rotation}>
            <cylinderGeometry args={[0.025, 0.025, route.length, 12]} />
            <meshStandardMaterial color="#92c2ce" roughness={0.25} />
          </mesh>
        ))}
      </group>
    </group>
  )
}
