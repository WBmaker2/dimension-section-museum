export type ShapeKind = 'sphere' | 'cube' | 'cylinder' | 'cone' | 'torus'
export type NormalPreset = 'horizontal' | 'vertical' | 'slanted'
export type ViewMode = 'section' | 'projection'
export type LearningStage = 'predict' | 'calculate' | 'compare' | 'hint' | 'explain' | 'transfer'
export type RegionKind = 'circle' | 'square' | 'polygon' | 'ellipse' | 'annulus' | 'two-disks' | 'line-segment' | 'point' | 'degenerate-ring' | 'none' | 'unsupported'

export interface Vec3 { x: number; y: number; z: number }
export interface Plane { normal: Vec3; offset: number; preset: NormalPreset }
export interface SectionLoop { id: string; points: Array<[number, number]>; closed: boolean; radius?: number; center?: [number, number] }
export interface SectionResult {
  shape: ShapeKind
  plane: Plane
  region: RegionKind
  regionCount: number
  surfaceLoops: number
  loops: SectionLoop[]
  area: number | null
  contact: boolean
  status: 'exact' | 'approximate' | 'unsupported'
  label: string
  explanation: string
  limitations?: string
}
export interface Scenario { id: string; title: string; shape: ShapeKind; plane: Plane; prompt: string; hint: string; transfer: string }
export interface SessionRecord { id: string; scenarioId: string; shape: ShapeKind; prediction: string; observation: string; explanation: string; stage: LearningStage; createdAt: string }
