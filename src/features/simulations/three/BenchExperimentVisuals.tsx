import { useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import { Quaternion, Vector3, type Mesh, type MeshBasicMaterial } from 'three'
import type { BenchAdapterSession } from '../state/benchAdapterSession'
import { useLabSceneStore } from '../state/useLabSceneStore'
import { useBenchLiquidsStore } from '../state/useBenchLiquidsStore'
import { getVesselFill } from './models/library/modelSpecs'
import { indicatorResult } from '../lib/indicators'
import { readPh, readVolumeMl } from '../engine/core/index'
import { usePrefersReducedMotion } from './effects/reaction/usePrefersReducedMotion'
import { BENCH_TOP } from './sceneConfig'
import { SceneLabel } from './SceneLabels'
import { readGasVolumeMl } from '../engine/core/gasCollection'
import { ElectrochemicalVisuals } from './ElectrochemicalVisuals'
import { OrganicAssayVisuals } from './OrganicAssayVisuals'

export function BenchExperimentVisuals({ session }: { session: BenchAdapterSession }) {
  return session.adapter.organicAssay ? (
    <OrganicAssayVisuals session={session} />
  ) : session.adapter.electrochemical ? (
    <ElectrochemicalVisuals session={session} />
  ) : session.adapter.precipitation ? (
    <PrecipitateVisuals session={session} />
  ) : session.adapter.kinetics ? (
    <GasSyringeVisuals session={session} />
  ) : session.adapter.ammonia ? (
    <AmmoniaVisual session={session} />
  ) : session.adapter.sodium ? (
    <SodiumVisual session={session} />
  ) : session.adapter.optics ? (
    <OpticalBeam session={session} />
  ) : session.adapter.conductivity ? (
    <CircuitVisual session={session} />
  ) : null
}

function PrecipitateVisuals({ session }: { session: BenchAdapterSession }) {
  const refs = useRef<Mesh[]>([])
  const ids = session.core.chemistry.containers
    .filter((c) => c.accepts.includes('solid'))
    .map((c) => c.id)
  useFrame(() => {
    const scene = useLabSceneStore.getState()
    ids.forEach((id, i) => {
      const m = refs.current[i],
        p = scene.positions[id],
        result = session.precipitateResult(id)
      if (!m) return
      m.visible = !!p && !!result && result.grams > 1e-7 && scene.placedIds.includes(id)
      if (!p || !result) return
      m.position.set(p.x, BENCH_TOP + 0.035, p.z)
      m.scale.set(1, Math.min(3, Math.cbrt(result.grams / 0.001)), 1)
      const material = m.material as import('three').MeshStandardMaterial
      material.color.set(['#ffffff', '#ffffff', '#50a5ec', '#84ac82', '#9c5433'][result.colorCode])
    })
  })
  return (
    <group raycast={() => undefined}>
      {ids.map((id, i) => (
        <mesh
          key={id}
          name={id + '-precipitate'}
          ref={(m) => {
            if (m) refs.current[i] = m
          }}
        >
          <sphereGeometry args={[0.075, 14, 8]} />
          <meshStandardMaterial roughness={0.9} />
        </mesh>
      ))}
    </group>
  )
}

function GasSyringeVisuals({ session }: { session: BenchAdapterSession }) {
  const k = session.adapter.kinetics!,
    ids = [k.controlSyringeId, k.catalysedSyringeId],
    pistons = useRef<Mesh[]>([]),
    rods = useRef<Mesh[]>([]),
    pipes = useRef<Mesh[]>([]),
    powder = useRef<Mesh>(null)
  const vectors = useMemo(
    () => ({ a: new Vector3(), b: new Vector3(), v: new Vector3(), up: new Vector3(0, 1, 0) }),
    [],
  )
  useFrame(() => {
    const b = useBenchLiquidsStore.getState(),
      s = useLabSceneStore.getState()
    ids.forEach((id, i) => {
      const p = s.positions[id],
        from = s.positions[i ? k.catalysedId : k.controlId],
        piston = pistons.current[i],
        rod = rods.current[i],
        pipe = pipes.current[i]
      if (!p || !from || !piston || !rod || !pipe) return
      const length = 0.75 * Math.min(1, readGasVolumeMl(session.core.chemistry, b.lab, id) / 100)
      piston.position.set(p.x - 0.37 + length, BENCH_TOP + 0.16, p.z)
      rod.position.set(p.x - 0.13 + length, BENCH_TOP + 0.16, p.z)
      pipe.visible = session.instrumentGasOutlets().length === 2
      vectors.a.set(from.x, BENCH_TOP + 1.0, from.z)
      vectors.b.set(p.x - 0.42, BENCH_TOP + 0.16, p.z)
      vectors.v.subVectors(vectors.b, vectors.a)
      pipe.position.copy(vectors.a).add(vectors.b).multiplyScalar(0.5)
      pipe.scale.set(1, vectors.v.length(), 1)
      pipe.quaternion.setFromUnitVectors(vectors.up, vectors.v.normalize())
    })
    const p = s.positions[k.catalysedId],
      g = b.lab.containers[k.catalysedId]?.contents[k.catalystId] ?? 0
    if (powder.current && p) {
      powder.current.visible = g > 0
      powder.current.position.set(p.x, BENCH_TOP + 0.055, p.z)
      powder.current.scale.setScalar(Math.cbrt(g / k.catalystG))
    }
  })
  return (
    <group raycast={() => undefined}>
      {ids.map((id, i) => (
        <group key={id}>
          <mesh
            ref={(m) => {
              if (m) pistons.current[i] = m
            }}
            name={id + '-piston'}
            rotation={[0, 0, Math.PI / 2]}
          >
            <cylinderGeometry args={[0.058, 0.058, 0.025, 18]} />
            <meshStandardMaterial color="#596a7d" />
          </mesh>
          <mesh
            ref={(m) => {
              if (m) rods.current[i] = m
            }}
            rotation={[0, 0, Math.PI / 2]}
          >
            <cylinderGeometry args={[0.012, 0.012, 0.48, 10]} />
            <meshStandardMaterial color="#d5e0e9" />
          </mesh>
          <mesh
            ref={(m) => {
              if (m) pipes.current[i] = m
            }}
          >
            <cylinderGeometry args={[0.01, 0.01, 1, 10]} />
            <meshBasicMaterial color="#b8d8e7" transparent opacity={0.65} />
          </mesh>
        </group>
      ))}
      <mesh ref={powder} visible={false}>
        <sphereGeometry args={[0.1, 12, 8]} />
        <meshStandardMaterial color="#222222" />
      </mesh>
    </group>
  )
}

function AmmoniaVisual({ session }: { session: BenchAdapterSession }) {
  const collector = useLabSceneStore((s) => s.positions[session.adapter.ammonia!.collectorId])
  const pipes = useRef<Mesh[]>([]),
    jet = useRef<Mesh>(null),
    pool = useRef<Mesh[]>([])
  const vectors = useMemo(
    () => ({
      a: new Vector3(),
      b: new Vector3(),
      direction: new Vector3(),
      up: new Vector3(0, 1, 0),
    }),
    [],
  )
  const reduced = usePrefersReducedMotion()
  const last = useRef({ volume: 0, time: 0 })
  useFrame(() => {
    const a = session.adapter.ammonia!,
      s = useLabSceneStore.getState(),
      b = useBenchLiquidsStore.getState(),
      g = session.ammoniaState()
    const gen = s.positions[a.generatorId],
      dry = s.positions[a.dryerId],
      flask = s.positions[a.collectorId],
      water = s.positions[a.reservoirId]
    if (!gen || !dry || !flask || !water) return
    const endpoints = [
      [
        [gen.x, 1.65, gen.z],
        [dry.x, 0.95, dry.z],
      ],
      [
        [dry.x, 0.95, dry.z],
        [flask.x, 0.2, flask.z],
      ],
      [
        [flask.x, 0.2, flask.z],
        [flask.x + 1.1, 0.55, flask.z - 0.5],
      ],
      [
        [water.x, 0.1, water.z],
        [flask.x, 0.2, flask.z],
      ],
      [
        [gen.x, 1.65, gen.z],
        [flask.x + 1.1, 0.55, flask.z - 0.5],
      ],
    ]
    endpoints.forEach(([from, to], i) => {
      const m = pipes.current[i]
      if (!m) return
      m.visible =
        i < 2
          ? g.phase === 'collecting'
          : i === 2
            ? g.extracting && g.phase === 'collecting'
            : i === 3
              ? g.phase === 'fountain'
              : g.extracting && (g.phase === 'isolated' || g.phase === 'fountain')
      vectors.a.set(from[0], BENCH_TOP + from[1], from[2])
      vectors.b.set(to[0], BENCH_TOP + to[1], to[2])
      vectors.direction.subVectors(vectors.b, vectors.a)
      m.position.copy(vectors.a).add(vectors.b).multiplyScalar(0.5)
      m.scale.set(1, vectors.direction.length(), 1)
      m.quaternion.setFromUnitVectors(vectors.up, vectors.direction.normalize())
    })
    const volume = readVolumeMl(session.core.chemistry, b.lab, a.collectorId),
      r = 0.285
    const fraction = Math.max(0, Math.min(1, volume / 250)),
      tint =
        indicatorResult(
          'phenolphthalein',
          readPh(session.core.chemistry, b.lab, a.collectorId) ?? 7,
        )?.color ?? '#cde1f2'
    let low = 0,
      high = 2 * r
    for (let i = 0; i < 16; i++) {
      const h = (low + high) / 2
      if ((h * h * (3 * r - h)) / (4 * r * r * r) < fraction) low = h
      else high = h
    }
    const level = (low + high) / 2
    pool.current.forEach((m, i) => {
      const bottom = (i * 2 * r) / 32,
        top = Math.min(level, ((i + 1) * 2 * r) / 32),
        height = Math.max(0, top - bottom),
        y = -r + (bottom + top) / 2
      m.visible = height > 0.00001
      m.position.set(flask.x, BENCH_TOP + 0.865 + y, flask.z)
      const radius = Math.sqrt(Math.max(0, r * r - y * y))
      m.scale.set(radius, height, radius)
      ;(m.material as MeshBasicMaterial).color.set(tint)
    })
    if (jet.current) {
      const moving = volume > last.current.volume + 0.0001 && b.lab.timeS > last.current.time
      jet.current.visible = g.phase === 'fountain' && g.triggered && moving && !reduced
      jet.current.position.set(flask.x, BENCH_TOP + 0.43, flask.z)
      jet.current.scale.set(1, Math.min(0.55, r + volume / 500), 1)
    }
    last.current = { volume, time: b.lab.timeS }
  })
  return (
    <group raycast={() => undefined}>
      {collector && (
        <group position={[collector.x + 1.1, BENCH_TOP + 0.55, collector.z - 0.5]}>
          <mesh>
            <boxGeometry args={[0.28, 0.2, 0.1]} />
            <meshStandardMaterial color="#38556b" />
          </mesh>
          <SceneLabel
            center
            position={[0, 0.24, 0]}
            zIndexRange={[19, 0]}
            style={{ pointerEvents: 'none' }}
          >
            <span className="hidden whitespace-nowrap rounded bg-[#0d1b2a]/90 px-2 py-1 text-xs text-white sm:block">
              Virtual Hood Outlet
            </span>
          </SceneLabel>
        </group>
      )}
      {[0, 1, 2, 3, 4].map((i) => (
        <mesh
          key={i}
          ref={(m) => {
            if (m) pipes.current[i] = m
          }}
          name={'ammonia-connected-path-' + i}
        >
          <cylinderGeometry args={[0.014, 0.014, 1, 10]} />
          <meshBasicMaterial color={i === 2 ? '#7694a8' : '#bee6ee'} transparent opacity={0.65} />
        </mesh>
      ))}
      {Array.from({ length: 32 }, (_, i) => (
        <mesh
          key={'water-' + i}
          ref={(m) => {
            if (m) pool.current[i] = m
          }}
          name={'fountain-water-slice-' + i}
          visible={false}
        >
          <cylinderGeometry args={[1, 1, 1, 24]} />
          <meshBasicMaterial color="#cde1f2" transparent opacity={0.65} />
        </mesh>
      ))}
      <mesh ref={jet} name="pressure-driven-water-jet" visible={false}>
        <cylinderGeometry args={[0.008, 0.015, 1, 10]} />
        <meshBasicMaterial color="#b9e2ff" transparent opacity={0.8} />
      </mesh>
    </group>
  )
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
