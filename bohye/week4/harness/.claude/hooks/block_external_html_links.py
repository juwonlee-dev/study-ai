#!/usr/bin/env python3
"""
R3 강제 훅: HTML 파일에 https:// 로 시작하는 외부 <script>/<link> 를 추가하지 못하게 막는다.

Claude Code PreToolUse 훅으로 등록되어 Write/Edit 도구 호출 직전에 실행된다.
stdin으로 받은 tool_input에서 대상이 .html 파일이고, 새로 들어가는 내용에
<script src="https://...">, <link href="https://..."> 패턴이 있으면 종료코드 2로
도구 호출을 차단한다.
"""
import json
import re
import sys

EXTERNAL_LINK_PATTERN = re.compile(
    r"<(script|link)\b[^>]*\b(?:src|href)\s*=\s*[\"']https://",
    re.IGNORECASE,
)


def main():
    try:
        payload = json.load(sys.stdin)
    except json.JSONDecodeError:
        sys.exit(0)

    tool_name = payload.get("tool_name", "")
    tool_input = payload.get("tool_input") or {}

    file_path = (tool_input.get("file_path") or "").lower()
    if not file_path.endswith(".html"):
        sys.exit(0)

    if tool_name == "Write":
        content = tool_input.get("content") or ""
    elif tool_name == "Edit":
        content = tool_input.get("new_string") or ""
    else:
        sys.exit(0)

    if EXTERNAL_LINK_PATTERN.search(content):
        print(
            "차단(R3): HTML에 https:// 로 시작하는 외부 <script>/<link>는 추가할 수 없습니다.",
            file=sys.stderr,
        )
        sys.exit(2)

    sys.exit(0)


if __name__ == "__main__":
    main()
