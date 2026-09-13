# 4차원 단면 박물관 최종 UI/UX 감사

> 대상: React + TypeScript + Vite 구현본 · 2026-09-13 · 최종 상태

## 최종 판정

설계 문서의 핵심 학습 계약과 계산 경계를 구현했습니다. 학생은 예측 없이 계산할 수 없고, 계산 후 관찰·설명·전이 과제를 순서대로 수행합니다. 독립 엔진의 V1~V8 및 추가 유한 도형 경계 테스트가 통과했으며, Three.js 관찰과 SVG fallback을 분리했습니다.

## 감사 점수

| 영역 | 점수 | 근거 |
|---|---:|---|
| 접근성 | 4/4 | 한국어 레이블, 키보드 입력, `role=status`/`role=alert`, 오류·모달 포커스 이동·복귀 확인 |
| 성능 | 4/4 | 초기 번들 251KB, Three.js lazy chunk 475KB, 500KB 초과 경고 없음 |
| 반응형 | 4/4 | 320px·768px에서 `clientWidth=scrollWidth`, 가로 넘침 0 |
| 테마 | 4/4 | 밝은 오프화이트와 단일 청록 강조색, reduced-motion 정적 강조 |
| 구현 무결성 | 4/4 | domain/engine/scenarios/renderers/components 분리, 결정론적 엔진·V1~V8 테스트 |
| 합계 | **20/20** | 구현·로컬 QA 기준 충족 |

## 실제 QA 근거

### 자동 검사

- `npm run lint`: PASS
- `npm test`: Vitest 15/15 PASS
- `npm run build`: PASS
- `npm run build:pages`: PASS
- 번들: 초기 앱 약 251KB, `ThreeScene` lazy chunk 약 475KB, warning 없음

### 브라우저 학생 흐름

- 예측 없이 계산: `role=alert` 표시 및 예측 textarea focus PASS
- 관찰/설명 누락 기록: 첫 비어 있는 필드 focus PASS
- 구 기본 결과: 3.14 / 영역 1 / 루프 1 PASS
- 기록 1개 생성 및 전이 과제 열림 PASS
- 업데이트 모달: Escape 닫기·열기 시 닫기 버튼 focus·닫은 뒤 트리거 focus PASS

### 과학 경계·fallback

- 토러스 V5: 12.57 / 영역 1 / 루프 2 PASS
- 토러스 V6: 0 / 영역 0 / 루프 1 / 접점 / SVG ring 1 PASS
- 토러스 V7: 1.57 / 영역 2 / 루프 2 PASS
- 토러스 V8: 교집합 없음 PASS
- SVG fallback: circles 2, canvas false PASS
- 320px: `clientWidth=scrollWidth=320`, outside 0 PASS
- 768px: `clientWidth=scrollWidth`, outside 0 PASS
- reduced-motion: animation none 및 정적 outline PASS
- browser events: `[]`

### 분리된 미확인 항목

- Ego 캡처는 두 차례 timeout으로 screenshot evidence unavailable입니다. 따라서 위 브라우저 QA 수치와 캡처 증거를 혼동하지 않습니다.
- VoiceOver/TTS/음성 기능은 계획·구현·검증 범위에서 제외했습니다.
- 실제 공개 URL의 배포 후 QA는 Pages Actions 완료 뒤 별도 확인합니다.

## 모델 경계

- 구, 정육면체, 유한 원기둥, 유한 원뿔, 고리형 토러스를 지원합니다.
- 사선 원기둥·원뿔·토러스는 정밀 컨투어 미지원 상태를 표시하며 추측하지 않습니다.
- 4D는 초평면·marching simplex 후속 알고리즘 제안이며 구현 완료나 학습 정답으로 표시하지 않습니다.
- `source-assets/museum-gallery-v1.png`와 공개 WebP는 맥락 장식이며 계산 근거가 아닙니다.

## 남은 후속

공개 Pages URL에서 실제 네트워크·콘솔·자산 로딩을 확인하고, 교실 소규모 사용으로 과학 용어와 오개념 피드백을 검토하는 일이 남아 있습니다.
