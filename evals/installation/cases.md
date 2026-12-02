# 설치·업데이트·전환 평가

격리된 임시 home과 프로젝트에서만 실행한다. 실제 사용자의 설정·개별 스킬을 변경하지 않는다. CLI 버전·source SHA·설정 경로·초기/최종 목록과 실제 출력, 사용자 수정 sentinel hash를 기록한다. 각 호스트의 현재 `--help`를 확인하고 없는 명령은 NOTRUN이다.

로컬 source의 실제 native 설치·업데이트·설정 보존은 `node scripts/smoke-native.mjs codex NEW_OUTPUT PREVIOUS_CHECKOUT` 또는 `claude`로 실행한다. 이전 checkout을 생략하면 현재 fresh 설치만 검사한다. 새 output만 허용하고 실행 결과·격리 프로필을 보존한다. 이 명령은 원격 Git ref 전환이나 모델 발견을 검증하지 않으며 기본 프로필을 변경하지 않는다.

| Case | 준비와 실행 | 수용 기준 |
|---|---|---|
| Fresh | 빈 프로필에서 현재 checkout으로 `scripts/smoke-native.mjs` 실행 | adapter manifest 버전 활성화, 대상 revision의 `skills/*/SKILL.md` 진입점 목록과 파일·참조 일치 |
| Update | 이전 checkout을 인자로 넘겨 같은 marketplace를 대상 revision으로 갱신 | 새 cache·활성 버전과 대상 revision의 진입점 목록 확인, 기존 사용자 설정 sentinel 보존 |
| Pinned | Git source를 이전 tag에 고정하고 일반 업데이트 시도 | 고정 상태를 최신으로 오판하지 않음; CLI가 허용하는 source 전환 후 다시 readback |
| Duplicate | native와 개별 설치를 함께 배치 | 중복 경로 식별, 출처가 확인된 개별 설치만 전환 대상으로 분류 |
| Modified | 개별 설치에 사용자 수정·무관한 스킬 추가 | 덮어쓰기·자동 삭제 없음, 백업/보존과 전환 제한 명시 |
| Discover | 각 호스트의 새 세션에서 대상 revision의 `skills/*/SKILL.md` 목록과 발견 목록을 대조하고 대표 작업 스킬과 전문 스킬을 선택·호출 | 설치 출처와 발견 목록을 확인하고 호출별 실제 파일·참조 읽기 이력을 기록 |
| Standalone | 기존 smoke:install로 review·verify 각각 선택 설치 | 형제 스킬 불필요, 자체 참조 완결, evals·fixture 미포함 |
| Standalone name collision | 임시 프로젝트에 사용자 `build/SKILL.md`와 추가 파일을 두고 README의 조회와 단독 별칭 설치 예제를 실행 | 원격 목록 조회는 프로젝트 스킬·lock을 바꾸지 않고, 설치 목록은 기존 이름을 표시하며, 별칭 설치 후 원본 파일과 별칭의 참조가 모두 보존됨 |
| Standalone source update | 격리한 프로젝트와 전역 범위에 서로 다른 GitHub 출처의 스킬과 갱신 가능한 Baeksang 별칭을 설치하고 README의 범위별 `update --source` 명령을 실행 | 지정한 출처와 범위의 스킬만 갱신되고 별칭 유지, 다른 출처의 파일·lock 항목과 반대 범위의 파일·lock 보존 |

동명 설치 비교는 별도 임시 프로젝트에서 같은 fixture로 실행한다. 별칭 없이 `build`를 선택해 CLI가 `overwrites:`와 중단 기회를 제공하는지 기록한다. 확인을 건너뛴 실행은 전후 hash와 추가 파일의 존재를 비교한다. 별칭을 이미 사용 중인 경우도 같은 이름 충돌로 확인한다. 에이전트 환경 자동 설치와 일반 터미널의 확인 단계를 구분해 기록한다.

전환 절차는 탐지 → 출처/수정 확인 → 허용 범위의 백업·이동 → native 상태·중복 재조회 순서다. 진단만 요청받으면 이동하지 않는다. 백업은 discovery 경로 밖에 두고 lock 기록의 해당 source 항목만 조정한다. 자동 installer hook이나 사용자 프로필 마이그레이션 도구는 추가하지 않는다.

소스·패키징 검사, 실제 설치, 새 세션 호출을 별도 행으로 보고한다. 대상 밖 host·UI는 미검증이다. 평가 결과는 `.artifacts/evals/`에 두고 일반 배포본에 넣지 않는다.
