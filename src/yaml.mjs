/**
 * Strict, zero-dependency YAML subset parser for harness-index frontmatter and taxonomy.yaml.
 * Supports mappings, block/flow sequences, inline flow objects, quoted scalars,
 * literal/folded block scalars, numbers, booleans, null, and whitespace-preceded comments.
 */

function stripComment(line) {
  let quote = null;
  let escape = false;
  for (let i = 0; i < line.length; i += 1) {
    const ch = line[i];
    if (escape) {
      escape = false;
      continue;
    }
    if (quote === '"' && ch === '\\') {
      escape = true;
      continue;
    }
    if (quote) {
      if (ch === quote) quote = null;
      continue;
    }
    if (ch === '"' || ch === "'") {
      quote = ch;
      continue;
    }
    if (ch === '#' && (i === 0 || line[i - 1] === ' ' || line[i - 1] === '\t')) {
      return line.slice(0, i);
    }
  }
  return line;
}

function unescapeDoubleQuoted(raw) {
  let out = '';
  for (let i = 0; i < raw.length; i += 1) {
    const ch = raw[i];
    if (ch !== '\\') {
      out += ch;
      continue;
    }
    const next = raw[i + 1];
    if (next === undefined) throw new Error('Trailing backslash in double-quoted YAML string');
    i += 1;
    switch (next) {
      case 'n': out += '\n'; break;
      case 'r': out += '\r'; break;
      case 't': out += '\t'; break;
      case '\\': out += '\\'; break;
      case '"': out += '"'; break;
      case '/': out += '/'; break;
      case 'u': {
        const hex = raw.slice(i + 1, i + 5);
        if (!/^[0-9a-fA-F]{4}$/.test(hex)) {
          throw new Error(`Invalid unicode escape \\u${hex} in YAML string`);
        }
        out += String.fromCharCode(Number.parseInt(hex, 16));
        i += 4;
        break;
      }
      default:
        out += next;
    }
  }
  return out;
}

function splitTopLevel(input, delimiter) {
  const parts = [];
  let buf = '';
  let quote = null;
  let escape = false;
  let depth = 0;
  for (let i = 0; i < input.length; i += 1) {
    const ch = input[i];
    if (escape) {
      buf += ch;
      escape = false;
      continue;
    }
    if (quote === '"' && ch === '\\') {
      buf += ch;
      escape = true;
      continue;
    }
    if (quote) {
      buf += ch;
      if (ch === quote) quote = null;
      continue;
    }
    if (ch === '"' || ch === "'") {
      quote = ch;
      buf += ch;
      continue;
    }
    if (ch === '[' || ch === '{') depth += 1;
    if (ch === ']' || ch === '}') depth -= 1;
    if (depth < 0) throw new Error(`Unbalanced closing bracket in flow YAML: ${input}`);
    if (ch === delimiter && depth === 0) {
      parts.push(buf);
      buf = '';
      continue;
    }
    buf += ch;
  }
  if (quote) throw new Error(`Unterminated quote in flow YAML: ${input}`);
  if (depth !== 0) throw new Error(`Unbalanced brackets in flow YAML: ${input}`);
  parts.push(buf);
  return parts;
}

function findMappingColon(text) {
  let quote = null;
  let escape = false;
  let depth = 0;
  for (let i = 0; i < text.length; i += 1) {
    const ch = text[i];
    if (escape) {
      escape = false;
      continue;
    }
    if (quote === '"' && ch === '\\') {
      escape = true;
      continue;
    }
    if (quote) {
      if (ch === quote) quote = null;
      continue;
    }
    if (ch === '"' || ch === "'") {
      quote = ch;
      continue;
    }
    if (ch === '[' || ch === '{') depth += 1;
    if (ch === ']' || ch === '}') depth -= 1;
    if (depth === 0 && ch === ':' && (i + 1 === text.length || text[i + 1] === ' ' || text[i + 1] === '\t')) {
      return i;
    }
  }
  return -1;
}

function parseScalar(raw, lineNo) {
  const s = raw.trim();
  if (s === '') return '';
  if (s.startsWith('"')) {
    if (!s.endsWith('"') || s.length < 2) {
      throw new Error(`Unterminated double-quoted string at YAML line ${lineNo}`);
    }
    return unescapeDoubleQuoted(s.slice(1, -1));
  }
  if (s.startsWith("'")) {
    if (!s.endsWith("'") || s.length < 2) {
      throw new Error(`Unterminated single-quoted string at YAML line ${lineNo}`);
    }
    return s.slice(1, -1).replace(/''/g, "'");
  }
  if (s.startsWith('[')) {
    if (!s.endsWith(']')) {
      throw new Error(`Unbalanced flow sequence at YAML line ${lineNo}`);
    }
    const inner = s.slice(1, -1).trim();
    if (!inner) return [];
    return splitTopLevel(inner, ',').map((part) => parseScalar(part, lineNo)).filter((v, idx, arr) => !(idx === arr.length - 1 && v === ''));
  }
  if (s.startsWith('{')) {
    if (!s.endsWith('}')) {
      throw new Error(`Unbalanced flow mapping at YAML line ${lineNo}`);
    }
    const inner = s.slice(1, -1).trim();
    const obj = {};
    if (!inner) return obj;
    for (const part of splitTopLevel(inner, ',')) {
      const trimmed = part.trim();
      if (!trimmed) continue;
      const colonIdx = findMappingColon(trimmed);
      if (colonIdx === -1) throw new Error(`Invalid flow mapping entry "${trimmed}" at YAML line ${lineNo}`);
      const key = String(parseKey(trimmed.slice(0, colonIdx).trim(), lineNo));
      obj[key] = parseScalar(trimmed.slice(colonIdx + 1), lineNo);
    }
    return obj;
  }
  if (s === 'true') return true;
  if (s === 'false') return false;
  if (s === 'null' || s === '~') return null;
  if (/^-?(?:0|[1-9]\d*)(?:\.\d+)?(?:[eE][+-]?\d+)?$/.test(s)) {
    const num = Number(s);
    if (Number.isFinite(num)) return num;
  }
  return s;
}

const FORBIDDEN_KEYS = new Set(['__proto__', 'constructor', 'prototype']);

function assertSafeKey(key, lineNo) {
  if (FORBIDDEN_KEYS.has(key)) {
    throw new Error(`Forbidden YAML key "${key}" at line ${lineNo}`);
  }
  return key;
}

function parseKey(raw, lineNo) {
  const s = raw.trim();
  if (!s) throw new Error(`Empty YAML key at line ${lineNo}`);
  if ((s.startsWith('"') && s.endsWith('"')) || (s.startsWith("'") && s.endsWith("'"))) {
    return assertSafeKey(String(parseScalar(s, lineNo)), lineNo);
  }
  return assertSafeKey(s, lineNo);
}

function parseBlockScalar(lines, startIdx, parentIndent, indicator) {
  const folded = indicator.startsWith('>');
  const chomp = indicator.endsWith('-') ? 'strip' : indicator.endsWith('+') ? 'keep' : 'clip';
  const body = [];
  let blockIndent = null;
  let i = startIdx;

  while (i < lines.length) {
    const line = lines[i];
    if (line.raw.trim() === '') {
      body.push({ blank: true, text: '' });
      i += 1;
      continue;
    }
    if (line.indent <= parentIndent) break;
    if (blockIndent === null) blockIndent = line.indent;
    if (line.indent < blockIndent) break;
    body.push({ blank: false, text: line.raw.slice(blockIndent) });
    i += 1;
  }

  let end = body.length;
  while (end > 0 && body[end - 1].blank) end -= 1;
  const trailingBlanks = body.length - end;
  const trimmed = body.slice(0, end);

  let text;
  if (folded) {
    const out = [];
    for (let j = 0; j < trimmed.length; j += 1) {
      if (trimmed[j].blank) {
        out.push('\n');
      } else if (j > 0 && !trimmed[j - 1].blank) {
        out.push(` ${trimmed[j].text}`);
      } else {
        out.push(trimmed[j].text);
      }
    }
    text = out.join('');
  } else {
    text = trimmed.map((b) => (b.blank ? '' : b.text)).join('\n');
  }

  if (chomp === 'keep') {
    text += '\n'.repeat(trailingBlanks + (trimmed.length > 0 ? 1 : 0));
  } else if (chomp === 'clip' && trimmed.length > 0) {
    text += '\n';
  }

  return { value: text, nextIdx: i };
}

function prepareLines(source) {
  const normalized = source.replace(/\r\n/g, '\n').replace(/\r/g, '\n');
  return normalized.split('\n').map((raw, idx) => {
    const stripped = stripComment(raw);
    const trimmedRight = stripped.replace(/\s+$/, '');
    const leading = raw.match(/^[ \t]*/)[0];
    if (leading.includes('\t')) {
      throw new Error(`Tab indentation is not allowed in YAML at line ${idx + 1}`);
    }
    const indent = leading.length;
    return {
      lineNo: idx + 1,
      raw,
      content: trimmedRight.slice(indent),
      indent,
      isEmpty: trimmedRight.trim() === ''
    };
  });
}

function nextNonEmpty(lines, idx) {
  let i = idx;
  while (i < lines.length && lines[i].isEmpty) i += 1;
  return i;
}

function parseBlock(lines, startIdx, expectedIndent) {
  const idx = nextNonEmpty(lines, startIdx);
  if (idx >= lines.length || lines[idx].indent < expectedIndent) {
    return { value: null, nextIdx: idx };
  }
  const line = lines[idx];
  if (line.content === '-' || line.content.startsWith('- ')) {
    return parseSequence(lines, idx, line.indent);
  }
  if (findMappingColon(line.content) !== -1) {
    return parseMapping(lines, idx, line.indent);
  }
  return { value: parseScalar(line.content, line.lineNo), nextIdx: idx + 1 };
}

function parseSequence(lines, startIdx, seqIndent) {
  const arr = [];
  let i = startIdx;

  while (true) {
    i = nextNonEmpty(lines, i);
    if (i >= lines.length) break;
    const line = lines[i];
    if (line.indent < seqIndent) break;
    if (line.indent > seqIndent) {
      throw new Error(`Unexpected indentation (${line.indent} > ${seqIndent}) in sequence at YAML line ${line.lineNo}`);
    }
    if (line.content !== '-' && !line.content.startsWith('- ')) {
      break;
    }

    const afterDash = line.content.length === 1 ? '' : line.content.slice(2);
    const trimmedAfterDash = afterDash.trim();

    if (trimmedAfterDash === '') {
      const child = parseBlock(lines, i + 1, seqIndent + 1);
      arr.push(child.value);
      i = child.nextIdx;
      continue;
    }

    if (/^[|>][+-]?$/.test(trimmedAfterDash)) {
      const scalar = parseBlockScalar(lines, i + 1, seqIndent, trimmedAfterDash);
      arr.push(scalar.value);
      i = scalar.nextIdx;
      continue;
    }

    const colonIdx = findMappingColon(afterDash);
    if (colonIdx !== -1 && !afterDash.trimStart().startsWith('{') && !afterDash.trimStart().startsWith('"') && !afterDash.trimStart().startsWith("'")) {
      const entryIndent = seqIndent + 2;
      const obj = {};
      const key = parseKey(afterDash.slice(0, colonIdx), line.lineNo);
      const rest = afterDash.slice(colonIdx + 1).trim();

      if (rest === '') {
        const nextIdx = nextNonEmpty(lines, i + 1);
        if (nextIdx < lines.length && lines[nextIdx].indent >= entryIndent) {
          const nested = parseBlock(lines, nextIdx, lines[nextIdx].indent);
          obj[key] = nested.value;
          i = nested.nextIdx;
        } else {
          obj[key] = null;
          i += 1;
        }
      } else if (/^[|>][+-]?$/.test(rest)) {
        const scalar = parseBlockScalar(lines, i + 1, seqIndent, rest);
        obj[key] = scalar.value;
        i = scalar.nextIdx;
      } else {
        obj[key] = parseScalar(rest, line.lineNo);
        i += 1;
      }

      const contIdx = nextNonEmpty(lines, i);
      if (contIdx < lines.length && lines[contIdx].indent >= entryIndent && !(lines[contIdx].indent === seqIndent && (lines[contIdx].content === '-' || lines[contIdx].content.startsWith('- ')))) {
        const more = parseMapping(lines, contIdx, lines[contIdx].indent);
        if (more.value && typeof more.value === 'object' && !Array.isArray(more.value)) {
          Object.assign(obj, more.value);
        }
        i = more.nextIdx;
      }
      arr.push(obj);
      continue;
    }

    arr.push(parseScalar(afterDash, line.lineNo));
    i += 1;
  }

  return { value: arr, nextIdx: i };
}

function parseMapping(lines, startIdx, mapIndent) {
  const obj = {};
  let i = startIdx;

  while (true) {
    i = nextNonEmpty(lines, i);
    if (i >= lines.length) break;
    const line = lines[i];
    if (line.indent < mapIndent) break;
    if (line.indent > mapIndent) {
      throw new Error(`Unexpected indentation (${line.indent} > ${mapIndent}) in mapping at YAML line ${line.lineNo}`);
    }
    if (line.content === '-' || line.content.startsWith('- ')) break;

    const colonIdx = findMappingColon(line.content);
    if (colonIdx === -1) {
      throw new Error(`Expected mapping key: value at YAML line ${line.lineNo}: "${line.content}"`);
    }

    const key = parseKey(line.content.slice(0, colonIdx), line.lineNo);
    const rest = line.content.slice(colonIdx + 1).trim();

    if (rest === '') {
      const nextIdx = nextNonEmpty(lines, i + 1);
      if (nextIdx < lines.length && lines[nextIdx].indent > mapIndent) {
        const child = parseBlock(lines, nextIdx, lines[nextIdx].indent);
        obj[key] = child.value;
        i = child.nextIdx;
      } else if (nextIdx < lines.length && lines[nextIdx].indent === mapIndent && (lines[nextIdx].content === '-' || lines[nextIdx].content.startsWith('- '))) {
        // YAML allows zero-indent sequence under mapping key
        const seq = parseSequence(lines, nextIdx, mapIndent);
        obj[key] = seq.value;
        i = seq.nextIdx;
      } else {
        obj[key] = null;
        i += 1;
      }
      continue;
    }

    if (/^[|>][+-]?$/.test(rest)) {
      const scalar = parseBlockScalar(lines, i + 1, mapIndent, rest);
      obj[key] = scalar.value;
      i = scalar.nextIdx;
      continue;
    }

    obj[key] = parseScalar(rest, line.lineNo);
    i += 1;
  }

  return { value: obj, nextIdx: i };
}

export function parseYaml(source) {
  const lines = prepareLines(source);
  const firstIdx = nextNonEmpty(lines, 0);
  if (firstIdx >= lines.length) return {};
  const result = parseBlock(lines, firstIdx, lines[firstIdx].indent);
  const trailing = nextNonEmpty(lines, result.nextIdx);
  if (trailing < lines.length) {
    throw new Error(`Unexpected trailing YAML content at line ${lines[trailing].lineNo}: "${lines[trailing].content}"`);
  }
  return result.value;
}
