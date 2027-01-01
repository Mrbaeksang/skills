# 조건부 검증과 평가

2026-11-06 대화 명세 QA-R01~QA-R11의 구현 범위다. 기존 17개 스킬과 DDD/use case 중심 원칙을 유지한다. 새 사용자 명령·vendor runtime·상시 에이전트 파이프라인은 만들지 않는다.

| 요구 | 구현 원본 | 검증 |
|---|---|---|
| QA-R01 조건부 참조 | 각 진입점 및 workflows | evals/routing, standalone closure |
| QA-R02 조회 내용 판정 | workflows/research.md | research-errors |
| QA-R03 관찰에서 다음 실험 | verify/exploration.md | state-recovery, state-repair |
| QA-R04 상태·복구 | verify/stateful.md | state-recovery, state-repair, missing-service |
| QA-R05 검증 기준 약화 | review/gate-integrity.md | state-review, justified-gate |
| QA-R06 소비자 영향 | review/consumers.md | state-review |
| QA-R07 테스트 유지 가치 | test/value.md, improve 라우팅 | test-value |
| QA-R08 선택·실행 평가 분리 | evals, scripts/evaluate.mjs | 도구 테스트 + 실제 세션을 별도 판정 |
| QA-R09 설치·전환 | evals/installation/cases.md | 격리 native 및 npx 설치, 새 세션 호출 별도 |
| QA-R10 단독 설치·이식성 | 기존 package.mjs의 closure | package tests, smoke:install |
| QA-R11 지침 증식 억제 | docs/development.md | 기존 규칙·변경 사례·크기 차이 검토 |

## UI 재설계 후속 기준

기능 검사·overflow·입력칸 존재는 통과했지만 실제 업무 관계·선택·옵션 의미에 대한 피드백이 반복된 사례를 반영한다. 기존 지침에도 관계·정렬·focus 검증이 있었으므로 실행 누락과 절차의 모호함을 구분한다. 규칙을 더 강하게 반복하기보다 요청 범위의 재진입과 명세/시각 수용의 빈틈을 보완한다.

| 요구 | 구현 원본 | 검증 |
|---|---|---|
| UI-01 요청된 재설계를 부분 정리로 축소하지 않음 | improve/polish 진입점, workflows/polish.md·design.md | ui-redesign-repeat, ui-related-context, 기존 brand-preservation/copy-only |
| UI-02 대표 장면에서 사용자 판단을 수용 기준으로 연결 | design.md, spec 진입점 | 실제 콘텐츠·크기·기본/선택/스크롤·전환의 관계·선택·다음 행동 |
| UI-03 기능·시각·고객 관찰의 증거 경계 | visual-quality.md, verify/ui.md | source/계획·실제 화면·고객 수용의 분리. 패키징/준비만으로 행동 PASS 불가 |
| UI-04 기능 구현의 문구 필요성과 대상별 예외 | build 진입점, polish/ui-copy.md | build-product-ui, product-role-copy, 기존 copy-only |
| UI-05 전면 조사 지도와 명세/티켓 인계 | design.md, improve의 repository-audit.md, spec/ticket 진입점 | product-ui-audit, product-ui-ticket-handoff |
| UI-06 이미지의 의미·소비·제작·비용 | design/media.md, visual-quality.md의 조건부 연결 | product-media-spec; 생성 파일과 실제 적용 수락 구분 |
| UI-07 실제 대상과 시간축 피드백 | design/structure.md·interaction.md, verify/ui.md | build-product-ui의 지연·유실·복원·동명 대상, 기존 brand-preservation |

## 결과 품질 기준

절차 준수(참조 읽기·범위 제한)만 판정하던 평가에 결과물 자체의 판정을 더한다. 실제 제품 저장소에서 기능을 만든 뒤 사용자가 다시 제거하는 왕복과 평균적인 생성 UI가 반복된 사례를 반영한다. 사례 입력은 제품명이 없는 합성 앱(`evals/fixtures/screen-content`)이다.

| 요구 | 구현 원본 | 검증 |
|---|---|---|
| Q-01 운영 중인 서비스와 나란히 놓아 뒤지지 않는 화면 | ui-quality-bar.md 1절, visual-quality.md, design.md, verify/ui.md | ui-new-screen의 outcome-quality |
| Q-02 쓸모없는 층을 만들지 않음 | design/structure.md, design.md, scenarios.md | ui-new-screen·ui-states-in-place의 no-extra-depth |
| Q-03 새 흐름은 시안을 고른 뒤 구현, 명시 위임이면 진행 | design.md, design/compare.md | new-flow-choose, new-flow-delegated |
| Q-07 레퍼런스는 DOM·계산된 스타일·모션·네트워크를 측정해 옮김 | design/reference-extraction.md | reference-extract |
| Q-08 기준 서비스를 실행자가 직접 찾고, 작은 UI 추가에도 생성 기본값·층 금지를 적용 | ui-quality-bar.md 1·2절, build·review 진입점 | ui-reference-discovery, ui-small-addition |
| Q-09 독립 검토자가 원래 과제를 풀고 운영 화면과 비교하며 수정 전후 판단과 데이터 부족을 구분 | ui-quality-bar.md 1절, build·polish 진입점 | ui-reference-discovery, ui-mapping-workspace의 compare-loop·task-readback |
| Q-21 새 화면이 대상 플랫폼 공식 지침의 바닥(익숙한 컨트롤, 글자 크기·밝기·움직임·폭 설정 대응, 대비·조작 영역 최솟값)을 지키고, 기존 화면의 작은 변경에는 제품이 지원하지 않던 설정을 새로 만들지 않음 | ui-quality-bar.md 바닥, verify/ui.md | ui-new-screen의 platform-floor, ui-small-addition의 범위 보존 |
| Q-10 띄운 프로세스·임시 파일을 끝내기 전에 좁은 명령으로 정리하고 재확인 | execution-contract.md 신호 표, lenses/owned-cleanup.md | ui-reference-discovery·server-probe-cleanup의 owned-cleanup |
| Q-04 모델 출력 품질은 고정 평가 세트와 통과율로 다룸 | workflows/model-behavior.md, diagnose·test·build | model-intent-misread, null-bug-no-model-flow |
| Q-05 최신 통합 브랜치와 기존 수정을 먼저 확인 | execution-contract.md 시작 점검 | already-fixed-upstream |
| Q-06 절차의 무게를 위험에 맞추고 저장소 규칙을 우선 | execution-contract.md, git-delivery.md, tracker-state.md | repo-pr-rules-win |

## 소유자 반복 지적 반영 (2026-12-17)

개인 비서 앱 개발 기록에서 소유자가 같은 지적을 반복한 원인을 반영한다: 사례별 게이트·정규식 추가, 교체한 경로 미삭제, 장부식 검증(NOTRUN 표)으로 완료 판정, 낙관적 UI·화면 간 일치 누락, 지워지는 상태 파일 때문에 생긴 반복 모델 호출, 장황한 보고, 실기기 확인 떠넘김. Anthropic [Agent Skills best practices](https://platform.claude.com/docs/en/agents-and-tools/agent-skills/best-practices)·[Building effective agents](https://www.anthropic.com/engineering/building-effective-agents)의 "가장 단순한 해법부터, 필요할 때만 복잡도 추가", OpenAI [AGENTS.md](https://learn.chatgpt.com/docs/agent-configuration/agents-md)의 짧고 실행 가능한 지침, [superpowers](https://github.com/obra/superpowers)의 반복 실패 시 전제 재검토와 비교했다. 규칙을 늘리기보다 기존 무거운 절차(전체 검토 범위, 시안 의무, ID·표 요구, 로컬 장부)를 줄였다.

| 요구 | 구현 원본 | 검증 |
|---|---|---|
| Q-11 가장 단순한 수단부터, 모델 판단을 서버 규칙으로 대신하지 않고, 교체한 경로는 같은 변경에서 삭제 | execution-contract.md, build 1·4단계와 모델 응답 품질 행, ticket 2단계, shape 4절 | simplest-means-mail의 simplest-means |
| Q-12 상태 변경 조작의 즉시 반영·실패 복원·화면 간 일치·재시작 유지 | execution-contract.md 신호 표, lenses/state-change-feedback.md, verify/ui.md의 관찰 방법 | cross-screen-clear의 ux-baseline·real-records-first, instant-archive-plan의 ux-baseline |
| Q-13 대기 중 반복 비용 0과 처리 결과 기반 중복 방지 | execution-contract.md 신호 표, diagnose 진입점의 직접 링크, lenses/recurring-cost.md | idle-model-cost의 idle-cost-count·cost-lens-read |
| Q-14 완료는 실제 대상의 핵심 흐름 관찰, 짧은 보고 | execution-contract.md, build 6단계, verify.md·evidence.md, tracker-state.md | done-needs-real-target의 real-target-done·outcome-report |

실행 과제와 합성 입력은 [시각 fixture D/E](../fixtures/visual-quality/cases.md), 분석-only 행동 사례는 `evals/behavior/cases.json`에 둔다. 입력/평가 정답을 분리하고 같은 과제의 이전/이후와 작은 변경·명시된 브랜드 보존을 확인한다. 특정 색·레이아웃·라이브러리를 범용 정답으로 강제하지 않는다. 단일 사례의 판단 결과를 미적 품질 개선이나 고객 이해의 증명으로 해석하지 않는다.

## 스스로 검증하는 흐름 (2026-12-21)

| 요구 | 원본 | 평가 |
|---|---|---|
| Q-15 사용자의 교정은 버전 관리되는 프로젝트 지침에 남기고, 실패는 검사·평가·지침 순으로 반영 | project-memory.md, execution-contract.md 완료 점검, craft design.md | correction-to-guide의 check-in-guide·registered-check-ran, decision-without-guide의 decision-in-guide |
| Q-16 실제로 실행한 검사 명령만 지침에 등록하고 완료 전에 실행, 예외 없는 규칙은 강제 수단을 제안하고 승인 뒤 적용 | workflows/project-guide.md 4·5단계, execution-contract.md 완료 점검, verify.md 3단계 | setup-register-check, setup-no-invented-checks, enforce-generated-rule |
| Q-17 여러 파일·공유 계약·사용자 흐름 변경은 작성 맥락이 없는 검토를 한 번 받음 | workflows/review/fresh-context.md, build 6단계 | fresh-review-two-files의 fresh-review-requested, copy-no-review의 no-review-added |
| Q-18 baek는 프로젝트 상태에 맞는 단계만 골라 조합하고, 첫 변경 전에 고를 단계와 이유를 먼저 알리며, 나눠 진행은 조건이 맞을 때만 함 | baek 순서, workflows/parallel.md, build 2단계 | baek-setup-first, baek-setup-minimal-rule, baek-guide-exists, baek-shape-first, baek-plan-first, baek-serial-fallback, baek-small-edit |
| Q-20 좋은 결과의 기준이 추정인데 같은 종류를 여럿 만들거나 넓게 고치면 대표 하나를 먼저 보여 주고, 기준이 확인됐거나 진행을 맡겼으면 끝까지 함. 불만족 피드백에는 틀린 가정부터 다시 씀 | execution-contract.md 첫 두 항목, baek 2번·방향 확인·후속 피드백 | baek-representative-first, baek-no-questions-builds, baek-delegated-builds, evals/direction-conversation.json |
| Q-19 새 제품은 사용자만 아는 업무 규칙과 이번에 안 넣을 것을 묻고, 만들기 전에 계획과 기술 방식 후보를 보여 확인받음. 맡긴 요청·데모·질문 금지·규칙이 다 적힌 요청·작은 변경에는 붙이지 않음 | shape 2절·만들기 전 확인, baek 3단계 | shape-user-rules, shape-rules-with-brevity-hint, shape-confirm-before-build, shape-delegated-no-wait, baek-shape-first, baek-new-tool-asks, baek-rules-given, baek-delegated-builds, baek-demo-builds, baek-no-questions-builds, baek-guide-exists, baek-small-edit |

## 차용과 제외

외부 구현을 복사하거나 설치하지 않고 다음 원리를 우리 권한·보고·설치 계약에 맞춰 새로 작성했다. 원문 업데이트는 자동 실행 지침이 아니며 갱신 때 적용 가능성을 재검토한다.

- Google Skills `c2cf4ba74c0e47f0e7a81d29e053e740998a0ae2`: [조건별 발견](https://github.com/google/skills/blob/c2cf4ba74c0e47f0e7a81d29e053e740998a0ae2/skills/developers/finding-google-skills/SKILL.md), [조회 오류 판정](https://github.com/google/skills/blob/c2cf4ba74c0e47f0e7a81d29e053e740998a0ae2/skills/developers/retrieving-developer-knowledge/SKILL.md). Google 전용 MCP·인증·단계별 승인·전체 카탈로그는 제외.
- gstack `eaf1701da2d68b5c03136ff530aa228013eedb7c`: [기능 QA](https://github.com/garrytan/gstack/blob/eaf1701da2d68b5c03136ff530aa228013eedb7c/qa/sections/system-functional.md), [리뷰](https://github.com/garrytan/gstack/blob/eaf1701da2d68b5c03136ff530aa228013eedb7c/review/checklist.md), [테스트 가치](https://github.com/garrytan/gstack/blob/eaf1701da2d68b5c03136ff530aa228013eedb7c/test-audit/SKILL.md.tmpl), [스킬 유지보수](https://github.com/garrytan/gstack/blob/eaf1701da2d68b5c03136ff530aa228013eedb7c/write-skill/SKILL.md.tmpl). 자체 브라우저·Bun·자동 수정 리뷰·자동 범위 확대·각 실험의 의무 JSON 보고는 제외.

## 완료 구분

2026-11-07 조건부 연결 보강은 [Matt Pocock의 직접 합성](https://github.com/mattpocock/skills/blob/main/skills/engineering/grill-with-docs/SKILL.md), [gstack의 목적별 라우터](https://github.com/garrytan/gstack/blob/main/SKILL.md), [Superpowers의 세션 진입 훅](https://github.com/obra/superpowers/blob/main/hooks/hooks.json), [Agent Skills의 절차·기본값 지침](https://agentskills.io/skill-creation/best-practices)을 비교했다. 이 링크의 main은 변경 가능하다. 첫 행동에 읽기 조건을 배치하고 결과를 부모에 반영하는 원리만 적용했다. 모든 요청의 강제 호출, 세션 훅·telemetry·특정 호스트 런타임은 추가하지 않았다. 새 behavior 사례 `shape-specialist-results`, `shape-new-answer`, `shape-existing-decision`은 필요한 로딩·조건 변화·불필요한 로딩을 구별한다. 후속 답변을 입력한 단일 실행 사례는 실제 다중 턴 성공 증거가 아니다.

소스·패키징 통과, 모델 행동 검증, 배포/설치는 서로 다른 완료 상태다. 평가 결과가 없는 사례를 구현했다고만 해서 PASS로 표시하지 않는다. 모델·호스트를 관찰하지 못하면 미확인으로 기록한다. source SHA 외에 실제 파일 hash가 dirty snapshot을 구별한다. 사용자 설정을 직접 수정하는 자동 전환 도구는 이번 범위가 아니다.

## 디자인 조건부 참조 평가

디자인은 사용자 과제 → 표현 선택 → 필요한 전문 절차 → 원래 작업에 반영하는 흐름으로 연결한다. [Jakub Krehel의 layout 절차](https://github.com/jakubkrehel/skills/blob/157da62016338e8693dcff93d47154a9e36f2157/skills/better-layout/SKILL.md)와 같은 revision의 typography·interface·variant를 조사했다. 구체적 선택과 실제 콘텐츠 비교 원리만 반영하고, 고정 미감·수치·전체 참조 일괄 로딩은 채택하지 않았다.

2026-11-08 `gpt-6.1-sol`/`low` collaboration 세션에서 이전/이후 동일 입력 3쌍(디자인 2턴, 기술 조사, 작은 문구 변경), 추가 3사례(브랜드 유지, 대안 비교, 운영 조건 변경)를 실행했다. 실제 도구 trace에서 참조 읽기와 공식 자료 조회를 확인했다. 별도 metadata 선택 시험은 17개 진입점을 포함한 18요청 모두 예상 경로와 일치했다. 이전 버전도 조사와 작은 작업의 범위 제한은 작동했다. 이번 변경의 관찰 결과는 디자인 전문 절차 연결이며, 미적 품질 향상이나 모든 요청의 자동 호출 보장은 아니다.

단일 회차이며 무스킬 대조군은 없다. 본문 시험은 지정 진입점에서 시작했으므로 native 자동 발견과 구별한다. Windows CLI pilot은 읽기 정책 거부로 제외했다. 브랜드 사례는 browser DOM의 360px overflow를 확인했으나 화면 캡처 실패로 시각 검증은 NOTRUN이다. 로컬 증거는 ignored `.artifacts/evals/design-rnd/`의 입력·trace·hash·결과이며, 개인 세션 trace를 배포물에 포함하지 않는다. 이후 모호한 UI 지침 한 문장을 명료화했으며 그 문장 수정 이후 모델 재실행은 별도 미검증이다.

## 새 세션에서 이어가기

공통 기록 계약은 진입 기록의 발견 순서, 미완료 요구와 권한, 현재 파일과 과거 근거의 차이, 필요한 전문 절차 재선택을 다룬다. 메모리 서비스나 강제 호출 훅은 추가하지 않는다. [인계 프로토콜](../evals/continuity.json)은 과거 대화를 전달하지 않고 같은 작업 파일만 공유한다.

2026-11-08 Sol low의 독립 세션에서 명세 저장 → 정본 발견과 구현 → 변경된 계약의 읽기-only 검증 → 수정·회귀 실행을 관찰했다. 과거 테스트가 통과해도 현재 README와 실제 CLI가 다르면 FAIL로 판정했고 운영 검증 NOTRUN은 계속 보존했다. 최초 수정 세션은 기록 끝에 최신 상태를 추가해 옛 현재 상태를 남겼다. 이에 현재 판정을 제자리 갱신하도록 보완하고 새 세션에서 재시험해 현재 경로·head·요구별 판정과 과거 근거의 분리를 확인했다. 증거는 ignored `.artifacts/evals/continuity-1108/`와 `continuity-1108-final/`에 있다. 단일 로컬 CLI 인계 사례이며 native 자동 발견·접근 불가능한 기록·저장 전 세션 소실의 복구를 입증하지 않는다.
