# Claude Code 설치와 수명주기

Claude marketplace는 `.claude-plugin/marketplace.json`, plugin manifest는 조립된 `plugins/skills/.claude-plugin/plugin.json`이다. 공통 계약과 조건부 참조는 설치본 안에 포함된다. 설치 이름은 `skills@baeksang-skills`, 호출은 `/skills:spec`이다. `/spec` project skill과 plugin namespace를 혼동하지 않는다. 같은 이름의 다른 marketplace 설치가 있으면 목록에서 출처를 먼저 확인한다.

초기 GitHub 원격 설치에서 당시 7개 스킬·공통 참조를 확인했다. 현재 배포 목록은 README를 기준으로 한다. 모델 실행 검증과 설치 검증은 구분한다.

```powershell
claude plugin marketplace add Mrbaeksang/skills
claude plugin install skills@baeksang-skills --scope user
claude plugin list --json
```

새 Claude 세션에서 `/skills:spec`과 확정 요구사항을 입력한다. Native slash command가 SKILL.md를 로드하고 `Read`가 설치된 `references/execution-contract.md`를 읽는다. 도메인 참조는 각 스킬에 적힌 조건에서만 읽는다. tracker, browser, shell 등의 도구는 호스트가 제공하며 이 플러그인이 설치하지 않는다. 도구가 없거나 정책이 거절하면 미실행 경계를 보고한다.

```powershell
# 업데이트: marketplace를 갱신한 뒤 plugin 업데이트, 새 세션 시작
claude plugin marketplace update baeksang-skills
claude plugin update skills@baeksang-skills --scope user
# 재설치
claude plugin uninstall skills@baeksang-skills --scope user
claude plugin install skills@baeksang-skills --scope user
# 제거
claude plugin uninstall skills@baeksang-skills --scope user
```

Marketplace까지 지울 때는 다른 설치가 해당 marketplace를 쓰지 않는지 확인한 후 `claude plugin marketplace remove baeksang-skills`를 실행한다. 사용자 지침, 설정 파일, 다른 플러그인을 지우거나 덮어쓰지 않는다. 실제 설치 scope가 project/local이면 위 명령에도 그 scope를 사용한다. Project scope만으로 user marketplace 등록까지 격리되지는 않는다.


## 예외 없는 규칙을 기계로 막기

setup·improve가 강제 수단을 제안할 때 Claude Code에서 쓸 수 있는 프로젝트 단위 예시다. 팀이 공유하는 설정은 프로젝트의 `.claude/settings.json`에 두고 사용자 승인 뒤에 추가한다. 전역 설정은 바꾸지 않는다.

생성 폴더 수정 금지는 거부 규칙으로 막는다. `Edit` 규칙은 파일을 고치는 내장 도구 전체에 적용되고, `/`로 시작하는 경로는 그 설정 파일이 속한 프로젝트 기준이다. 셸 명령이나 스크립트가 직접 쓰는 것은 막지 못하므로 산출물을 다시 만들어 비교하는 CI 검사를 함께 둔다.

```json
{ "permissions": { "deny": ["Edit(/dist/**)"] } }
```

완료 전 검사는 Stop hook으로 강제한다. 종료 코드 2면 종료가 막히고 stderr가 Claude에게 전달된다. 이미 한 번 막은 뒤(`stop_hook_active`)에는 통과시켜 고칠 수 없는 검사가 반복되지 않게 한다. hook은 사용자 권한으로 실행되므로 추가 전에 명령을 검토한다.

```json
{ "hooks": { "Stop": [{ "hooks": [{ "type": "command", "command": "\"$CLAUDE_PROJECT_DIR\"/.claude/hooks/check-on-stop.sh" }] }] } }
```

```sh
#!/bin/sh
input=$(cat)
case "$input" in *'"stop_hook_active":true'*|*'"stop_hook_active": true'*) exit 0 ;; esac
cd "$CLAUDE_PROJECT_DIR" || exit 0
if ! out=$(npm run check 2>&1); then
  printf 'npm run check failed. Fix it before finishing:\n%s\n' "$out" >&2
  exit 2
fi
```

2026-12-21 Linux의 Claude Code 2.1.353에서 임시 프로젝트로 확인했다. 거부 규칙이 있을 때 `dist/page.txt` 쓰기는 권한 설정에 의해 거절됐고 파일은 그대로였다. 검사가 실패하는 상태에서는 Stop hook이 종료를 막았고 stderr가 다음 턴에 전달돼 검사를 통과시킨 뒤 끝났다. Windows·macOS와 대화형 세션의 신뢰 확인 흐름은 실행하지 않았다. 형식과 동작의 기준은 공식 [hooks](https://code.claude.com/docs/en/hooks)·[permissions](https://code.claude.com/docs/en/permissions)·[settings](https://code.claude.com/docs/en/settings) 문서다.

개발·패키지 검사는 [개발 안내](development.md)를 따른다. [원격 설치 결과](../research/simple-install.md), [기존 실제 호출과 lifecycle 기록](../research/claude-lifecycle.md).
