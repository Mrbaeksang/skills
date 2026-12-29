---
name: verify
description: 수용 기준을 실제 API·CLI·UI에서 검증하고 완료 증거와 미검증 범위를 판정한다.
---

# Verify

먼저 [공통 실행 계약](references/execution-contract.md)을 읽는다. [verify 전문 절차](references/workflows/verify.md)를 실행한다. 입력과 기존 결정을 재사용하고 요청된 결과만 반환한다. 다른 스킬 설치는 필요하지 않다.

서버를 직접 띄우는 검증은 시작 전에 [종료·정리 방법](references/lenses/owned-cleanup.md)을 정한다. 파일 변경이 금지됐으면 로그와 포트는 임시 파일 없이 프로세스 출력에서 읽는다.
