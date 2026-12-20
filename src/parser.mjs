import fs from 'node:fs';
import path from 'node:path';
import { parseYaml } from './yaml.mjs';

export function splitFrontmatter(markdown, filePath = 'unknown') {
  const normalized = markdown.replace(/\r\n/g, '\n').replace(/\r/g, '\n');
  if (!normalized.startsWith('---\n')) {
    throw new Error(`${filePath}: missing opening YAML frontmatter delimiter "---"`);
  }
  const endIdx = normalized.indexOf('\n---\n', 4);
  const eofIdx = endIdx === -1 && normalized.endsWith('\n---') ? normalized.length - 4 : endIdx;
  if (eofIdx === -1) {
    throw new Error(`${filePath}: missing closing YAML frontmatter delimiter "---"`);
  }
  const frontmatterRaw = normalized.slice(4, eofIdx);
  const body = (endIdx === -1 ? '' : normalized.slice(endIdx + 5)).trim();
  const data = parseYaml(frontmatterRaw);
  if (!data || typeof data !== 'object' || Array.isArray(data)) {
    throw new Error(`${filePath}: frontmatter must parse to a YAML mapping`);
  }
  return { data, body, raw: normalized };
}

export function extractMarkdownSections(body) {
  const sections = {};
  const lines = body.split('\n');
  let current = 'overview';
  let buf = [];
  for (const line of lines) {
    const m = line.match(/^##\s+(.+)$/);
    if (m) {
      if (buf.length > 0) {
        sections[current] = buf.join('\n').trim();
      }
      current = m[1].trim().toLowerCase().replace(/[^a-z0-9]+/g, '_').replace(/^_|_$/g, '');
      buf = [];
    } else {
      buf.push(line);
    }
  }
  if (buf.length > 0 || current !== 'overview') {
    sections[current] = buf.join('\n').trim();
  }
  return sections;
}

function listMarkdownFilesRecursive(dir) {
  if (!fs.existsSync(dir)) return [];
  const results = [];
  const entries = fs.readdirSync(dir, { withFileTypes: true }).sort((a, b) => a.name.localeCompare(b.name));
  for (const entry of entries) {
    if (entry.name.startsWith('.')) continue;
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      results.push(...listMarkdownFilesRecursive(full));
    } else if (entry.isFile() && entry.name.endsWith('.md')) {
      results.push(full);
    }
  }
  return results;
}

function loadCollection(rootDir, subdir, kind) {
  const base = path.join(rootDir, subdir);
  const files = listMarkdownFilesRecursive(base);
  return files.map((absPath) => {
    const relPath = path.relative(rootDir, absPath).split(path.sep).join('/');
    const content = fs.readFileSync(absPath, 'utf8');
    const { data, body, raw } = splitFrontmatter(content, relPath);
    const parentDir = path.basename(path.dirname(absPath));
    const fileSlug = path.basename(absPath, '.md');
    return {
      kind,
      relPath,
      absPath,
      parentDir,
      fileSlug,
      frontmatter: data,
      body,
      raw,
      sections: extractMarkdownSections(body)
    };
  });
}

export function loadCorpus(rootDir) {
  const techniques = loadCollection(rootDir, 'techniques', 'technique');
  const recipes = loadCollection(rootDir, 'recipes', 'recipe');
  const playbooks = loadCollection(rootDir, 'playbooks', 'playbook');
  const openProblems = loadCollection(rootDir, 'open-problems', 'open_problem');
  const labs = loadCollection(rootDir, 'labs', 'lab');

  return {
    techniques,
    recipes,
    playbooks,
    openProblems,
    labs
  };
}
