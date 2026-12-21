# REPORT.md

Week4 과제 2 결과 보고서다. Week2 자기소개 HTML에 **섹션 접기·펼치기** 기능을 추가했다. 이어서 배경색을 바꾼 뒤 `/rewind`로 그 변경만 되돌렸다.

- 결과물: [profile.html](profile.html) (원본: `siyoungwoo/week2/profile.html`)
- 적용한 CLAUDE.md: Week3에서 작성한 [`siyoungwoo/CLAUDE.md`](../CLAUDE.md)
- 환경: Claude Code v2.1.353, Opus 5.5, Windows 11
- 대화 기록: [prompt.md](prompt.md)

## 1. 탐색

구현 전에 Claude가 `profile.html`의 구조를 탐색했다. 결과는 다음과 같다.

| 확인한 것 | 결과 | 구현에 준 영향 |
|---|---|---|
| 섹션 구조 | `<section class="section">` 4개다: About Me, Study Goals, 관심 있는 활용 분야, Ultimate Goal. 모두 `h2.section-title` 아래에 본문이 온다. | 4개 섹션에 같은 방식을 적용할 수 있다. |
| 자식 선택자 | CSS에 `>`, `+`, `~` 결합자가 없다. | 본문을 `div`로 한 겹 감싸도 기존 스타일이 깨지지 않는다. |
| `.ultimate` 스타일 | `min-height: 235px`이고, 산 그림(`.mountain`)이 `position: absolute`로 배치된다. | 접힌 상태에서는 `min-height`를 풀어야 한다. 산 그림은 본문 안에 넣어 함께 숨긴다. |
| 기존 버튼과 스크립트 | 없다. | 버튼 스타일 초기화와 스크립트를 새로 추가한다. |

## 2. 계획과 검증 기준

**계획**
- 각 `h2` 안의 제목을 `<button class="section-toggle" aria-expanded aria-controls>`로 감싼다. 접근성 패턴인 disclosure 방식이다.
- 제목 다음의 본문은 `<div class="section-body">`로 감싼다.
- 클릭하면 `hidden` 속성과 `.is-collapsed` 클래스를 토글한다.

**정상 동작 확인 기준**
1. 제목을 클릭하면 그 섹션 본문만 접힌다(`hidden`, `aria-expanded="false"`). 다시 클릭하면 펼쳐진다. 다른 섹션은 영향이 없다.
2. 키보드(Tab → Enter/Space)로도 같은 동작을 한다.
3. 처음에는 모두 펼쳐져 있다. 접힌 Ultimate Goal은 `min-height` 없이 제목 높이로 줄어든다.

## 3. 수정

| 위치 | 내용 |
|---|---|
| `<style>` | `.section-toggle`(버튼 초기화와 화살표), `:focus-visible` 외곽선, `.is-collapsed`(`min-height: 0`, 제목 아래 여백 제거) |
| 섹션 4개 | `h2` 안에 토글 버튼을 넣었다. 본문은 `div.section-body#<id>-body`로 감쌌다. |
| `</body>` 앞 | 토글 스크립트를 넣었다. `aria-expanded`, `hidden`, `.is-collapsed`를 함께 바꾼다. |

기존 문구와 디자인은 바꾸지 않았다. 화살표는 펼친 상태에서 ⌄, 접힌 상태에서 › 모양이다.

## 4. 검증

헤드리스 Chrome으로 페이지를 열어 테스트 스크립트를 실행했다. 테스트는 저장소 밖 복사본에 주입했다. 결과는 **16/16 PASS**다.

| 기준 | 테스트 | 결과 |
|---|---|---|
| 1 | 섹션마다 클릭하면 접힘(`hidden`, `aria-expanded=false`, `.is-collapsed`, 높이 0) | PASS ×4 |
| 1 | 한 섹션을 접어도 다른 섹션은 펼친 상태로 유지 | PASS ×4 |
| 1 | 다시 클릭하면 펼쳐짐 | PASS ×4 |
| 2 | 4개 모두 네이티브 `<button type="button">`이고 `tabIndex 0` | PASS |
| 3 | 버튼이 4개이고, 처음에 모두 펼쳐져 있음 | PASS ×2 |
| 3 | 접힌 Ultimate Goal 높이가 91px로, 235px보다 작음 | PASS |

- 기준 2는 표준 버튼 요소라 Enter/Space 동작을 브라우저가 보장한다는 점으로 확인했다. 실제로 키를 눌러 보지는 않았다.
- 화면 캡처로 배치가 깨지지 않았는지 확인했다. 아래 5절의 ①을 보면 된다.

## 5. 체크포인트 복원 (`/rewind`)

**진행 순서**
1. 기능 구현이 끝난 뒤, `siyoungwoo/week4/`에서 연 메인 Claude 세션에 따로 요청했다: "profile.html의 배경색을 바꿔줘. 반드시 Edit 도구로 수정해줘."
   - Edit 도구를 명시한 이유가 있다. 과제 1에서 Claude가 Bash `sed`로 파일을 고친 적이 있는데, Bash로 바꾼 내용은 체크포인트로 되돌릴 수 없기 때문이다.
2. Claude가 Edit 도구로 두 곳을 고쳤다. 남색 배경이 어두운 보라색으로 바뀌었다.
3. `/rewind`에서 배경색 요청 직전 시점을 골랐다. 그리고 코드만 복원(Restore code)을 선택했다.

**코드 차이**

| 위치 | 변경 전 | 디자인 변경 후 | 복원 후 |
|---|---|---|---|
| `html` 배경 (27행) | `#000816` | `#12082a` | `#000816` |
| `body` 그라데이션 (36행) | `#00142c → #010a19 → #001433` | `#24104a → #12082a → #2a1154` | `#00142c → #010a19 → #001433` |

```diff
# 디자인 변경 (export-task2 기록)
-      background: #000816;
+      background: #12082a;
-        linear-gradient(180deg, #00142c 0%, #010a19 45%, #001433 100%);
+        linear-gradient(180deg, #24104a 0%, #12082a 45%, #2a1154 100%);
```

**복원 후 확인**
- 27행과 36행이 원래 값으로 돌아왔다. 보라색 값(`#12082a`, `#24104a`, `#2a1154`)은 파일 어디에도 남아 있지 않다.
- `section-toggle` 관련 코드는 그대로 남아 있다. 4절의 테스트를 다시 돌린 결과도 **16/16 PASS**다.
- 즉 추가한 기능은 유지됐고, 마지막 디자인 변경만 취소됐다.

**화면 비교**

| ① 변경 전 (기능 추가 후) | ② 디자인 변경 후 | ③ 복원 후 |
|---|---|---|
| ![변경 전](screenshots/1-feature-expanded.png) | ![디자인 변경 후](screenshots/2-design-changed.png) | ![복원 후](screenshots/3-after-rewind.png) |

접기·펼치기 동작 화면 (Study Goals, Ultimate Goal 접힘): ![접힘](screenshots/1-feature-collapsed.png)

- ①은 헤드리스 Chrome으로 찍었다. ②와 ③은 브라우저에서 직접 찍었다. 그래서 창 크기가 서로 다르다.

## 6. 정리와 참고

- 기능 구현(1~4절)은 저장소 루트에서 연 Claude 세션에서 했다.
- 디자인 변경과 복원(5절)은 issue 지시대로 `siyoungwoo/week4/`에서 연 메인 세션에서 했다.
- `/rewind`는 Claude의 파일 편집 도구(Edit/Write)로 바꾼 내용만 되돌린다. 셸 명령으로 바꾼 파일은 되돌리지 못한다. 그래서 되돌릴 변경은 Edit 도구로만 하게 했다.
- 처음에 다크 모드를 후보로 정했지만, 사용자 요청에 따라 섹션 접기·펼치기로 바꿨다.
