import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { NORMALS, SHAPES, SHAPE_LABEL } from './domain/constants'
import type { LearningStage, NormalPreset, SectionResult, SessionRecord, ShapeKind, ViewMode } from './domain/types'
import { calculateSection, createPlane, roundOffset } from './engine/sectionEngine'
import { SCENARIOS, scenarioFor } from './scenarios/sectionTasks'
import { SectionSvg } from './renderers/SectionSvg'
import { LazyThreeScene as ThreeScene } from './components/LazyThreeScene'
import { LearningRail } from './components/LearningRail'
import './styles/app.css'

const museumImage = `${import.meta.env.BASE_URL}assets/museum-gallery-v1.webp`

export default function App() {
  const [shape, setShape] = useState<ShapeKind>('sphere')
  const [normal, setNormal] = useState<NormalPreset>('horizontal')
  const [offset, setOffset] = useState(0)
  const [mode, setMode] = useState<ViewMode>('section')
  const [stage, setStage] = useState<LearningStage>('predict')
  const [prediction, setPrediction] = useState('')
  const [observation, setObservation] = useState('')
  const [explanation, setExplanation] = useState('')
  const [result, setResult] = useState<SectionResult | null>(null)
  const [records, setRecords] = useState<SessionRecord[]>([])
  const [hintVisible, setHintVisible] = useState(false)
  const [cameraPreset, setCameraPreset] = useState<'front' | 'top' | 'side'>('front')
  const [fallback, setFallback] = useState(false)
  const [manualFallback, setManualFallback] = useState(false)
  const [historyOpen, setHistoryOpen] = useState(false)
  const [validationError, setValidationError] = useState('')
  const historyTriggerRef = useRef<HTMLButtonElement>(null)
  const closeHistoryRef = useRef<HTMLButtonElement>(null)
  const historyWasOpen = useRef(false)
  const predictionRef = useRef<HTMLTextAreaElement>(null)
  const observationRef = useRef<HTMLTextAreaElement>(null)
  const explanationRef = useRef<HTMLTextAreaElement>(null)
  const [announcement, setAnnouncement] = useState('예측을 적은 뒤 단면 계산을 시작하세요.')
  const scenario = useMemo(() => scenarioFor(shape), [shape])
  const effectiveFallback = fallback || manualFallback
  const onWebglFailure = useCallback(() => { setFallback(true); setAnnouncement('WebGL을 사용할 수 없어 SVG 대체 화면으로 전환했습니다.') }, [])
  useEffect(() => {
    if (historyOpen) { closeHistoryRef.current?.focus(); historyWasOpen.current = true }
    else if (historyWasOpen.current) { historyTriggerRef.current?.focus(); historyWasOpen.current = false }
  }, [historyOpen])
  useEffect(() => {
    if (!historyOpen) return
    const handleKeyDown = (event: KeyboardEvent) => { if (event.key === 'Escape') setHistoryOpen(false) }
    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [historyOpen])
  useEffect(() => {
    predictionRef.current = document.getElementById('prediction') as HTMLTextAreaElement | null
    observationRef.current = document.getElementById('observation') as HTMLTextAreaElement | null
    explanationRef.current = document.getElementById('explanation') as HTMLTextAreaElement | null
  })

  const selectShape = (next: ShapeKind) => { setShape(next); const nextScenario = scenarioFor(next); setOffset(nextScenario.plane.offset); setNormal(nextScenario.plane.preset); setResult(null); setPrediction(''); setObservation(''); setExplanation(''); setValidationError(''); setStage('predict'); setHintVisible(false); setAnnouncement(`${SHAPE_LABEL[next]} 전시를 선택했습니다. 먼저 예측을 기록하세요.`) }
  const adjustOffset = (value: number) => setOffset(roundOffset(value))
  const calculate = () => {
    if (!prediction.trim()) { setValidationError('계산 전에 예측을 한 문장 이상 적어 주세요.'); setAnnouncement('예측이 필요합니다.'); setStage('predict'); window.requestAnimationFrame(() => predictionRef.current?.focus()); return }
    setValidationError('')
    const calculated = calculateSection(shape, createPlane(normal, offset)); setResult(calculated); setStage('compare'); setHintVisible(false); setAnnouncement('계산이 끝났습니다. 예측과 관찰을 비교해 보세요.')
  }
  const showHint = () => { setHintVisible(true); setStage('hint'); setAnnouncement('힌트를 열었습니다. 조건을 다시 읽고 관찰을 수정해 보세요.') }
  const saveRecord = () => {
    if (!result || !observation.trim() || !explanation.trim()) { setValidationError('관찰과 설명을 모두 적은 뒤 기록해 주세요.'); setAnnouncement('기록에 필요한 문장을 채워 주세요.'); setStage('explain'); window.requestAnimationFrame(() => (observation.trim() ? explanationRef.current : observationRef.current)?.focus()); return }
    setValidationError('')
    const record: SessionRecord = { id: crypto.randomUUID(), scenarioId: scenario.id, shape, prediction: prediction.trim(), observation: observation.trim(), explanation: explanation.trim(), stage: 'transfer', createdAt: new Date().toLocaleTimeString('ko-KR', { hour: '2-digit', minute: '2-digit' }) }
    setRecords((current) => [record, ...current]); setStage('transfer'); setAnnouncement('설명을 세션 기록에 남겼습니다. 전이 과제로 새 조건을 적용해 보세요.')
  }
  const resetPrediction = () => { setPrediction(''); setObservation(''); setExplanation(''); setResult(null); setStage('predict'); setAnnouncement('새 예측을 시작합니다.') }

  return <>
    <header className="topbar"><div className="container nav-inner"><a className="brand" href="#top" aria-label="단면 박물관 처음으로">단면 박물관 <span>EXHIBIT 07</span></a><nav><a href="#workbench">전시 작업대</a><a href="#records">큐레이터 기록</a><button ref={historyTriggerRef} className="text-button" onClick={() => setHistoryOpen(true)}>업데이트 내역</button></nav></div></header>
    <main id="top">
      <section className="hero container" data-od-id="hero"><div><p className="eyebrow">SPATIAL GEOMETRY · 3D MVP</p><h1>입체를 자르면,<br /><em>무엇이 보일까요?</em></h1><p className="lead">평면의 위치와 법선 방향을 바꾸며 입체와 평면의 교집합을 예측하고 관찰합니다. 단면 영역과 표면 경계 루프를 분리해 기록해 보세요.</p></div><div className="hero-image"><img src={museumImage} alt="" /><div className="image-caption">맥락 이미지 · 계산 근거 아님</div></div></section>
      <section className="section" id="workbench"><div className="container"><div className="section-head"><div><p className="eyebrow">01 · WORKBENCH</p><h2>전시 작업대</h2></div><p className="status" role="status" aria-live="polite">{announcement}</p></div><LearningRail stage={stage} />{validationError && <div className="validation-error" role="alert">{validationError}</div>}<div className="workbench-grid"><div className="card scene-card"><div className="scene-meta"><span className="tag">{SHAPE_LABEL[shape]}</span><span className="mono">n = ({normalVector(normal)}) · d = {offset.toFixed(2)}</span></div>{effectiveFallback ? <div className="fallback-wrap"><SectionSvg result={result} projection={mode === 'projection'} /><span className="fallback-label">SVG 대체 관찰 화면</span></div> : <ThreeScene shape={shape} result={result} cameraPreset={cameraPreset} onWebglFailure={onWebglFailure} />}<p className="scene-label">{mode === 'section' ? '단면 영역 + 표면 경계 루프' : '외곽 투영 · 시점 의존 관찰'}</p><div className="scene-actions"><button className="chip" aria-pressed={effectiveFallback} onClick={() => setManualFallback((value) => !value)}>{effectiveFallback ? '3D 관찰로 돌아가기' : 'SVG 대체 화면 보기'}</button><div className="camera-preset" aria-label="카메라 시점"><span className="mono">시점</span>{(['front', 'top', 'side'] as const).map((preset) => <button key={preset} className="chip" aria-pressed={cameraPreset === preset} onClick={() => setCameraPreset(preset)}>{preset === 'front' ? '사선' : preset === 'top' ? '위' : '옆'}</button>)}</div></div></div><div className="card controls-card"><fieldset><legend>① 도형 선택</legend><div className="choice-row">{SHAPES.map((item) => <button key={item.id} className="choice" aria-pressed={shape === item.id} onClick={() => selectShape(item.id)}>{item.label}</button>)}</div></fieldset><fieldset><legend>② 평면 거리 <span className="mono">d · 중심 기준</span></legend><div className="range-row"><input type="range" min="-2.5" max="2.5" step="0.01" value={offset} onChange={(event) => adjustOffset(Number(event.target.value))} aria-label="평면 거리 d" /><input className="number-input" type="number" min="-2.5" max="2.5" step="0.01" value={offset.toFixed(2)} onChange={(event) => adjustOffset(Number(event.target.value))} aria-label="평면 거리 d 수치" /></div><p className="help">키보드 ↑↓ 또는 Home/End · 0.01 단위</p></fieldset><fieldset><legend>③ 법선 프리셋</legend><div className="choice-row">{(Object.keys(NORMALS) as NormalPreset[]).map((preset) => <button key={preset} className="choice" aria-pressed={normal === preset} onClick={() => { setNormal(preset); setAnnouncement(`${NORMALS[preset].label} 법선을 선택했습니다.`) }}>{NORMALS[preset].label}</button>)}</div></fieldset><fieldset><legend>④ 관찰 모드</legend><div className="toggle-row">{(['section', 'projection'] as ViewMode[]).map((item) => <button key={item} aria-pressed={mode === item} onClick={() => setMode(item)}>{item === 'section' ? '단면 영역' : '외곽 투영'}</button>)}</div></fieldset><div className="prediction-box"><label htmlFor="prediction">계산 전 예측 <span>필수</span></label><textarea id="prediction" value={prediction} onChange={(event) => { setPrediction(event.target.value); setValidationError('') }} placeholder={scenario.prompt} rows={3} /></div><button className={`primary-button${stage === 'predict' || stage === 'hint' ? ' gi-pulse' : ''}`} onClick={calculate}>단면 계산 <span aria-hidden="true">→</span></button></div></div></div></section>
      <section className="section" id="results" data-od-id="results"><div className="container"><div className="section-head"><div><p className="eyebrow">02 · EVIDENCE</p><h2>계산 결과</h2></div><span className="small-label">{result?.status === 'unsupported' ? '조건 의존 · 미지원' : '엔진 계산 · 시각화 분리'}</span></div><div className="results-grid"><div className="card result-card"><div className="result-head"><h3>{result?.label ?? '예측을 계산 결과와 비교하세요'}</h3>{result && <span className={`status-tag ${result.status}`}>{result.status === 'exact' ? '해석식 확인' : result.status === 'approximate' ? '대표 모식' : '미지원'}</span>}</div><p className="result-explain">{result?.explanation ?? '예측을 입력하면 단면 영역과 표면 경계 루프를 함께 표시합니다.'}</p><SectionSvg result={result} projection={mode === 'projection'} /><div className="metrics"><Metric value={result ? (result.area === null ? '—' : result.area.toFixed(2)) : '—'} label="영역 면적" /><Metric value={result ? `${result.regionCount}개` : '—'} label="입체 단면 영역" /><Metric value={result ? `${result.surfaceLoops}개` : '—'} label="표면 경계 루프" /><Metric value={result ? (result.contact ? '예' : '아니오') : '—'} label="접점" /></div></div><div className="card compare-card"><h3>예측 ↔ 관찰</h3><p className="help">첫 결과에는 점수 대신 차이를 읽는 질문을 사용합니다.</p><div className="field"><label htmlFor="observation">계산 후 관찰 <span>필수</span></label><textarea id="observation" value={observation} onChange={(event) => { setObservation(event.target.value); setValidationError('') }} placeholder="영역 수와 경계 루프 수를 적어 보세요." rows={3} /></div>{result && <div className="feedback" role="status"><strong>{prediction.trim() && observation.trim() ? '관찰을 기록했습니다.' : '관찰을 한 문장으로 남겨 보세요.'}</strong><span>단면 영역과 표면 교선은 서로 다른 결과입니다.</span></div>}<button className="secondary-button" onClick={showHint} disabled={!result}>힌트 열기</button>{hintVisible && <div className="hint" role="note"><strong>힌트 · 법선 → 거리 → 경계</strong><p>{scenario.hint}</p></div>}<div className="field"><label htmlFor="explanation">근거 설명 <span>필수</span></label><textarea id="explanation" value={explanation} onChange={(event) => { setExplanation(event.target.value); setValidationError('') }} placeholder="왜 이런 교집합과 루프가 생겼는지 설명해 보세요." rows={3} /></div><button className={`primary-button${stage === 'compare' || stage === 'explain' ? ' gi-pulse' : ''}`} onClick={saveRecord} disabled={!result}>설명 기록하고 전이하기 <span aria-hidden="true">→</span></button></div></div></div></section>
      <section className="section" id="records" data-od-id="records"><div className="container"><div className="section-head"><div><p className="eyebrow">03 · CURATOR LOG</p><h2>큐레이터 기록</h2></div><span className="small-label">현재 세션만 · {records.length}개</span></div><div className="records-grid"><div className="card transfer-card"><span className="tag">04 · TRANSFER</span><h3>새 조건에 적용하기</h3><p>{stage === 'transfer' ? scenario.transfer : '설명 기록이 끝나면 다른 조건을 적용하는 전이 과제가 열립니다.'}</p><button className="secondary-button" onClick={() => { setOffset(roundOffset(offset + 0.25)); setResult(null); setStage('predict'); setPrediction(''); setObservation(''); setExplanation(''); setAnnouncement('새 조건을 적용합니다. 다시 예측해 보세요.') }}>새 조건으로 다시 시작</button><button className="text-button" onClick={resetPrediction}>현재 전시 초기화</button></div><div className="card session-card"><h3>이번 세션</h3>{records.length === 0 ? <p className="help">아직 기록이 없습니다. 예측·관찰·설명을 남겨 보세요.</p> : <div className="record-list">{records.map((record) => <article key={record.id}><strong>{record.scenarioId} · {SHAPE_LABEL[record.shape]}</strong><span className="mono">{record.createdAt}</span><p><b>예측</b> {record.prediction}</p><p><b>관찰</b> {record.observation}</p><p><b>설명</b> {record.explanation}</p></article>)}</div>}</div></div></div></section>
      <section className="future-section"><div className="container future-card"><div><p className="eyebrow">05 · NEXT DIMENSION</p><h2>4D 후속 제안</h2></div><div><span className="status-tag">미구현 · 알고리즘 제안</span><p>R⁴ 공과 초평면의 교집합, 4D marching simplex, 별도 투영 검증은 후속 연구 범위입니다. 현재 전시의 계산 결과나 학습 정답으로 사용하지 않습니다.</p></div></div></section>
    </main>
    <footer><div className="container"><span>단면 박물관 · 2026.09.13 제작</span><span>교육용 3D 단면 MVP · 영구 저장·음성 기능 없음</span></div></footer>
    {historyOpen && <div className="modal-backdrop" role="presentation" onMouseDown={(event) => { if (event.currentTarget === event.target) setHistoryOpen(false) }}><div className="modal" role="dialog" aria-modal="true" aria-labelledby="history-title"><div className="result-head"><h2 id="history-title">업데이트 내역</h2><button ref={closeHistoryRef} className="text-button" onClick={() => setHistoryOpen(false)}>닫기</button></div><ol><li><b>2026.09.13</b> · React + TypeScript + Vite 구조 전환</li><li><b>2026.09.13</b> · 독립 V1~V8 단면 엔진과 테스트 추가</li><li><b>2026.09.13</b> · 3D 관찰·SVG 대체·단계형 학습 흐름 추가</li></ol></div></div>}
  </>
}

function Metric({ value, label }: { value: string; label: string }) { return <div className="metric"><strong>{value}</strong><span>{label}</span></div> }
function normalVector(preset: NormalPreset) { const v = NORMALS[preset].vector; return `${v.x.toFixed(2)}, ${v.y.toFixed(2)}, ${v.z.toFixed(2)}` }
export { SCENARIOS }
