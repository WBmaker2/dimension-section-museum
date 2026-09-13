import { describe, expect, it } from 'vitest'
import { calculateSection, createPlane } from './sectionEngine'

describe('V1-V8 기준 사례', () => {
  it('V1 구 중심은 반지름 1 원판 하나', () => { const result = calculateSection('sphere', createPlane('horizontal', 0)); expect(result.region).toBe('circle'); expect(result.area).toBeCloseTo(Math.PI); expect(result.surfaceLoops).toBe(1) })
  it('V2 구 접점은 면적 0인 한 점', () => { const result = calculateSection('sphere', createPlane('horizontal', 1)); expect(result.contact).toBe(true); expect(result.area).toBe(0); expect(result.region).toBe('point'); expect(result.surfaceLoops).toBe(0) })
  it('V3 정육면체 중심은 정확한 변 1 정사각형', () => { const result = calculateSection('cube', createPlane('horizontal', 0)); expect(result.region).toBe('square'); expect(result.area).toBe(1); expect(result.loops[0].points).toHaveLength(4) })
  it('V4 원기둥 축 수평은 원판', () => { const result = calculateSection('cylinder', createPlane('horizontal', 0)); expect(result.region).toBe('circle'); expect(result.area).toBeCloseTo(Math.PI) })
  it('V5 토러스 수평 내부는 환형 영역과 두 경계 루프', () => { const result = calculateSection('torus', createPlane('horizontal', 0)); expect(result.region).toBe('annulus'); expect(result.regionCount).toBe(1); expect(result.surfaceLoops).toBe(2); expect(result.area).toBeCloseTo(4 * Math.PI) })
  it('V6 토러스 접선은 R 원의 영면적 퇴화원', () => { const result = calculateSection('torus', createPlane('horizontal', 0.5)); expect(result.contact).toBe(true); expect(result.area).toBe(0); expect(result.loops[0].radius).toBe(2) })
  it('V7 토러스 수직은 두 원판', () => { const result = calculateSection('torus', createPlane('vertical', 0)); expect(result.region).toBe('two-disks'); expect(result.regionCount).toBe(2); expect(result.surfaceLoops).toBe(2) })
  it('V8 토러스 외부는 없음', () => { const result = calculateSection('torus', createPlane('horizontal', 0.75)); expect(result.region).toBe('none'); expect(result.surfaceLoops).toBe(0) })
  it('토러스 내부 높이 0.30은 q=0.40, 반지름 1.60과 2.40', () => { const result = calculateSection('torus', createPlane('horizontal', 0.3)); expect(result.loops[0].radius).toBeCloseTo(2.4); expect(result.loops[1].radius).toBeCloseTo(1.6); expect(result.area).toBeCloseTo(3.2 * Math.PI) })
})

describe('입력 경계', () => {
  it('거리는 0.01 단위와 범위로 고정한다', () => { expect(createPlane('horizontal', 0.126).offset).toBe(0.13); expect(createPlane('horizontal', 8).offset).toBe(2.5); expect(createPlane('horizontal', -8).offset).toBe(-2.5) })
  it('토러스 사선은 조용히 추측하지 않고 미지원으로 표시한다', () => { const result = calculateSection('torus', createPlane('slanted', 0)); expect(result.status).toBe('unsupported'); expect(result.limitations).toBeTruthy() })
  it('유한 원기둥은 높이 밖 수평면에서 없음, y=0 중심은 2x2 직사각형', () => { expect(calculateSection('cylinder', createPlane('horizontal', 1.01)).region).toBe('none'); const result = calculateSection('cylinder', createPlane('vertical', 0)); expect(result.region).toBe('polygon'); expect(result.area).toBe(4); expect(result.status).toBe('exact') })
  it('유한 원기둥 수직면 y=d는 폭 2sqrt(1-d²), 접선은 면적 0 선분', () => { const result = calculateSection('cylinder', createPlane('vertical', 0.6)); expect(result.loops[0].points).toEqual([[-0.8, -1], [0.8, -1], [0.8, 1], [-0.8, 1]]); expect(result.area).toBeCloseTo(3.2); const tangent = calculateSection('cylinder', createPlane('vertical', 1)); expect(tangent.region).toBe('line-segment'); expect(tangent.contact).toBe(true); expect(tangent.surfaceLoops).toBe(0); expect(tangent.loops[0].closed).toBe(false) })
  it('원기둥 사선 조건은 미지원으로 명시한다', () => { const result = calculateSection('cylinder', createPlane('slanted', 0)); expect(result.status).toBe('unsupported'); expect(result.limitations).toBeTruthy() })
  it('유한 원뿔은 z=-1 꼭짓점이 점이고 z=1에서 반지름 1', () => { const point = calculateSection('cone', createPlane('horizontal', -1)); expect(point.region).toBe('point'); expect(point.surfaceLoops).toBe(0); const base = calculateSection('cone', createPlane('horizontal', 1)); expect(base.loops[0].radius).toBe(1); expect(calculateSection('cone', createPlane('horizontal', 1.01)).region).toBe('none') })
})
