import { useEffect, useMemo } from 'react'
import { Vector2 } from 'three'
import { GlassVesselShell } from '../GlassVesselShell'
import { SurfaceLabel } from '../SurfaceLabel'
import { ProfiledVesselContents, LayeredVesselContents, type VesselLayers } from '../VesselContents'
import { VesselMarkings } from '../VesselMarkings'
import {
  buildPartGeometry,
  glassShellProfile,
  GLASS_SEGMENTS,
  type MaterialKey,
  type ModelPart,
} from './parts'
import { getLibraryModel, getVesselFill } from './modelSpecs'

interface MaterialLook {
  color: string
  metalness?: number
  roughness?: number
  opacity?: number
  emissive?: string
  emissiveIntensity?: number
}

/** Our own neutral palette; no textures or downloaded assets. */
const LOOKS: Readonly<Record<MaterialKey, MaterialLook>> = {
  glassSolid: { color: '#e8f1fa', roughness: 0.08, opacity: 0.42 },
  amberGlass: { color: '#a5672a', roughness: 0.12, opacity: 0.6 },
  steel: { color: '#b9c1c6', metalness: 0.85, roughness: 0.3 },
  castIron: { color: '#2f3a44', metalness: 0.45, roughness: 0.62 },
  brass: { color: '#c8a24b', metalness: 0.8, roughness: 0.34 },
  aluminium: { color: '#d3d8dc', metalness: 0.75, roughness: 0.32 },
  rubber: { color: '#26292d', roughness: 0.92 },
  rubberRed: { color: '#a9432f', roughness: 0.8 },
  plasticWhite: { color: '#e8f1fa', roughness: 0.5, opacity: 0.94 },
  plasticBlue: { color: '#1b3a6b', roughness: 0.45 },
  plasticDark: { color: '#0d1b2a', roughness: 0.55 },
  plasticYellow: { color: '#e2b324', roughness: 0.5 },
  ceramic: { color: '#ffffff', roughness: 0.22 },
  wood: { color: '#b98a55', roughness: 0.82 },
  paper: { color: '#ffffff', roughness: 0.95 },
  graphite: { color: '#2b2d31', metalness: 0.3, roughness: 0.6 },
  acrylic: { color: '#e8f1fa', roughness: 0.1, opacity: 0.3 },
  cobalt: { color: '#2342b0', roughness: 0.15, opacity: 0.78 },
  copper: { color: '#b8693a', metalness: 0.8, roughness: 0.35 },
  cork: { color: '#a8794a', roughness: 0.95 },
  display: { color: '#cde1f2', roughness: 0.4, emissive: '#1b3a6b', emissiveIntensity: 0.25 },
  wireRed: { color: '#c0392b', roughness: 0.55 },
  wireBlack: { color: '#1f2124', roughness: 0.55 },
  spirit: { color: '#cde1f2', roughness: 0.1, opacity: 0.3 },
  thermoLiquid: { color: '#d0342c', roughness: 0.3 },
  pellets: { color: '#ffffff', roughness: 0.6 },
  gauze: { color: '#6b8cae', metalness: 0.6, roughness: 0.5, opacity: 0.75 },
  sandpaper: { color: '#4b4640', roughness: 1 },
  lamp: {
    color: '#fff4c4',
    roughness: 0.15,
    opacity: 0.75,
    emissive: '#ffe08a',
    emissiveIntensity: 0.15,
  },
  gasCylinder: { color: '#3d7a5a', metalness: 0.4, roughness: 0.45 },
}

const SELECTED_EMISSIVE = '#3d5a80'

function SolidPart({
  part,
  selected,
}: {
  part: Extract<ModelPart, { material: MaterialKey }>
  selected: boolean
}) {
  const geometry = useMemo(() => buildPartGeometry(part), [part])
  useEffect(() => () => geometry.dispose(), [geometry])
  const look = LOOKS[part.material]
  const transparent = look.opacity !== undefined
  return (
    <mesh
      geometry={geometry}
      position={part.at}
      rotation={part.rot}
      castShadow={!transparent}
      receiveShadow
      renderOrder={transparent ? 5 : 0}
    >
      <meshStandardMaterial
        color={part.color ?? look.color}
        metalness={look.metalness ?? 0}
        roughness={look.roughness ?? 0.5}
        transparent={transparent}
        opacity={look.opacity ?? 1}
        depthWrite={!transparent}
        emissive={selected ? SELECTED_EMISSIVE : (look.emissive ?? '#000000')}
        emissiveIntensity={selected ? 0.08 : (look.emissiveIntensity ?? 0)}
      />
    </mesh>
  )
}

function GlassPart({
  part,
  selected,
  children,
}: {
  part: Extract<ModelPart, { kind: 'glass' }>
  selected: boolean
  children?: React.ReactNode
}) {
  const profile = useMemo(
    () => glassShellProfile(part).shell.map(([r, y]) => new Vector2(r, y)),
    [part],
  )
  return (
    <group position={part.at} rotation={part.rot}>
      {children}
      <GlassVesselShell
        profile={profile}
        segments={part.segments ?? GLASS_SEGMENTS}
        selected={selected}
        tint={part.tint}
      />
    </group>
  )
}

interface LibraryModelProps {
  instrumentDisplay?: readonly string[]
  layers?: VesselLayers
  id: string
  selected: boolean
  /** Liquid in the vessel (mL). Defaults to the spec's static display contents, if any. */
  volumeMl?: number
  liquidColor?: string
  stopcockOpen?: boolean
  lidOpen?: boolean
  solidG?: number
}

/** Renders any L4 library model from its declarative spec. */
export function LibraryModel({
  id,
  selected,
  volumeMl,
  liquidColor,
  stopcockOpen = false,
  lidOpen = false,
  solidG = 0,
  layers,
  instrumentDisplay,
}: LibraryModelProps) {
  const spec = getLibraryModel(id)
  if (!spec) return null
  const fill = getVesselFill(id)
  const volume = volumeMl ?? spec.vessel?.contents?.volumeMl ?? 0
  const color = liquidColor ?? spec.vessel?.contents?.color

  return (
    <group name={`library-model-${id}`}>
      {id === 'platinum-wire' && solidG > 0 && (
        <mesh position={[0.23, 0.012, 0]}>
          <sphereGeometry args={[0.008, 8, 6]} />
          <meshStandardMaterial color={color ?? 'white'} />
        </mesh>
      )}
      {id === 'burette' && fill && (
        <VesselMarkings
          reverse
          capacityMl={50}
          stepMl={0.1}
          labelEveryMl={10}
          bottomY={1.01 + fill.floorY}
          maxHeight={fill.nominalY - fill.floorY}
          radiusBottom={0.043}
          radiusTop={0.043}
          textHeight={0.025}
        />
      )}
      {['naoh-solid-portion', 'ammonium-nitrate-portion', 'watch-glass'].includes(id) &&
        Array.from({
          length: Math.max(0, Math.min(20, Math.ceil(solidG * (id === 'watch-glass' ? 1000 : 5)))),
        }).map((_, i) => (
          <mesh
            key={'grain' + i}
            position={[
              ((i % 4) - 1.5) * 0.052,
              0.04 + Math.floor(i / 12) * 0.045,
              ((Math.floor(i / 4) % 3) - 1) * 0.055,
            ]}
          >
            <boxGeometry args={[0.035, 0.03, 0.035]} />
            <meshStandardMaterial color={color ?? 'white'} roughness={0.9} />
          </mesh>
        ))}
      {id === 'calorimeter' && lidOpen && volume > 0 && (
        <mesh
          position={[0, 0.03 + 0.42 * Math.min(1, volume / 250), 0]}
          rotation={[-Math.PI / 2, 0, 0]}
        >
          <circleGeometry args={[0.18, 24]} />
          <meshStandardMaterial color={color ?? '#cde1f2'} transparent opacity={0.7} />
        </mesh>
      )}
      {spec.parts.map((part, index) => {
        switch (part.kind) {
          case 'glass':
            return (
              <GlassPart key={index} part={part} selected={selected}>
                {fill &&
                  spec.vessel?.part === index &&
                  volume > 0 &&
                  (layers ? (
                    <LayeredVesselContents fill={fill} layers={layers} />
                  ) : (
                    <ProfiledVesselContents volumeMl={volume} fill={fill} color={color} />
                  ))}
              </GlassPart>
            )
          case 'label':
            return (
              <group key={index} position={part.at} rotation={part.rot}>
                <SurfaceLabel
                  lines={
                    instrumentDisplay && (id === 'voltmeter' || id === 'dc-power-supply')
                      ? [instrumentDisplay[index - (id === 'voltmeter' ? 2 : 1)] ?? '']
                      : part.lines
                  }
                  width={part.width}
                  height={part.height}
                  radius={part.radius}
                  color={part.color}
                  background={part.background}
                />
              </group>
            )
          case 'graduations':
            return (
              <group key={index} position={part.at} rotation={part.rot}>
                <VesselMarkings
                  capacityMl={part.capacityMl}
                  stepMl={part.stepMl}
                  labelEveryMl={part.labelEveryMl}
                  bottomY={part.bottomY}
                  maxHeight={part.maxHeight}
                  radiusBottom={part.radiusBottom}
                  radiusTop={part.radiusTop}
                />
              </group>
            )
          default:
            if (id === 'calorimeter' && index === 1)
              return (
                <group key={index} position={lidOpen ? [0.6, -0.46, 0] : [0, 0, 0]}>
                  <SolidPart part={part} selected={selected} />
                </group>
              )
            if (id === 'burette' && index === 6)
              return (
                <group
                  key={index}
                  position={[0, 0.97, 0]}
                  rotation={[0, 0, stopcockOpen ? Math.PI / 2 : 0]}
                >
                  <SolidPart part={{ ...part, at: [0, 0, 0] }} selected={selected} />
                </group>
              )
            return <SolidPart key={index} part={part} selected={selected} />
        }
      })}
    </group>
  )
}
