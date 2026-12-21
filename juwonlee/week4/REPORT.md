# 4주차 과제 2 보고서: 다크 모드 추가와 체크포인트 복원

- Issue: [#58 4주차](https://github.com/juwonlee-dev/study-ai/issues/58) 과제 2
- 사용 도구: Claude Code 2.1.353 / Claude Opus 5.5 (`claude-opus-5-5`)
- 적용 지침: Week3에서 작성한 `juwonlee/CLAUDE.md`가 세션 지침으로 로드된 메인 세션에서 진행했다.
- 결과물: `juwonlee/week4/profile.html` (Week2 `juwonlee/week2/profile.html` 복사본에 다크 모드 추가)

## 1. 탐색

Claude가 구현 전에 복사한 `profile.html`(323줄)을 읽고 다음을 확인했다.

- 색상 대부분이 `:root` CSS 변수(8-22행: `--bg`, `--card`, `--text`, `--muted`, `--accent` 등)로 정의돼 있다.
- 일부 색상은 변수가 아니라 값이 직접 들어가 있다(`.purpose > p`, `.purpose li span`, `.purpose li` 테두리, `.chip`, `.badge`, `.project p`, `.style .gray`). 변수만 바꾸면 이 요소들은 다크 모드에서 어두운 글자로 남는다.
- 페이지에 `<script>`가 없고, Issue #58은 스크립트 사용을 제한하지 않는다.
- 토글 버튼을 둘 자리로 히어로 상단(`.hero-top`)의 `.pill` 옆을 골랐다.

## 2. 계획과 검증 기준

계획: `:root[data-theme="dark"]`에서 변수를 덮어쓰고, 직접 값이 들어간 요소만 따로 덮어쓴다. 히어로 상단에 토글 버튼을 두고, 짧은 인라인 스크립트로 `data-theme`를 바꾸며 선택을 `localStorage`에 저장한다. 기본값은 라이트 모드(원본 그대로)다.

정상 동작 기준 3개:

1. 버튼을 누르면 `html[data-theme]`가 `dark`/`light`로 바뀌고, 실제 `body` 배경색과 글자색이 바뀐다.
2. 새로고침해도 선택한 테마가 유지된다(`localStorage`).
3. 다크 모드를 켜지 않은 상태(라이트 모드)는 Week2 원본과 색상이 같다.

## 3. 수정

`profile.html`에 다음을 추가했다(파일 편집 도구 4회).

- `:root[data-theme="dark"]` 변수 13개와 직접 값 요소 7곳의 다크 모드 색상
- `.hero-actions`, `.theme-toggle` 스타일
- 히어로 상단의 `<button class="theme-toggle" type="button" aria-pressed="false">다크 모드</button>`
- `</body>` 앞 인라인 스크립트: 저장된 테마 적용, 클릭 시 전환·저장, 버튼 문구와 `aria-pressed` 갱신. `localStorage` 접근은 `try/catch`로 감쌌다.

## 4. 검증

`juwonlee/`를 로컬 HTTP 서버(`python -m http.server`, 127.0.0.1)로 띄우고 Playwright(Chromium)로 열어 계산된 스타일(`getComputedStyle`)을 확인했다.

| 기준 | 결과 | 근거 |
|------|------|------|
| 1. 버튼으로 전환 | 통과 | 클릭 후 `data-theme="dark"`, `body` 배경 `rgb(246, 248, 253)` → `rgb(18, 22, 29)`, 글자색 `rgb(27, 29, 33)` → `rgb(230, 233, 239)`. 버튼 문구 "다크 모드" → "라이트 모드", `aria-pressed` `false` → `true` |
| 2. 새로고침 후 유지 | 통과 | 다크 모드에서 새로고침 후 `localStorage.theme="dark"`, `data-theme="dark"` 유지. 다시 라이트로 바꾼 뒤에도 `light/light` 유지 |
| 3. 라이트 모드 = 원본 | 통과 | `body`, `.hero`, `.card`, `.purpose`, `.purpose > p`, `.chip`, `.badge`, `.project p`, `.style .gray`, `.style .pink`, `footer`, `.kicker`, `h2` 13개 요소의 배경색·글자색이 Week2 원본과 모두 같음. 달라진 것은 추가한 버튼뿐 |

| 라이트 모드 | 다크 모드 |
|------|------|
| <img src="screenshots/1-feature-light.png" width="400" alt="다크 모드 기능 추가 후 라이트 모드 화면"> | <img src="screenshots/1-feature-dark.png" width="400" alt="다크 모드 기능 추가 후 다크 모드 화면"> |

## 5. 디자인 변경과 체크포인트 복원

1. 기능 구현과 검증이 끝난 뒤 별도 요청을 보냈다: "profile.html 배경색을 따뜻한 베이지 톤으로 바꾸고 글꼴을 명조체로 바꿔줘."
2. Claude가 메인 세션의 파일 편집 도구(Edit)로 두 줄을 바꿨다. 브라우저에서 `body` 배경 `rgb(245, 236, 220)`, `font-family` `"Nanum Myeongjo", …`로 적용된 것을 확인했다.
3. 사용자가 `/rewind`에서 디자인 변경 요청 직전 시점을 골라 코드만 복원했다.
4. 복원 후 파일을 디자인 변경 직전에 저장해 둔 사본과 `cmp`로 비교한 결과 바이트 단위로 같았다. 토글 버튼(`theme-toggle`)은 그대로 남아 있었고, 클릭 시 `dark`(`rgb(18, 22, 29)`)로 전환되고 `localStorage`에 저장됐다. 추가한 기능은 유지되고 마지막 디자인 변경만 취소됐다.

디자인 변경 diff (변경 전 → 변경 후):

```diff
     :root {
-      --bg: #f6f8fd;
+      --bg: #f5ecdc;
@@
-      font-family: "Malgun Gothic", "Apple SD Gothic Neo", "Noto Sans KR", sans-serif;
+      font-family: "Nanum Myeongjo", "Batang", "AppleMyungjo", "Noto Serif KR", serif;
```

복원 diff (변경 후 → 복원 후): 위 두 줄이 정확히 반대로 돌아갔다.

```diff
     :root {
-      --bg: #f5ecdc;
+      --bg: #f6f8fd;
@@
-      font-family: "Nanum Myeongjo", "Batang", "AppleMyungjo", "Noto Serif KR", serif;
+      font-family: "Malgun Gothic", "Apple SD Gothic Neo", "Noto Sans KR", sans-serif;
```

| 변경 전 (기능 추가 후) | 디자인 변경 후 | 복원 후 |
|------|------|------|
| <img src="screenshots/1-feature-light.png" width="260" alt="디자인 변경 전 화면"> | <img src="screenshots/2-design-changed.png" width="260" alt="베이지 배경과 명조체로 바꾼 화면"> | <img src="screenshots/3-restored.png" width="260" alt="rewind로 복원한 화면"> |

## 6. 정리

- 탐색에서 직접 값이 들어간 색상 7곳을 미리 찾아서, 변수만 바꿨을 때 생길 다크 모드 글자색 문제를 구현 전에 막았다.
- 검증은 눈으로 보는 대신 계산된 스타일 값과 `localStorage` 값을 읽어 기준마다 수치로 확인했다.
- `/rewind`의 코드 복원은 파일 편집 도구로 바꾼 내용만 되돌리므로, 디자인 변경을 기능 구현과 다른 요청으로 나눠 두면 기능은 남기고 마지막 변경만 취소할 수 있었다.
