import { NORMALS } from '../domain/constants'
import type { NormalPreset, Plane, SectionResult, ShapeKind } from '../domain/types'
import { circleLoop, cubeSection, lineSegmentLoop, rectangleLoop } from './geometry'

const EPSILON = 1e-9
const torusR = 2
const torusr = 0.5

export function createPlane(preset: NormalPreset, offset = 0): Plane {
  return { preset, normal: NORMALS[preset].vector, offset: roundOffset(offset) }
}

export function calculateSection(shape: ShapeKind, plane: Plane): SectionResult {
  const d = Math.abs(plane.offset)
  if (shape === 'sphere') return sphereSection(plane, d)
  if (shape === 'cube') return cubeResult(plane)
  if (shape === 'cylinder') return cylinderSection(plane)
  if (shape === 'cone') return coneSection(plane)
  return torusSection(plane, d)
}

function sphereSection(plane: Plane, d: number): SectionResult {
  if (d > 1 + EPSILON) return base('sphere', plane, 'none', 0, 0, [], 0, false, 'exact', '교집합 없음', '|d|가 반지름보다 커서 평면과 구가 만나지 않습니다.')
  if (Math.abs(d - 1) < EPSILON) return base('sphere', plane, 'point', 1, 0, [], 0, true, 'exact', '구 접점 · 한 점', '평면이 구에 접하므로 교집합은 정확히 한 점입니다.')
  const radius = Math.sqrt(Math.max(0, 1 - d * d))
  return base('sphere', plane, 'circle', 1, 1, [circleLoop(radius)], Math.PI * radius * radius, false, 'exact', '구 단면 · 원판', `중심에서 ${d.toFixed(2)}만큼 떨어진 평면의 원판입니다.`)
}

function cubeResult(plane: Plane): SectionResult {
  const loop = cubeSection(plane.normal, plane.offset)
  if (!loop) return base('cube', plane, 'none', 0, 0, [], 0, false, 'exact', '정육면체 · 교집합 없음', '평면이 정육면체 밖에 있습니다.')
  const isCenter = plane.preset === 'horizontal' && Math.abs(plane.offset) < EPSILON
  return base('cube', plane, isCenter ? 'square' : 'polygon', 1, 1, [loop], isCenter ? 1 : null, false, isCenter ? 'exact' : 'approximate', isCenter ? '정육면체 중심 단면 · 정확한 정사각형' : '정육면체 · 평면 다각형', isCenter ? 'V3 기준 사례: 변 길이 1인 정사각형입니다.' : '여섯 면과의 교차점을 평면 좌표로 정렬한 다각형입니다.', isCenter ? undefined : '면적 수치의 일반식은 이 MVP에서 표시하지 않습니다.')
}

function cylinderSection(plane: Plane): SectionResult {
  if (plane.preset === 'horizontal') {
    if (Math.abs(plane.offset) > 1 + EPSILON) return base('cylinder', plane, 'none', 0, 0, [], 0, false, 'exact', '원기둥 외부 · 교집합 없음', '|z|>1이면 유한 원기둥 높이 밖입니다.')
    return base('cylinder', plane, 'circle', 1, 1, [circleLoop(1)], Math.PI, false, 'exact', '원기둥 축 수평 단면 · 원판', '축에 수직인 평면은 반지름 1인 원판을 만듭니다.')
  }
  if (plane.preset === 'vertical' && Math.abs(plane.offset) < EPSILON) return base('cylinder', plane, 'polygon', 1, 1, [rectangleLoop(2, 2)], 4, false, 'exact', '원기둥 수직 중심 단면 · 직사각형', 'y=0 평면은 폭 2, 높이 2인 직사각형입니다.')
  if (plane.preset === 'vertical') {
    const distance = Math.abs(plane.offset)
    if (distance > 1 + EPSILON) return base('cylinder', plane, 'none', 0, 0, [], 0, false, 'exact', '원기둥 외부 · 교집합 없음', '|d|>1이면 원기둥의 원형 단면 밖입니다.')
    if (Math.abs(distance - 1) < EPSILON) return base('cylinder', plane, 'line-segment', 1, 0, [lineSegmentLoop(2)], 0, true, 'exact', '원기둥 수직 접촉 · 선분', 'y=±1에서 폭이 0이 되고 높이 2인 선분으로 접촉합니다.')
    const width = 2 * Math.sqrt(1 - distance * distance)
    return base('cylinder', plane, 'polygon', 1, 1, [rectangleLoop(width, 2)], width * 2, false, 'exact', '원기둥 수직 단면 · 직사각형', `y=d에서 폭 ${width.toFixed(2)}, 높이 2인 직사각형입니다.`)
  }
  return base('cylinder', plane, 'unsupported', 0, 0, [], null, false, 'unsupported', '원기둥 · 사선 조건', '기울어진 평면은 정밀 컨투어 계산이 필요합니다.', '대표 타원으로 추측하지 않습니다.')
}

function coneSection(plane: Plane): SectionResult {
  if (plane.preset !== 'horizontal') return base('cone', plane, 'unsupported', 0, 0, [], null, false, 'unsupported', '원뿔 · 조건 의존', '기울어진 원뿔 단면은 밑면 직선과 옆면 호를 함께 계산해야 합니다.', 'MVP에서는 수평 대표 단면만 정밀 표시합니다.')
  const z = plane.offset
  if (z < -1 - EPSILON || z > 1 + EPSILON) return base('cone', plane, 'none', 0, 0, [], 0, false, 'exact', '원뿔 외부 · 교집합 없음', 'z가 유한 원뿔의 높이 범위 [-1, 1] 밖입니다.')
  const radius = Math.max(0, Math.min(1, (z + 1) / 2))
  if (radius < EPSILON) return base('cone', plane, 'point', 1, 0, [], 0, true, 'exact', '원뿔 꼭짓점 · 한 점', 'z=-1에서 평면과 원뿔은 꼭짓점 한 점에서 만납니다.')
  return base('cone', plane, 'circle', 1, 1, [circleLoop(radius)], Math.PI * radius * radius, false, 'exact', '원뿔 수평 단면 · 원판', '반지름은 z에 따라 (z+1)/2로 선형 변화합니다.')
}

function torusSection(plane: Plane, d: number): SectionResult {
  if (plane.preset === 'vertical' && Math.abs(plane.offset) < EPSILON) {
    const loops = [circleLoop(torusr, [-torusR, 0], 'surface-1'), circleLoop(torusr, [torusR, 0], 'surface-2')]
    return base('torus', plane, 'two-disks', 2, 2, loops, 2 * Math.PI * torusr * torusr, false, 'exact', '토러스 수직 단면 · 두 원판', 'y=0 평면은 중심 x=−R, x=+R에서 두 원판을 만듭니다.')
  }
  if (plane.preset !== 'horizontal') return base('torus', plane, 'unsupported', 0, 0, [], null, false, 'unsupported', '토러스 · 사선 조건', '이 조건은 정밀 컨투어 계산이 필요합니다.', '대표 해석식이 없는 조건은 추측하지 않습니다.')
  if (d > torusr + EPSILON) return base('torus', plane, 'none', 0, 0, [], 0, false, 'exact', '토러스 외부 · 교집합 없음', '|z|>r이므로 평면이 고리형 입체와 만나지 않습니다.')
  if (Math.abs(d - torusr) < EPSILON) return base('torus', plane, 'degenerate-ring', 0, 1, [circleLoop(torusR)], 0, true, 'exact', '토러스 접하는 높이 · 영면적 퇴화원', '|z|=r에서 반지름 R인 원으로 퇴화합니다. 면적만 0입니다.')
  const tubeRadius = Math.sqrt(Math.max(0, torusr * torusr - d * d))
  const outer = circleLoop(torusR + tubeRadius)
  const inner = circleLoop(torusR - tubeRadius, [0, 0], 'surface-2')
  const area = Math.PI * ((torusR + tubeRadius) ** 2 - (torusR - tubeRadius) ** 2)
  return base('torus', plane, 'annulus', 1, 2, [outer, inner], area, false, 'exact', '토러스 수평 내부 · 환형 영역', `튜브 단면 반지름 q=${tubeRadius.toFixed(2)}를 반영한 환형 영역입니다.`)
}

function base(shape: ShapeKind, plane: Plane, region: SectionResult['region'], regionCount: number, surfaceLoops: number, loops: SectionResult['loops'], area: number | null, contact: boolean, status: SectionResult['status'], label: string, explanation: string, limitations?: string): SectionResult {
  return { shape, plane, region, regionCount, surfaceLoops, loops, area, contact, status, label, explanation, limitations }
}

export function roundOffset(value: number): number {
  if (!Number.isFinite(value)) return 0
  return Math.max(-2.5, Math.min(2.5, Math.round(value * 100) / 100))
}
