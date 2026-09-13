import type { SectionResult } from '../domain/types'

interface SectionSvgProps { result: SectionResult | null; projection: boolean }

export function SectionSvg({ result, projection }: SectionSvgProps) {
  if (!result) return <div className="svg-empty" role="status">계산 후 평면 위 교집합을 표시합니다.</div>
  const scale = 65
  const toPoints = (points: Array<[number, number]>) => points.map(([x, y]) => `${210 + x * scale},${115 - y * scale}`).join(' ')
  return <svg className="section-svg" viewBox="0 0 420 230" role="img" aria-label={`${projection ? '외곽 투영' : '단면 영역'} ${result.label}`}>
    <line x1="210" y1="18" x2="210" y2="212" stroke="var(--border)" />
    <line x1="25" y1="115" x2="395" y2="115" stroke="var(--border)" />
    {result.region === 'none' && <text x="210" y="122" textAnchor="middle" fill="var(--muted)">교집합 없음</text>}
    {result.region === 'unsupported' && <text x="210" y="116" textAnchor="middle" fill="var(--muted)">정밀 컨투어 필요</text>}
    {result.region === 'annulus' && <><circle cx="210" cy="115" r={(result.loops[0]?.radius ?? 0) * scale} fill="var(--accent-soft)" stroke="var(--accent)" strokeWidth="3" /><circle cx="210" cy="115" r={(result.loops[1]?.radius ?? 0) * scale} fill="var(--surface)" stroke="var(--accent)" strokeWidth="3" /><text x="210" y="215" textAnchor="middle" fill="var(--muted)">영역 1 · 경계 루프 2</text></>}
    {result.region === 'two-disks' && result.loops.map((loop) => <circle key={loop.id} cx={210 + (loop.center?.[0] ?? 0) * 65} cy={115 - (loop.center?.[1] ?? 0) * 65} r={(loop.radius ?? 0.5) * 65} fill="var(--accent-soft)" stroke="var(--accent)" strokeWidth="3" />)}
    {result.region === 'point' && <><circle cx="210" cy="115" r="6" fill="var(--accent)" /><text x="210" y="212" textAnchor="middle" fill="var(--muted)">한 점 · 접하는 경계</text></>}
    {result.region === 'degenerate-ring' && <><circle cx="210" cy="115" r={(result.loops[0]?.radius ?? 0) * scale} fill="none" stroke="var(--accent)" strokeWidth="4" strokeDasharray="8 6" /><text x="210" y="212" textAnchor="middle" fill="var(--muted)">영면적 퇴화원 · 경계 1</text></>}
    {result.region === 'line-segment' && <><line x1="210" y1="50" x2="210" y2="180" stroke="var(--accent)" strokeWidth="6" /><text x="210" y="212" textAnchor="middle" fill="var(--muted)">면적 0 · 접촉 선분</text></>}
    {(result.region === 'circle' || result.region === 'ellipse') && result.loops[0] && <polygon points={toPoints(result.loops[0].points)} fill="var(--accent-soft)" stroke="var(--accent)" strokeWidth="3" />}
    {result.region === 'square' && result.loops[0] && <polygon points={toPoints(result.loops[0].points)} fill="var(--accent-soft)" stroke="var(--accent)" strokeWidth="3" />}
    {result.region === 'polygon' && result.loops[0] && <polygon points={toPoints(result.loops[0].points)} fill="var(--accent-soft)" stroke="var(--accent)" strokeWidth="3" />}
  </svg>
}
