---
name: verify
description: 수용 기준을 실제 API·CLI·UI에서 검증하고 완료 증거와 미검증 범위를 판정한다.
---

# Verify

먼저 [공통 실행 계약](references/execution-contract.md)을 읽는다. [verify 전문 절차](references/workflows/verify.md)를 실행한다. 입력과 기존 결정을 재사용하고 요청된 결과만 반환한다. 다른 스킬 설치는 필요하지 않다.

서버를 직접 띄우는 검증은 시작 전에 [종료·정리 방법](references/lenses/owned-cleanup.md)을 정한다. 프로젝트에 기동과 종료를 함께 처리하는 검사가 있으면 우선 쓴다. 직접 실행할 때는 소유한 PID만 종료한다. 기동이 거부돼도 이름으로 프로세스를 일괄 종료하지 않는다. 파일 변경 금지 시 포트와 로그는 프로세스 출력에서 읽는다.
