# CLAUDE.md

week4 하네스 실습 폴더입니다. 상위 `hyunjin/CLAUDE.md`의 규칙을 따르되, 아래 규칙이 우선합니다.

## 커밋 규칙 (R1)

- 커밋 메시지는 `week4: <한국어 요약>` 형식으로 작성합니다. 예: `week4: 프로필 페이지 색상 조정`
- 이 폴더에서는 상위 규칙의 `feat:`/`docs:`/`chore:` 접두어 대신 `week4:`를 씁니다.

## 강제 규칙 (참고)

아래 규칙은 부탁이 아니라 설정으로 강제됩니다. 막히면 우회하지 말고 사용자에게 알립니다.

- R2. `.env` 파일을 읽지 않습니다 → `.claude/settings.json`의 `permissions.deny`
- R3. HTML에 `https://`로 시작하는 외부 `<script>`, `<link>`를 넣지 않습니다 → `.claude/hooks/block-external-links.sh` (PreToolUse 훅)
