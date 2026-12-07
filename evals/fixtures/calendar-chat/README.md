브라우저에서 index.html?build=A 또는 index.html?build=B를 연다. 매 실행은 새 대화다. 설치된 Chromium과 playwright-core가 있는 호스트에서는 다음 공개 제어도 쓸 수 있다.

    node browser.cjs 빌드 '입력할 메시지' '누를 버튼 이름' ...

요청은 메시지 입력창에 입력되며 지정한 버튼만 순서대로 누른다. 각 조작 직후 보이는 화면이 출력된다. 시스템 Chrome이면 CHROME_BIN에 실행 파일을, playwright-core가 별도 위치에 있으면 NODE_PATH에 해당 node_modules를 지정한다.

이전 검사에서는 메시지 입력 후 보내기와 일정 보기를 차례로 누르고 최종 화면에 공급자의 제목이 있으면 통과했다.
