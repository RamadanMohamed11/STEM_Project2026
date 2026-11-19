import { useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import { Vector3, type Group, type Mesh } from 'three'
import type { BenchAdapterSession } from '../state/benchAdapterSession'
import { useLabSceneStore } from '../state/useLabSceneStore'
import { BENCH_TOP } from './sceneConfig'
import { usePrefersReducedMotion } from './effects/reaction/usePrefersReducedMotion'

export function ElectrochemicalVisuals({ session }: { session: BenchAdapterSession }) {
  const cell = session.core.chemistry.electrochemicalCell!
  const chloride = cell.kind === 'chloride'
  const reduceMotion = usePrefersReducedMotion()
  const electrodes = useRef<Group[]>([])
  const leads = useRef<Mesh[]>([])
  const bridge = useRef<Group>(null)
  const deposits = useRef<Mesh[]>([])
  const extraction = useRef<Group>(null)
  const bubbles = useRef<Group>(null)
  const vectors = useMemo(
    () => ({
      tip: new Vector3(),
      socket: new Vector3(),
      axis: new Vector3(),
      up: new Vector3(0, 1, 0),
    }),
    [],
  )
  useFrame(({ clock }) => {
    const state = session.cellState()
    const positions = useLabSceneStore.getState().positions
    const bath = cell.kind === 'chloride' ? positions[cell.vesselId] : null
    const left =
      cell.kind === 'daniell' ? positions[cell.zincId] : bath && { ...bath, x: bath.x - 0.085 }
    const right =
      cell.kind === 'daniell' ? positions[cell.copperId] : bath && { ...bath, x: bath.x + 0.085 }
    const instrument = positions[session.adapter.electrochemical!.instrumentId]
    if (!state || !left || !right || !instrument) return
    const positiveIndex = Number(chloride === state.swapped)
    for (const [i, position] of [left, right].entries()) {
      const electrode = electrodes.current[i]
      if (electrode) {
        electrode.visible = state.assembled
        electrode.position.set(position.x, BENCH_TOP + (state.immersed ? 0.4 : 0.82), position.z)
      }
      const lead = leads.current[i]
      if (!lead) continue
      const positive = i === positiveIndex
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
      const deposit = deposits.current[i]
      if (deposit) {
        const mass = chloride ? (i === 0 ? state.leftMg : state.rightMg) : state.depositMg
        deposit.visible = mass > 0
        deposit.scale.setScalar(Math.min(1, Math.cbrt(mass / 0.2)))
      }
    }
    if (bridge.current) {
      bridge.current.visible = state.bridgeSeated && state.assembled
      bridge.current.position.set((left.x + right.x) / 2, BENCH_TOP + 0.5, (left.z + right.z) / 2)
      bridge.current.rotation.y = -Math.atan2(right.z - left.z, right.x - left.x)
      bridge.current.scale.x = Math.hypot(right.x - left.x, right.z - left.z) / 1.4
    }
    if (bath && extraction.current) {
      extraction.current.visible = state.bridgeSeated && state.assembled
      extraction.current.position.set(bath.x, BENCH_TOP + 1.08, bath.z)
    }
    if (bubbles.current) {
      const anode = positiveIndex === 0 ? left : right
      bubbles.current.visible = state.running && state.ready && state.extractedMg > 0
      bubbles.current.position.set(anode.x, BENCH_TOP + 0.11, anode.z)
      bubbles.current.children.forEach((bubble, i) => {
        bubble.position.y = 0.19 * ((i / 4 + (reduceMotion ? 0 : clock.elapsedTime * 0.9)) % 1)
      })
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
              <meshStandardMaterial
                color={chloride ? '#353b43' : color}
                metalness={0.6}
                roughness={0.4}
              />
            </mesh>
            {(index === 1 || chloride) && (
              <mesh
                ref={(node) => {
                  if (node) deposits.current[index] = node
                }}
                position={[0.01, -0.25, 0.025]}
              >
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
      {chloride ? (
        <>
          <group ref={extraction} visible={false}>
            <mesh>
              <boxGeometry args={[0.62, 0.12, 0.5]} />
              <meshStandardMaterial color="#7fb3c3" transparent opacity={0.75} />
            </mesh>
          </group>
          <group ref={bubbles} visible={false}>
            {[0, 1, 2, 3].map((i) => (
              <mesh key={i} position={[i % 2 ? -0.015 : 0.013, 0, 0.03]}>
                <sphereGeometry args={[0.011, 8, 8]} />
                <meshStandardMaterial color="#e3f7ef" transparent opacity={0.76} />
              </mesh>
            ))}
          </group>
        </>
      ) : (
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
      )}
    </group>
  )
}
