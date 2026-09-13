import { lazy, Suspense } from 'react'
import type { SectionResult, ShapeKind } from '../domain/types'

const ThreeScene = lazy(() => import('../renderers/ThreeScene').then(({ ThreeScene: component }) => ({ default: component })))

interface LazyThreeSceneProps { shape: ShapeKind; result: SectionResult | null; cameraPreset: 'front' | 'top' | 'side'; onWebglFailure: () => void }

export function LazyThreeScene(props: LazyThreeSceneProps) {
  return <Suspense fallback={<div className="three-loading" role="status" aria-live="polite">3D 전시 화면을 불러오는 중입니다…</div>}><ThreeScene {...props} /></Suspense>
}
