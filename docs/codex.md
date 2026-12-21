# Codex 설치와 수명주기

지원 형식은 `.codex-plugin/plugin.json`과 `.agents/plugins/marketplace.json`이다. 배포되는 `plugins/skills/`에는 공통 계약이 이미 포함된다. 사용자는 Python이나 빌드가 필요 없다. 설치 이름은 `skills@baeksang-skills`다. 같은 이름의 다른 marketplace나 독립 `$spec` 스킬이 있으면 먼저 설치 목록과 스킬 선택 UI에서 출처를 확인한다. 무관한 설치를 자동 삭제하지 않는다.

당시 GitHub 원격 marketplace 설치와 7개 스킬·공통 참조 포함을 확인했다. 현재 배포 스킬 목록은 README를 기준으로 한다. 실제 모델 실행은 기존 정책 차단 기록과 구분한다.

```powershell
codex plugin marketplace add Mrbaeksang/skills
codex plugin add skills@baeksang-skills --json
codex plugin list --marketplace baeksang-skills --json
```

새 세션에서 설치된 `spec`을 선택하고 `$spec`과 확정 요구를 입력한다. 도구에서 동명 스킬 출처를 구분하지 못하면 실행을 멈추고 충돌을 해소한다. 스킬 파일과 공통 계약을 실제로 읽었는지 확인해야 하며 이름 발견만으로 실행 성공을 판단하지 않는다.

업데이트는 Git marketplace snapshot을 먼저 갱신하고 설치를 다시 수행한다. 릴리스는 manifest version을 올린다. 로컬 marketplace는 원본 파일 변경 후 `plugin add`로 갱신한다.

```powershell
codex plugin marketplace upgrade baeksang-skills --json
codex plugin add skills@baeksang-skills --json
codex plugin list --marketplace baeksang-skills --json
```

재설치는 아래 remove 후 add, 제거는 remove만 실행한다. marketplace 등록까지 제거하려면 마지막 명령도 실행한다. 다른 플러그인의 marketplace를 제거하지 않는다.

```powershell
codex plugin remove skills@baeksang-skills --json
codex plugin add skills@baeksang-skills --json
# 완전 제거 시:
codex plugin remove skills@baeksang-skills --json
codex plugin marketplace remove baeksang-skills --json
```

설치에는 Git/local filesystem, 실행에는 스킬·참조·과제 파일 읽기와 과제별 도구가 필요하다. tracker/browser 기능은 호스트가 제공해야 한다. 없는 기능은 BLOCKED/NOTRUN으로 보고한다. 플랫폼 정책을 해제하거나 인증을 복사하는 방식으로 우회하지 않는다.

| 환경 | 설치·발견 | 업데이트·재설치·제거 | 실제 spec 실행 |
|---|---|---|---|
| Windows, Codex CLI 0.166.0, 임시 CODEX_HOME, local marketplace | PASS, 캐시 참조 검증 | PASS | 인증 없음: NOTRUN |
| Windows, Codex CLI 0.166.0, 기존 인증, workspace-write, 설치 캐시에서 복사한 project skills | 발견 PASS | 해당 없음 | BLOCKED: PowerShell 읽기 정책 거절 |
| GitHub marketplace 원격 경로 / Windows CLI | PASS | 설치·제거 PASS, 원격 업데이트 NOTRUN | NOTRUN |
| Desktop UI, 다른 OS/버전 | NOTRUN | NOTRUN | NOTRUN |

원본 설정 보존과 실제 오류는 [검증 기록](../research/codex-lifecycle.md)에 있다. [OpenAI 공식 packaging 문서](https://developers.openai.com/plugins/build/plugins)의 형식을 사용하고 CLI 0.166.0의 실제 help와 실행을 대조했다. 문서의 Desktop 안내를 CLI 미지원으로 해석하지 않는다.

개발·패키지 검사는 [개발 안내](development.md)를 따른다. [원격 설치 결과](../research/simple-install.md).

## 예외 없는 규칙을 기계로 막기

setup·improve가 강제 수단을 제안할 때 Codex에서 쓸 수 있는 프로젝트 단위 수단이다. 사용자 승인 뒤에 추가하고 사용자 단위 설정은 바꾸지 않는다.

- hook은 프로젝트의 `.codex/hooks.json` 또는 `.codex/config.toml`의 `[hooks]`에 둔다. 프로젝트 `.codex/` 계층이 신뢰된 경우에만 읽히고, 새로 추가하거나 바뀐 hook은 사용자가 `/hooks`에서 검토해 신뢰하기 전까지 건너뛴다.
- 완료 전 검사는 `Stop` hook으로 건다. 종료 코드 2와 stderr 사유, 또는 `{"decision":"block","reason":"…"}` 출력이면 Codex가 그 사유로 작업을 이어간다. 입력의 `stop_hook_active`로 이미 이어진 턴을 구분해 반복을 막는다.
- 생성 폴더 수정 금지는 `apply_patch`를 대상으로 한 `PreToolUse` hook이 같은 방식으로 거부한다. `.codex/rules/`의 실행 정책은 sandbox 밖에서 실행할 명령의 prefix만 다루므로 경로 수정 금지에는 쓰지 않는다.
- 공식 문서는 tool hook을 완전한 강제 경계가 아닌 보호 장치로 설명한다. 산출물을 다시 만들어 비교하는 CI 검사를 함께 둔다.

```json
{ "hooks": { "Stop": [{ "hooks": [{ "type": "command", "command": "\"$(git rev-parse --show-toplevel)/.codex/hooks/check-on-stop.sh\"" }] }] } }
```

위 내용은 2026-12-21 공식 [hooks](https://learn.chatgpt.com/docs/hooks)·[rules](https://learn.chatgpt.com/docs/agent-configuration/rules) 문서와 대조했고 설정 예시는 문서의 hook 정의 구조를 따른다. 이 저장소에서 Codex hook을 실제로 실행해 확인하지는 않았다.

평가용 CLI에서 `--ignore-user-config`를 쓰면 Windows sandbox 선택도 제외될 수 있다. 2026-11-12 로컬 점검에서는 `workspace-write`만 지정한 실행의 파일 명령이 거절됐고, 기존에 설정된 `windows.sandbox="elevated"`를 함께 명시한 실행은 격리 폴더 읽기·쓰기·readback에 성공했다. 이 결과는 도구 사전 점검이며 스킬 행동 성공은 아니다. 환경에 이미 허용·설정된 sandbox를 사용하고 관리 정책이나 파일·네트워크 제한을 해제하지 않는다. [공식 Windows sandbox 안내](https://learn.chatgpt.com/docs/windows/windows-sandbox).
