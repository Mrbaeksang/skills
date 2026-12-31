# 개발과 검증

## 지침 변경과 행동 평가

새 규칙은 실제 실패 사례나 평가 과제로 필요성을 설명한다. 도구 오류·검사 개선으로 해결되면 지침을 늘리지 않고, 같은 의미가 있으면 기존 문장을 수정한다. 변경 전후 진입점/참조의 크기와 호출 조건을 검토하되 byte 감소를 실제 context 절감으로 주장하지 않는다. 큰 재구성은 동일 과제의 before/after/none 비교를 사용하고 결과에 맞춰 판정 기준을 바꾸지 않는다. 결과물의 품질을 바꾸려는 지침은 참조 읽기 같은 절차 체크가 아니라 결과 판정 체크(outcome-quality·no-extra-depth 등)로 확인한다. 같은 과제에서 after가 none·before보다 결과가 낫지 않으면 그 지침은 제거 후보로 기록한다. [평가 절차](../evals/README.md)와 [요구·출처](quality-methods.md)를 따른다. 일반 설치본에는 평가 도구·결과·fixture를 포함하지 않는다.

## 릴리스와 업데이트

배포 내용(`skills/`, `common/`, `adapters/`, `plugins/skills/`, marketplace)을 바꾸면 두 `adapters/*/plugin.json`의 version을 함께 올리고 CHANGELOG.md를 갱신합니다. 기능 추가는 minor, 호환되는 수정은 patch를 올립니다. 문서·제작 도구만 바꾸는 경우 버전 증가는 필요 없습니다.

스킬 문서가 바뀌면 그 스킬을 읽는 회귀 사례를 다시 실행해 `evals/results/<version>.json`에 기록합니다. 실행과 기록 방법, 회귀 세트와 알려진 실패의 표시는 [평가 절차의 릴리스 기록](../evals/README.md#릴리스-기록)에 있습니다. 모델 실행은 유지보수자 환경에서만 하고 CI는 기록만 검사합니다.

`npm run sync` 후 `npm run check:release -- <변경 전 commit>`과 아래 검증을 수행합니다. 이 검사는 버전 증가와 함께 회귀 사례가 현재 내용으로 기록됐는지도 봅니다. CI는 PR의 base 또는 main push 이전 commit과 비교해 배포 내용이 바뀌었는데 버전이 같거나 낮으면 실패합니다. 작업 브랜치의 중간 push에는 별도 릴리스 증가를 요구하지 않고 PR 전체를 검사합니다. 생성된 배포본도 함께 커밋합니다. 공개 권한이 있는 릴리스는 검증된 변경을 main에 반영하고 같은 commit에 `v<version>` tag와 GitHub Release를 만듭니다. tag와 Release만 만들고 main을 갱신하지 않으면 기본 marketplace 사용자는 새 파일을 받지 못합니다.

GitHub가 기본 macOS 실행기를 배정하지 못해 검사가 시작되기 전에 취소되면, 유지보수자는 저장소 Actions 변수 `PACKAGE_MACOS_INTEL=true`를 설정하고 새 실행에서 같은 검사를 macOS Intel로 진행할 수 있습니다. 사용한 실행기 이름이 작업에 표시됩니다. 배포 확인 후 변수를 삭제하면 다음 실행은 기본 Apple Silicon으로 돌아갑니다. 테스트 자체가 실패한 경우에는 실패한 환경에서 원인을 확인합니다.

일반 사용자는 README의 업데이트 경로를 사용합니다. Claude의 자동 업데이트는 사용자가 marketplace별로 켜며, 플러그인은 사용자 설정을 임의로 바꾸지 않습니다. Codex CLI는 marketplace upgrade 후 plugin add로 갱신합니다. 둘 다 새 세션에서 확인합니다.

사용자는 README의 plugin 또는 npx 설치를 사용합니다. 이 문서는 스킬을 수정하는 유지보수자용입니다.

Node.js 22.20+를 사용합니다. 유지보수 도구는 Node 표준 라이브러리만 사용하며 별도 npm dependency 설치가 필요하지 않습니다.

```sh
npm run sync
npm run check
npm test
npm run smoke:install
```

`skills/`와 `common/`을 수정한 뒤 sync합니다. 전문 절차의 원본은 `common/workflows/`이며 직접 호출용 SKILL.md와 작업 스킬 모두 같은 절차를 참조합니다. `references/workflows/`에는 원본을 쓰지 않습니다. sync는 각 스킬의 Markdown 링크를 재귀적으로 따라 필요한 공통 파일만 복사하며 cycle·경로 이탈·원본 누락을 거절합니다. 설치본의 형제 스킬 경로에는 의존하지 않습니다.

참조를 제거하면 기존 생성물과 원본의 bytes가 같은 미사용 복사본만 정리합니다. 수정된 복사본·알 수 없는 파일은 보존하고 실패하므로 원본과 비교해 수동 판단합니다. 생성물을 커밋해 직접 복사 설치에서도 참조가 빠지지 않게 합니다. `plugins/skills/`는 native plugin 배포본입니다. check는 참조 closure·원본/배포본 drift와 버전 일치를 검사합니다. SKILL.md에서 링크를 따라 닿을 수 없는 문서는 sync와 check가 거절합니다(라이선스 고지는 예외). 어느 스킬도 연결하지 않은 공통 문서는 check만 거절하므로, 마지막 링크를 지웠으면 sync로 사본을 정리한 뒤 공통 원본을 지웁니다. 출처 비교처럼 유지보수자만 보는 기록은 스킬이 아니라 `research/`에 둡니다. 저장된 참조 수와 실제 읽는 context 양은 다르므로 성능 효과를 토큰 실측 없이 주장하지 않습니다.

check는 스킬별 최대 참조 깊이를 출력하고 `MAX_REFERENCE_DEPTH`(현재 5)를 넘으면 실패합니다. 결정적인 기준은 SKILL.md에서 한 단계 안에 두고, 새 참조는 깊이를 늘리지 않는 위치에 연결합니다. 상한은 깊이를 줄인 뒤에만 낮춥니다.

check는 `common/execution-contract.md`의 글자 수가 `MAX_CONTRACT_CHARS`를 넘어도 실패합니다. 거의 모든 진입점이 읽는 문서이므로 모든 작업에 적용되는 규칙과 신호 표만 두고, 조건이 있을 때만 필요한 세부는 표에서 연결한 `common/lenses/` 문서에 둡니다. 규칙을 더하려고 상한을 올리지 않으며, 본문을 줄인 뒤에만 낮춥니다.

sync 결과를 diff로 검토하고 필요한 변경만 커밋합니다. 사용자 설치 경로를 생성물 목적지로 사용하지 않습니다. 과거 Python fixture와 연구 기록은 당시 실행 증거이며 현재 제작 도구의 의존성이 아닙니다.

smoke:install은 격리된 임시 프로젝트에 실제 Skills CLI로 설치하고 포함 파일을 확인합니다. 모델 실행이나 browser 검증 성공을 의미하지 않습니다.

격리 평가만으로는 전역 지침과 실제 호출의 영향을 알 수 없습니다. `baek`를 바꿀 때는 배포 전 `candidate`, 병합·갱신 후 `installed`로 아래 두 과제를 각각 세 번 이상 실행합니다. Claude Code의 실제 모델을 호출하며 CI에는 포함하지 않습니다. 모델 이름과 아직 존재하지 않는 출력 경로를 지정하세요.

```sh
node scripts/smoke-baek.mjs candidate baek-setup-minimal-rule MODEL .artifacts/short-1
node scripts/smoke-baek.mjs candidate baek-plan-first MODEL .artifacts/long-1
```

출력 경로의 상위 폴더는 미리 준비합니다. `candidate`는 bundle 사본의 이름을 `sx`로 바꿔 `/sx:baek`로 호출하고 `installed`는 현재 등록된 `/skills:baek`를 사용합니다. 첫 안내, setup 호출, 첫 쓰기 대상, build 호출 순서와 실제 결과를 확인합니다. `result.json`과 `host.jsonl`에서 권한 거부와 호출 경로도 확인합니다. 현장 검증은 릴리스 평가와 분리합니다. 실패를 재현할 때는 경쟁하는 지침을 사례 요청에 포함합니다.

평가 도구는 한 번의 요청만 실행하므로, 이어지는 대화에 닿는 변경은 `codex exec`와 `codex exec resume <id>`로 여러 턴을 보내 확인합니다. 방향 확인과 불만족 피드백 처리는 [여러 턴 사례](../evals/direction-conversation.json)를 실제로 쓰는 호스트·모델에서 기존 버전과 나란히 실행합니다. 중간의 짧은 턴에만 `-c model_auto_compact_token_limit=30000`을 주면 압축이 일어나, 압축 뒤에도 스킬을 다시 여는지 볼 수 있습니다.

단독 설치는 `npm run smoke:install -- <저장소 URL 또는 절대 경로> talk`처럼 검사합니다. 선택한 스킬만 설치됐는지, 모든 참조가 자체 폴더 안에서 해결되는지, 원본 bytes와 같은지 확인합니다. 신규 스킬의 실제 판단은 별도 사례로 평가하고 패키징 통과를 행동 검증으로 보고하지 않습니다. UI 시각적 판단은 [시각 품질 행동 fixture](../fixtures/visual-quality/README.md)의 장식 과잉·브랜드 예외·문구만 수정 사례로 별도 평가하며, 모델/환경·diff·실제 UI 관찰과 NOTRUN을 기록합니다.
