import { useEffect, useRef } from 'react'
import * as THREE from 'three'
import type { SectionResult, ShapeKind } from '../domain/types'

interface ThreeSceneProps { shape: ShapeKind; result: SectionResult | null; cameraPreset: 'front' | 'top' | 'side'; onWebglFailure: () => void }

export function ThreeScene({ shape, result, cameraPreset, onWebglFailure }: ThreeSceneProps) {
  const hostRef = useRef<HTMLDivElement>(null)
  useEffect(() => {
    const host = hostRef.current
    if (!host) return
    let renderer: THREE.WebGLRenderer
    try { renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true }) } catch { onWebglFailure(); return }
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2)); renderer.setClearColor(0xf7fbfa, 0)
    host.replaceChildren(renderer.domElement); renderer.domElement.setAttribute('aria-label', '선택한 입체와 절단 평면 3차원 관찰 화면')
    const scene = new THREE.Scene(); const camera = new THREE.PerspectiveCamera(34, 1, 0.1, 100); camera.position.set(4.5, 3.5, 5.5)
    const light = new THREE.HemisphereLight(0xffffff, 0xd7eeeb, 2); scene.add(light)
    const group = new THREE.Group(); scene.add(group)
    const material = new THREE.MeshStandardMaterial({ color: 0x2aa7a3, transparent: true, opacity: 0.58, roughness: 0.55, side: THREE.DoubleSide })
    let geometry: THREE.BufferGeometry
    if (shape === 'sphere') geometry = new THREE.SphereGeometry(1, 32, 20)
    else if (shape === 'cube') geometry = new THREE.BoxGeometry(1, 1, 1)
    else if (shape === 'cylinder') geometry = new THREE.CylinderGeometry(1, 1, 2, 32)
    else if (shape === 'cone') geometry = new THREE.ConeGeometry(1, 2, 32)
    else geometry = new THREE.TorusGeometry(2, 0.5, 18, 48)
    if (shape === 'cylinder' || shape === 'cone') geometry.rotateX(-Math.PI / 2)
    group.add(new THREE.Mesh(geometry, material))
    if (result && result.plane.preset !== 'slanted') {
      const plane = new THREE.Mesh(new THREE.PlaneGeometry(4.8, 4.8), new THREE.MeshBasicMaterial({ color: 0x1b9b96, transparent: true, opacity: 0.14, side: THREE.DoubleSide }))
      if (result.plane.preset === 'vertical') plane.rotation.x = Math.PI / 2
      if (result.plane.preset === 'horizontal') plane.position.z = result.plane.offset
      if (result.plane.preset === 'vertical') plane.position.y = result.plane.offset
      group.add(plane)
    }
    const resize = () => { const width = host.clientWidth || 540; const height = Math.max(270, host.clientHeight || 360); renderer.setSize(width, height, false); camera.aspect = width / height; camera.updateProjectionMatrix() }
    const frame = () => { if (cameraPreset === 'top') camera.position.set(0, 5.5, 0.01); else if (cameraPreset === 'side') camera.position.set(5.5, 0.2, 0.01); else camera.position.set(4.5, 3.5, 5.5); camera.lookAt(0, 0, 0); renderer.render(scene, camera) }
    const observer = new ResizeObserver(() => { resize(); frame() }); observer.observe(host); resize(); frame()
    return () => { observer.disconnect(); renderer.dispose(); geometry.dispose(); host.replaceChildren() }
  }, [shape, result, cameraPreset, onWebglFailure])
  return <div className="three-scene" ref={hostRef} aria-live="polite" />
}
