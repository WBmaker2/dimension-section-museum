import type { SectionLoop, Vec3 } from '../domain/types'

export function circleLoop(radius: number, center: [number, number] = [0, 0], id = 'loop-1', count = 64): SectionLoop {
  const points: Array<[number, number]> = Array.from({ length: count }, (_, index) => {
    const angle = (index / count) * Math.PI * 2
    return [center[0] + radius * Math.cos(angle), center[1] + radius * Math.sin(angle)]
  })
  return { id, points, closed: true, radius, center }
}

export function rectangleLoop(width: number, height: number, id = 'surface-1'): SectionLoop {
  return { id, points: [[-width / 2, -height / 2], [width / 2, -height / 2], [width / 2, height / 2], [-width / 2, height / 2]], closed: true }
}

export function lineSegmentLoop(length: number, id = 'contact-1'): SectionLoop {
  return { id, points: [[0, -length / 2], [0, length / 2]], closed: false }
}

export function planeBasis(normal: Vec3): { e1: Vec3; e2: Vec3 } {
  const helper = Math.abs(normal.z) < 0.9 ? { x: 0, y: 0, z: 1 } : { x: 0, y: 1, z: 0 }
  const e1 = normalize(cross(helper, normal))
  return { e1, e2: cross(normal, e1) }
}

export function normalize(v: Vec3): Vec3 {
  const length = Math.hypot(v.x, v.y, v.z) || 1
  return { x: v.x / length, y: v.y / length, z: v.z / length }
}

function cross(a: Vec3, b: Vec3): Vec3 {
  return { x: a.y * b.z - a.z * b.y, y: a.z * b.x - a.x * b.z, z: a.x * b.y - a.y * b.x }
}

export function cubeSection(normal: Vec3, offset: number): SectionLoop | null {
  const vertices: Vec3[] = []
  const signs = [-0.5, 0.5]
  for (const x of signs) for (const y of signs) for (const z of signs) vertices.push({ x, y, z })
  const edges: Array<[number, number]> = []
  vertices.forEach((a, i) => vertices.forEach((b, j) => {
    if (j > i && Math.abs(a.x - b.x) + Math.abs(a.y - b.y) + Math.abs(a.z - b.z) === 1) edges.push([i, j])
  }))
  const points3: Vec3[] = []
  for (const [aIndex, bIndex] of edges) {
    const a = vertices[aIndex], b = vertices[bIndex]
    const da = dot(a, normal) - offset, db = dot(b, normal) - offset
    if (da === 0) points3.push(a)
    if (da * db < 0) {
      const t = da / (da - db)
      points3.push({ x: a.x + (b.x - a.x) * t, y: a.y + (b.y - a.y) * t, z: a.z + (b.z - a.z) * t })
    }
  }
  if (points3.length < 3) return null
  const { e1, e2 } = planeBasis(normal)
  const center = points3.reduce((sum, p) => ({ x: sum.x + p.x, y: sum.y + p.y, z: sum.z + p.z }), { x: 0, y: 0, z: 0 })
  center.x /= points3.length; center.y /= points3.length; center.z /= points3.length
  const points = points3.map((p) => [dot(sub(p, center), e1), dot(sub(p, center), e2)] as [number, number])
  points.sort((a, b) => Math.atan2(a[1], a[0]) - Math.atan2(b[1], b[0]))
  return { id: 'surface-1', points, closed: true }
}

function dot(a: Vec3, b: Vec3) { return a.x * b.x + a.y * b.y + a.z * b.z }
function sub(a: Vec3, b: Vec3): Vec3 { return { x: a.x - b.x, y: a.y - b.y, z: a.z - b.z } }
