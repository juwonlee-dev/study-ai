// R3: HTML 파일에 https:// 로 시작하는 외부 <script>, <link>가 들어가면 Write/Edit을 막는 PreToolUse 훅
const fs = require("fs");

const input = JSON.parse(fs.readFileSync(0, "utf8"));
const { tool_name, tool_input = {} } = input;
const filePath = tool_input.file_path || "";

if (!/\.html?$/i.test(filePath)) process.exit(0);

// 도구 실행 후 파일에 남을 내용을 만든다
let content = "";
if (tool_name === "Write") {
  content = tool_input.content || "";
} else if (tool_name === "Edit") {
  const current = fs.existsSync(filePath) ? fs.readFileSync(filePath, "utf8") : "";
  const { old_string = "", new_string = "", replace_all } = tool_input;
  content = replace_all
    ? current.split(old_string).join(new_string)
    : current.replace(old_string, () => new_string);
}

const external = [
  /<script\b[^>]*\bsrc\s*=\s*["']?\s*https:\/\//i,
  /<link\b[^>]*\bhref\s*=\s*["']?\s*https:\/\//i,
];

if (external.some((re) => re.test(content))) {
  process.stderr.write(
    "R3 위반: HTML에 https:// 로 시작하는 외부 <script>/<link>를 넣을 수 없습니다. 필요한 코드는 파일 안에 직접 작성하세요."
  );
  process.exit(2); // exit 2 = 도구 호출 차단, stderr는 Claude에게 전달
}
process.exit(0);
