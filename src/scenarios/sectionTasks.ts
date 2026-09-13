import { createPlane } from '../engine/sectionEngine'
import type { Scenario, ShapeKind } from '../domain/types'

export const SCENARIOS: Scenario[] = [
  { id: 'V1', title: '구 중심', shape: 'sphere', plane: createPlane('horizontal', 0), prompt: '구의 중심을 지나는 평면은 어떤 모양일까요?', hint: '법선은 평면에 수직인 방향이고, 중심까지 거리는 0입니다.', transfer: '구의 평면을 중심에서 0.60만큼 옮기면 원의 반지름은 어떻게 될까요?' },
  { id: 'V2', title: '구 접점', shape: 'sphere', plane: createPlane('horizontal', 1), prompt: '구 표면에 딱 닿는 단면은 점일까요, 선일까요?', hint: '평면 거리와 구의 반지름을 비교해 보세요.', transfer: '평면이 반지름을 넘으면 교집합은 어떻게 될까요?' },
  { id: 'V3', title: '정육면체 중심', shape: 'cube', plane: createPlane('horizontal', 0), prompt: '정육면체를 가운데에서 수평으로 자르면 어떤 다각형일까요?', hint: 'z=0은 위·아래 면 사이의 정중앙입니다.', transfer: '법선을 바꾸면 변의 수가 유지될까요?' },
  { id: 'V4', title: '원기둥 축', shape: 'cylinder', plane: createPlane('horizontal', 0), prompt: '원기둥 축을 가로지르는 단면은 어떤 원일까요?', hint: '축에 수직인 평면은 밑면과 같은 모양입니다.', transfer: '기울어진 평면에서는 원이 어떻게 보일까요?' },
  { id: 'V5', title: '토러스 내부', shape: 'torus', plane: createPlane('horizontal', 0), prompt: '도넛을 가운데에서 자르면 몇 개의 경계 루프가 보일까요?', hint: '가운데 구멍과 표면 경계를 따로 세어 보세요.', transfer: '평면을 위로 옮겨 안쪽 구멍은 언제 사라질까요?' },
  { id: 'V6', title: '토러스 접선', shape: 'torus', plane: createPlane('horizontal', 0.5), prompt: '토러스의 가장 높은 곳을 스치는 단면은 무엇일까요?', hint: '작은 반지름 r과 평면 거리 d가 같습니다.', transfer: '거리를 조금 더 키우면 어떤 상태가 될까요?' },
  { id: 'V7', title: '토러스 수직', shape: 'torus', plane: createPlane('vertical', 0), prompt: '토러스를 세로로 자르면 왜 두 영역이 될까요?', hint: '큰 반지름 R만큼 떨어진 두 중심을 찾아보세요.', transfer: '수직 평면을 옆으로 옮기면 두 영역은 어떻게 달라질까요?' },
  { id: 'V8', title: '토러스 외부', shape: 'torus', plane: createPlane('horizontal', 0.75), prompt: '토러스 바깥으로 평면을 옮기면 무엇이 남을까요?', hint: 'd와 r의 크기를 비교해 보세요.', transfer: '접선 위치로 되돌리면 어떤 경계가 다시 나타날까요?' }
]

export const SHAPE_ORDER: ShapeKind[] = ['sphere', 'cube', 'cylinder', 'cone', 'torus']

export function scenarioFor(shape: ShapeKind): Scenario { return SCENARIOS.find((scenario) => scenario.shape === shape) ?? SCENARIOS[0] }
