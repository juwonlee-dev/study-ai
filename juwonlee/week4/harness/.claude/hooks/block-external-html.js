// R3: HTML 파일에 https:// 로 시작하는 외부 <script>, <link>를 넣지 못하게 막는다.
let raw = '';
process.stdin.on('data', (chunk) => (raw += chunk));
process.stdin.on('end', () => {
  const input = JSON.parse(raw).tool_input || {};
  if (!/\.html?$/i.test(input.file_path || '')) process.exit(0);

  const texts = [input.content, input.new_string, ...(input.edits || []).map((e) => e.new_string)];
  const pattern = /<(script|link)\b[^>]*\b(src|href)\s*=\s*["']?https:\/\//i;

  if (texts.some((t) => t && pattern.test(t))) {
    console.error('R3 위반: HTML에 https:// 외부 <script>/<link>를 넣을 수 없습니다. 로컬 파일이나 인라인 코드로 작성하세요.');
    process.exit(2);
  }
});
