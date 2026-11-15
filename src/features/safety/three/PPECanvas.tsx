import { Canvas, useThree } from '@react-three/fiber'
import { OrbitControls, useGLTF } from '@react-three/drei'
import {
  Suspense,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ComponentRef,
  type ReactNode,
} from 'react'
import { usePageVisibility } from '@/hooks/usePageVisibility'
import { ppeViews, type PPEView, type PPEViewCommand } from '../data/ppeViewer'

function PPEModel({ view, onReady }: { view: PPEView; onReady: () => void }) {
  const { scene } = useGLTF(ppeViews[view].model)
  const instance = useMemo(() => scene.clone(true), [scene])
  useEffect(onReady, [onReady, scene])
  return <primitive object={instance} dispose={null} />
}

function ViewControls({ command }: { command: PPEViewCommand }) {
  const controls = useRef<ComponentRef<typeof OrbitControls>>(null)
  const invalidate = useThree((state) => state.invalidate)
  const camera = useThree((state) => state.camera)
  useEffect(() => {
    const current = controls.current
    if (!current) return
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
  }, [command, invalidate, camera])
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
    />
  )
}

/** One on-demand renderer shared by the two Safety views; no scientific state or lab scene imports. */
export default function PPECanvas({
  view,
  command,
  active,
  fallback,
  onReady,
  onUnavailable,
}: {
  view: PPEView
  command: PPEViewCommand
  active: boolean
  fallback: ReactNode
  onReady: () => void
  onUnavailable: () => void
}) {
  const pageVisible = usePageVisibility()
  const [lost, setLost] = useState(false)
  const cleanup = useRef<(() => void) | null>(null)
  useEffect(() => () => cleanup.current?.(), [])
  useEffect(() => {
    if (lost) onUnavailable()
  }, [lost, onUnavailable])
  if (lost) return fallback
  return (
    <Canvas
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
        <PPEModel view={view} onReady={onReady} />
      </Suspense>
      <ViewControls command={command} />
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.012, 0]}>
        <circleGeometry args={[0.68, 48]} />
        <meshStandardMaterial color="#cde1f2" roughness={1} />
      </mesh>
    </Canvas>
  )
}
