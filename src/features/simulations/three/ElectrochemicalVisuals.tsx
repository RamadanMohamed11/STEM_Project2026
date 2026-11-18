import { useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import { Vector3, type Group, type Mesh } from 'three'
import type { BenchAdapterSession } from '../state/benchAdapterSession'
import { useLabSceneStore } from '../state/useLabSceneStore'
import { BENCH_TOP } from './sceneConfig'

export function ElectrochemicalVisuals({ session }: { session: BenchAdapterSession }) {
  const cell = session.core.chemistry.electrochemicalCell!
  const electrodes = useRef<Group[]>([])
  const leads = useRef<Mesh[]>([])
  const bridge = useRef<Group>(null)
  const deposit = useRef<Mesh>(null)
  const vectors = useMemo(
    () => ({
      tip: new Vector3(),
      socket: new Vector3(),
      axis: new Vector3(),
      up: new Vector3(0, 1, 0),
    }),
    [],
  )
  useFrame(() => {
    const state = session.cellState()
    const positions = useLabSceneStore.getState().positions
    const zinc = positions[cell.zincId]
    const copper = positions[cell.copperId]
    const bridgePosition = positions[cell.bridgeId]
    const instrument = positions[session.adapter.electrochemical!.instrumentId]
    if (!state || !zinc || !copper || !bridgePosition || !instrument) return
    for (const [i, position] of [zinc, copper].entries()) {
      const electrode = electrodes.current[i]
      if (electrode) {
        electrode.visible = state.assembled
        electrode.position.set(position.x, BENCH_TOP + (state.immersed ? 0.4 : 0.82), position.z)
      }
      const lead = leads.current[i]
      if (!lead) continue
      const positive = state.swapped ? i === 0 : i === 1
      lead.visible = state.leadsConnected && state.assembled
      vectors.tip.set(position.x, (electrode?.position.y ?? BENCH_TOP) + 0.33, position.z)
      vectors.socket.set(instrument.x + (positive ? 0.09 : 0), BENCH_TOP + 0.1, instrument.z + 0.19)
      vectors.axis.subVectors(vectors.tip, vectors.socket)
      lead.position.copy(vectors.tip).add(vectors.socket).multiplyScalar(0.5)
      lead.scale.set(1, vectors.axis.length(), 1)
      lead.quaternion.setFromUnitVectors(vectors.up, vectors.axis.normalize())
      ;(lead.material as import('three').MeshStandardMaterial).color.set(
        positive ? '#dc554d' : '#101b23',
      )
    }
    if (bridge.current) {
      bridge.current.visible = state.bridgeSeated && state.assembled
      bridge.current.position.set((zinc.x + copper.x) / 2, BENCH_TOP + 0.5, (zinc.z + copper.z) / 2)
      bridge.current.rotation.y = -Math.atan2(copper.z - zinc.z, copper.x - zinc.x)
      bridge.current.scale.x = Math.hypot(copper.x - zinc.x, copper.z - zinc.z) / 1.4
    }
    if (deposit.current) {
      deposit.current.visible = state.depositMg > 0
      deposit.current.scale.setScalar(Math.min(1, Math.cbrt(state.depositMg / 0.2)))
    }
  })
  return (
    <group raycast={() => undefined}>
      {['#a6b3bc', '#c48a67'].map((color, index) => (
        <group key={color}>
          <group
            ref={(node) => {
              if (node) electrodes.current[index] = node
            }}
          >
            <mesh>
              <boxGeometry args={[0.077, 0.66, 0.033]} />
              <meshStandardMaterial color={color} metalness={0.6} roughness={0.4} />
            </mesh>
            {index === 1 && (
              <mesh ref={deposit} position={[0.01, -0.25, 0.025]}>
                <boxGeometry args={[0.086, 0.13, 0.03]} />
                <meshStandardMaterial color="#ac4e24" metalness={0.6} />
              </mesh>
            )}
          </group>
          <mesh
            ref={(node) => {
              if (node) leads.current[index] = node
            }}
            visible={false}
          >
            <cylinderGeometry args={[0.022, 0.022, 1, 10]} />
            <meshStandardMaterial />
          </mesh>
        </group>
      ))}
      <group ref={bridge} visible={false}>
        <mesh position={[0, 0.37, 0]} rotation={[0, 0, Math.PI / 2]}>
          <cylinderGeometry args={[0.045, 0.045, 1.4, 12]} />
          <meshStandardMaterial color="#bee2d4" roughness={0.25} />
        </mesh>
        {[-0.7, 0.7].map((x) => (
          <mesh key={x} position={[x, -0.02, 0]}>
            <cylinderGeometry args={[0.045, 0.045, 0.78, 12]} />
            <meshStandardMaterial color="#bee2d4" roughness={0.25} />
          </mesh>
        ))}
      </group>
    </group>
  )
}
