import type { LearningStage } from '../domain/types'

const steps: Array<{ id: LearningStage; label: string }> = [
  { id: 'predict', label: '예측' }, { id: 'calculate', label: '계산' }, { id: 'compare', label: '비교' }, { id: 'hint', label: '힌트' }, { id: 'explain', label: '설명' }, { id: 'transfer', label: '전이' }
]

export function LearningRail({ stage }: { stage: LearningStage }) {
  const current = steps.findIndex((step) => step.id === stage)
  return <div className="stage-rail" aria-label="학습 단계"><ol>{steps.map((step, index) => <li key={step.id} className={stage === step.id ? 'active' : current > index ? 'done' : ''}><span>{index + 1}</span>{step.label}</li>)}</ol></div>
}
