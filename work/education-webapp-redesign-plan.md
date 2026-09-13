# 4차원 단면 박물관 전체 구현 계획

> 작성일: 2026-09-13 · 실행 모드: full · 승인: 계산 엔진부터 배포와 HVC 관리자 등록까지

## 근거 문서

- `00-shared-design-principles.md`
- `07-dimension-section-museum.md`
- `IMPLEMENTATION-PLAN.md`
- `work/education-webapp-redesign-stage0-report.md`

## 현재 상태

- 프레임워크 없는 단일 `index.html` 프로토타입이 있다.
- Git 저장소와 원격 저장소는 아직 없다.
- 구·정육면체·토러스의 일부 대표 사례만 모식 계산하며, 정밀 3D 컨투어 엔진은 없다.

## 승인된 목표와 순서

1. React + TypeScript + Vite 구조로 전환하고 domain/engine/scenarios/renderers/components 경계를 만든다.
2. V1~V8 기준 사례를 독립 엔진 테스트로 고정한다.
3. 예측 → 계산 → 관찰 → 설명 → 새 조건 적용의 단계형 학습 흐름을 구현한다.
4. Three.js 3D 전시와 SVG 단면 대체 화면을 함께 제공한다.
5. 자동 검사와 320/360/768/1280px 브라우저·키보드·모션 감소 QA를 수행한다.
6. Git 저장소 생성, 공개 GitHub 저장소 푸시, GitHub Pages 배포와 공개 QA를 수행한다.
7. 공개 앱을 HVC 관리자 DB에 실제 첫 화면 썸네일과 함께 등록하고 저장 상태를 확인한다.

## 파일 후보

- `src/domain/types.ts`: 도형, 평면, 단면, 학습 단계 타입
- `src/engine/sectionEngine.ts`: 해석식과 기준 사례 계산
- `src/engine/sectionEngine.test.ts`: V1~V8 및 경계 입력
- `src/scenarios/sectionTasks.ts`: 학생 과제와 힌트
- `src/renderers/SectionScene.tsx`: Three.js 도형·평면·교선
- `src/renderers/SectionFallback.tsx`: SVG 단면과 WebGL 대체
- `src/components/*`: 단계 진행, 입력, 결과, 기록, 업데이트 내역
- `src/styles/*`: 토큰, 레이아웃, 반응형·모션 감소
- `.github/workflows/deploy-pages.yml`: 테스트·빌드 후 Pages 배포

## 계산 경계

- 구와 토러스 수평/수직 기준 사례는 해석식으로 검증한다.
- 정육면체는 평면-모서리 교차점을 평면 좌표로 정렬한다.
- 원기둥·원뿔은 MVP의 대표 단면과 유한 경계를 명시하며, 미지원 사선 조건은 결과를 추측하지 않고 제한 상태로 표시한다.
- 4D는 구현 완료 기능이 아닌 후속 알고리즘 제안으로 고정한다.
- 내부 단위는 무차원 기준 단위로 두고 화면에 도형 파라미터와 경계 조건을 표시한다.

## 학습 흐름 수용 기준

- 계산 전에 예측 선택과 이유 입력을 요구한다.
- 첫 계산 뒤 예측과 관찰의 일치 여부를 점수 없이 피드백한다.
- 오답/불일치에는 법선 → 평면 거리 → 입체 경계 순서의 힌트를 제공한다.
- 설명을 기록한 뒤 다른 도형 또는 새 조건에 적용하는 전이 과제가 열린다.
- 기록은 현재 세션에만 보관하며 새로고침이나 계정 저장을 약속하지 않는다.
- 현재 단계의 필수 버튼 하나에만 `gi-pulse`를 적용하고 모션 감소에서는 정적 강조를 쓴다.

## 자산 판정

- 생성 이미지 1개는 밝은 과학 박물관의 맥락용 장식 배경으로만 사용한다.
- 단면, 수치, 법선, 좌표, 교선은 Three.js/SVG/HTML 계산 결과로만 표현한다.
- 생성 이미지를 측정값이나 정답 근거로 사용하지 않으며 출처·역할을 자산 기록에 남긴다.

## 검증

- `npm run lint`
- `npm test`
- `npm run build`
- 실제 학습자 경로: 예측 → 계산 → 불일치 피드백 → 힌트 → 재실행 → 설명 → 전이
- V1~V8, 잘못된 입력, WebGL 대체 전환
- 320/360/768/1280px에서 `scrollWidth === clientWidth`
- 키보드 초점, Enter/Space, 0.01 단위 입력, 모달 초점 복귀, 모션 감소
- 공개 URL의 자산·콘솔·네트워크·핵심 흐름

## 변경하지 않는 범위

- VoiceOver/TTS/내레이션/음성 녹음
- 계정, 학생 개인정보, 영구 저장, 자동 AI 채점, 경쟁 점수
- 4D 정밀 렌더링과 검증 완료 주장
- HVC 정적 갤러리 동기화

## 롤백

- 기존 프로토타입은 `prototype/index-static.html`로 보존한다.
- 생성 자산은 버전 파일로 추가하고 참조만 되돌릴 수 있게 한다.
- 배포 문제 시 마지막 검증 커밋을 유지하고 Pages 워크플로만 비활성화한다.

