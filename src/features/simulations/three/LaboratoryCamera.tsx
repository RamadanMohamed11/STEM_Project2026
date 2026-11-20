import { TOUCH, Vector3 } from 'three'
import { useCallback, useEffect, useMemo, useRef } from 'react'
import { OrbitControls, PerspectiveCamera } from '@react-three/drei'
import { useThree } from '@react-three/fiber'
import { useLabSceneStore } from '@/features/simulations/state/useLabSceneStore'
import { useSaltSimulationStore } from '../state/useSaltSimulationStore'
import { DEFAULT_CAMERA_TARGET, LAB_CAMERA_FOV, cameraPositionForAspect } from './sceneConfig'
import { LAB_CAMERA_ADJUSTED } from '../lib/labTour'

export function LaboratoryCamera() {
  const controlsRef = useRef<React.ComponentRef<typeof OrbitControls>>(null)
  const orbitStart = useRef<Vector3 | null>(null)
  const cameraResetKey = useLabSceneStore((state) => state.cameraResetKey)
  const dragging = useLabSceneStore(
    (state) => state.draggingId !== null || state.pressedId !== null,
  )
  const transferring = useSaltSimulationStore((state) => state.transfer !== null)
  const placing = useLabSceneStore((state) => state.placement !== null)
  const size = useThree((state) => state.size)
  const aspect = size.height > 0 ? size.width / size.height : 16 / 9
  const defaultPosition = useMemo(() => cameraPositionForAspect(aspect), [aspect])
  const framedDistance = Math.hypot(
    defaultPosition[0] - DEFAULT_CAMERA_TARGET[0],
    defaultPosition[1] - DEFAULT_CAMERA_TARGET[1],
    defaultPosition[2] - DEFAULT_CAMERA_TARGET[2],
  )

  useEffect(() => {
    const controls = controlsRef.current
    if (!controls) return
    controls.object.position.set(...defaultPosition)
    controls.target.set(...DEFAULT_CAMERA_TARGET)
    controls.update()
    controls.saveState()
  }, [cameraResetKey, defaultPosition])

  // React may not commit before OrbitControls' native pointerdown handler.
  // Suspend synchronously when a grab starts, and restore on every exit path.
  useEffect(() => {
    const sync = () => {
      const state = useLabSceneStore.getState()
      if (controlsRef.current)
        controlsRef.current.enabled =
          !state.draggingId &&
          !state.pressedId &&
          !state.placement &&
          !useSaltSimulationStore.getState().transfer
    }
    sync()
    const unsubscribeScene = useLabSceneStore.subscribe(sync)
    const unsubscribeTransfer = useSaltSimulationStore.subscribe(sync)
    return () => {
      unsubscribeScene()
      unsubscribeTransfer()
    }
  }, [])

  useEffect(() => {
    const handleCommand = (event: Event) => {
      const controls = controlsRef.current
      if (!controls?.enabled) return
      const command = (event as CustomEvent<unknown>).detail
      const previousPosition = controls.object.position.clone()
      const offset = controls.object.position.clone().sub(controls.target)
      if (command === 'left' || command === 'right')
        offset.applyAxisAngle(new Vector3(0, 1, 0), command === 'left' ? 0.15 : -0.15)
      else if (command === 'zoom-in' || command === 'zoom-out')
        offset.multiplyScalar(command === 'zoom-in' ? 0.9 : 1.1)
      else return
      controls.object.position.copy(controls.target).add(offset)
      controls.update()
      if (previousPosition.distanceTo(controls.object.position) > 0.06)
        window.dispatchEvent(new Event(LAB_CAMERA_ADJUSTED))
    }
    window.addEventListener('lab-camera-command', handleCommand)
    return () => window.removeEventListener('lab-camera-command', handleCommand)
  }, [])

  const constrainTarget = useCallback(() => {
    const controls = controlsRef.current
    if (!controls) return
    const { target, object: camera } = controls
    const x = Math.max(-2.1, Math.min(2.1, target.x))
    const y = Math.max(0.64, Math.min(1.75, target.y))
    const z = Math.max(-1.15, Math.min(1.25, target.z))
    const deltaX = x - target.x
    const deltaY = y - target.y
    const deltaZ = z - target.z
    // Stay above the tallest apparatus and worktop, including when panned low.
    const floorCorrection = Math.max(0, 2.08 - camera.position.y)
    if (deltaX === 0 && deltaY === 0 && deltaZ === 0 && floorCorrection === 0) return

    // Preserve camera-to-target offset when panning reaches a bench boundary.
    // OrbitControls will update on its next frame; invoking update() here
    // recursively fires onChange and can cause camera jitter.
    target.set(x, y, z)
    camera.position.x += deltaX
    camera.position.y += deltaY + floorCorrection
    camera.position.z += deltaZ
  }, [])

  return (
    <>
      <PerspectiveCamera
        makeDefault
        position={defaultPosition}
        fov={LAB_CAMERA_FOV}
        near={0.075}
        far={65}
      />
      <OrbitControls
        ref={controlsRef}
        makeDefault
        target={[...DEFAULT_CAMERA_TARGET]}
        enabled={!dragging && !placing && !transferring}
        touches={{ ONE: TOUCH.ROTATE, TWO: TOUCH.DOLLY_ROTATE }}
        enableDamping
        dampingFactor={0.095}
        enablePan
        screenSpacePanning={false}
        rotateSpeed={0.65}
        panSpeed={0.7}
        zoomSpeed={0.7}
        enableZoom
        minDistance={2.95}
        maxDistance={Math.max(12.5, framedDistance * 1.7)}
        minPolarAngle={0.34}
        maxPolarAngle={1.36}
        minAzimuthAngle={-1.5}
        maxAzimuthAngle={1.5}
        onStart={() => {
          orbitStart.current = controlsRef.current?.object.position.clone() ?? null
        }}
        onChange={() => {
          constrainTarget()
          const position = controlsRef.current?.object.position
          if (position && orbitStart.current && orbitStart.current.distanceTo(position) > 0.06) {
            orbitStart.current = null
            window.dispatchEvent(new Event(LAB_CAMERA_ADJUSTED))
          }
        }}
        onEnd={() => {
          orbitStart.current = null
        }}
      />
    </>
  )
}
