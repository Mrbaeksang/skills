---
name: polish
description: 사용자 과제와 요청 범위를 기준으로 UI·문구를 개선한다. 부분 정리와 요청된 구조·시각 재설계를 구분하고 실제 화면에서 다듬는다. 수정 없는 검토는 review, 지정 문자열만 치환하는 구현은 build로 구분한다.
---

# Polish

문구 제안만 할 때도 먼저 [UI·문구 기준](references/workflows/polish/ui-copy.md)을 읽는다. 특히 오류 뒤에 권할 행동은 현재 구현에서 실제로 가능한지 확인한 뒤 쓴다. 동작을 고쳐야 가능한 안내는 현재 쓸 문구와 구분한다.

[공통 실행 계약](references/execution-contract.md)과 [polish 전문 절차](references/workflows/polish.md)를 적용한다. 코드를 수정하거나 작업 공간을 통합·정리하면 [작업 공간 수명주기](references/workspace-lifecycle.md)를 따른다. 화면 요소나 배치를 바꾸기 전에는 [UI 품질 기준](references/workflows/ui-quality-bar.md)에서 해당 절차를 읽는다. 새 화면·재설계는 시안 선택 조건과 완성 후 독립 비교를 지키고, 문구만 바꿀 때는 시안을 요구하지 않는다.
