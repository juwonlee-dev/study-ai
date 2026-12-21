// R3: HTML 파일에 https:// 로 시작하는 외부 <script>, <link>를 넣지 못하게 막는다.
// PreToolUse 훅: 표준입력으로 도구 호출 JSON을 받고, 위반이면 exit 2로 차단한다.
let raw = "";
process.stdin.on("data", (c) => (raw += c));
process.stdin.on("end", () => {
  const input = JSON.parse(raw);
  const ti = input.tool_input || {};

  if (!/\.html?$/i.test(ti.file_path || "")) process.exit(0);

  const edits = ti.edits ? ti.edits.map((e) => e.new_string) : [];
  const text = [ti.content, ti.new_string, ...edits].filter(Boolean).join("\n");

  const external =
    /<script\b[^>]*\bsrc\s*=\s*["']?https:\/\//i.test(text) ||
    /<link\b[^>]*\bhref\s*=\s*["']?https:\/\//i.test(text);

  if (external) {
    console.error(
      "R3 위반: HTML에 https:// 외부 <script>/<link>를 넣을 수 없습니다. 로컬 파일이나 인라인 코드를 사용하세요."
    );
    process.exit(2);
  }
  process.exit(0);
});
