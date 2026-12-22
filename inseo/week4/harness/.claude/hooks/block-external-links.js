#!/usr/bin/env node
// R3 훅: HTML 파일에 https:// 로 시작하는 외부 <script src>, <link href>를 "새로" 추가하는 Write/Edit를 차단한다.
//
// 동작 방식 (PreToolUse 이벤트, 도구 실행 전)
//   - stdin으로 이벤트 JSON을 받는다. Write는 tool_input.content, Edit는 old_string/new_string/replace_all을 쓴다.
//   - 변경 전 파일 내용(before)과 변경 후 내용(after)을 만들어 외부 리소스 참조의 개수를 비교한다.
//   - after에서 같은 참조가 before보다 늘어난 경우에만 차단한다. 이미 있던 링크(예: Google Fonts)는 막지 않는다.
//   - 차단: stderr에 이유를 쓰고 종료 코드 2 (공식 문서: PreToolUse에서 종료 코드 2는 도구 호출을 차단한다).
//   - 허용: 종료 코드 0, 출력 없음.
//
// 의존성: Node.js 내장 모듈(fs)만 사용한다. 외부 패키지 없음.
'use strict';

const fs = require('fs');

const HTML_FILE = /\.html?$/i;
const TAG = /<(script|link)\b[^>]*>/gi;
const ATTR = /(?:^|\s)(src|href)\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s"'>]+))/gi;
const ATTR_FOR = { script: 'src', link: 'href' };

// 내용에서 (태그, https URL) 개수를 센다. 키: "script|https://..."
function externalRefs(text) {
  const counts = new Map();
  for (const tag of text.match(TAG) || []) {
    const name = tag.slice(1).match(/^[a-z]+/i)[0].toLowerCase();
    ATTR.lastIndex = 0;
    let m;
    while ((m = ATTR.exec(tag)) !== null) {
      if (m[1].toLowerCase() !== ATTR_FOR[name]) continue;
      const url = (m[2] ?? m[3] ?? m[4] ?? '').trim();
      if (/^https:\/\//i.test(url)) {
        const key = name + '|' + url;
        counts.set(key, (counts.get(key) || 0) + 1);
      }
    }
  }
  return counts;
}

// Edit 결과를 계산한다. 도구와 같은 의미로 첫 번째 또는 전체 일치를 바꾼다. (String.replace의 $ 패턴을 피하려고 직접 자른다.)
function applyEdit(before, oldStr, newStr, replaceAll) {
  if (oldStr === '' || !before.includes(oldStr)) return null; // 도구 자체가 실패하므로 파일이 바뀌지 않는다.
  if (replaceAll) return before.split(oldStr).join(newStr);
  const i = before.indexOf(oldStr);
  return before.slice(0, i) + newStr + before.slice(i + oldStr.length);
}

function main(raw) {
  let input;
  try {
    input = JSON.parse(raw);
  } catch {
    // 입력을 해석할 수 없으면 검사를 보장할 수 없으므로 차단한다.
    process.stderr.write('R3 훅: 입력 JSON을 읽을 수 없어 안전을 위해 차단합니다.\n');
    process.exitCode = 2;
    return;
  }

  const tool = input.tool_name;
  const ti = input.tool_input || {};
  if (tool !== 'Write' && tool !== 'Edit') return;
  const file = ti.file_path;
  if (typeof file !== 'string' || !HTML_FILE.test(file)) return; // HTML이 아니면 대상 아님

  let before = '';
  try {
    before = fs.readFileSync(file, 'utf8');
  } catch (e) {
    if (e.code !== 'ENOENT') {
      process.stderr.write('R3 훅: 대상 파일을 읽을 수 없어 차단합니다. (' + e.code + ')\n');
      process.exitCode = 2;
      return;
    }
  }

  let after;
  if (tool === 'Write') {
    after = typeof ti.content === 'string' ? ti.content : '';
  } else {
    after = applyEdit(before, ti.old_string, ti.new_string, ti.replace_all === true);
    if (after === null) return;
  }

  const was = externalRefs(before);
  const now = externalRefs(after);
  const added = [];
  for (const [key, n] of now) {
    if (n > (was.get(key) || 0)) added.push(key.replace('|', ' '));
  }
  if (added.length === 0) return;

  process.stderr.write(
    'R3 위반: HTML에 외부 https 리소스를 추가할 수 없습니다.\n' +
      added.map((a) => '  - ' + a).join('\n') +
      '\n외부 CDN 대신 인라인 CSS/JS 또는 로컬 파일을 사용하세요. (기존에 있던 링크는 그대로 둘 수 있습니다.)\n'
  );
  process.exitCode = 2;
}

let raw = '';
process.stdin.setEncoding('utf8');
process.stdin.on('data', (c) => (raw += c));
process.stdin.on('end', () => main(raw));
