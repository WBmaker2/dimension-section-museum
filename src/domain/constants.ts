import type { NormalPreset, ShapeKind, Vec3 } from './types'

export const SHAPES: Array<{ id: ShapeKind; label: string; description: string }> = [
  { id: 'sphere', label: '구', description: '중심에서의 거리에 따라 원판 반지름이 달라집니다.' },
  { id: 'cube', label: '정육면체', description: '평면과 여섯 면의 교차점으로 다각형을 만듭니다.' },
  { id: 'cylinder', label: '원기둥', description: '축에 수직인 평면은 원 단면이 됩니다.' },
  { id: 'cone', label: '원뿔', description: '대표 수평 단면을 관찰합니다.' },
  { id: 'torus', label: '토러스', description: '고리형 입체에서 루프와 구멍을 구분합니다.' }
]

export const NORMALS: Record<NormalPreset, { label: string; vector: Vec3 }> = {
  horizontal: { label: '수평 · z축 법선', vector: { x: 0, y: 0, z: 1 } },
  vertical: { label: '수직 · y축 법선', vector: { x: 0, y: 1, z: 0 } },
  slanted: { label: '기울어진 면', vector: normalize({ x: 1, y: 1, z: 1 }) }
}

export const SHAPE_LABEL: Record<ShapeKind, string> = Object.fromEntries(SHAPES.map((shape) => [shape.id, shape.label])) as Record<ShapeKind, string>

export function normalize(v: Vec3): Vec3 {
  const length = Math.hypot(v.x, v.y, v.z) || 1
  return { x: v.x / length, y: v.y / length, z: v.z / length }
}
