const state = {
  manifest: null,
  taxonomy: null,
  techniques: [],
  recipes: [],
  playbooks: [],
  openProblems: [],
  labs: [],
  sources: [],
  selectedStack: new Set(),
  copyMode: 'mcp'
};

function escapeHtml(value) {
  return String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function safeHttpsUrl(value) {
  try {
    const u = new URL(String(value));
    if (u.protocol === 'https:' || u.protocol === 'http:') return u.toString();
  } catch {
    return '#';
  }
  return '#';
}

function jcsStringify(value) {
  if (value === null || value === undefined) return 'null';
  if (typeof value === 'boolean') return value ? 'true' : 'false';
  if (typeof value === 'number') {
    if (!Number.isFinite(value)) throw new TypeError(`Non-finite number: ${value}`);
    return JSON.stringify(value);
  }
  if (typeof value === 'string') return JSON.stringify(value);
  if (Array.isArray(value)) {
    return `[${value.map((item) => (item === undefined ? 'null' : jcsStringify(item))).join(',')}]`;
  }
  if (typeof value === 'object') {
    const keys = Object.keys(value)
      .filter((k) => value[k] !== undefined)
      .sort((a, b) => (a < b ? -1 : a > b ? 1 : 0));
    return `{${keys.map((k) => `${JSON.stringify(k)}:${jcsStringify(value[k])}`).join(',')}}`;
  }
  throw new TypeError(`Unsupported type: ${typeof value}`);
}

function bytesToHex(bytes) {
  return Array.from(new Uint8Array(bytes))
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('');
}

function base64ToBytes(b64) {
  const binary = atob(b64);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i += 1) bytes[i] = binary.charCodeAt(i);
  return bytes;
}

async function sha256Bytes(input) {
  const data = typeof input === 'string' ? new TextEncoder().encode(input) : input;
  return new Uint8Array(await crypto.subtle.digest('SHA-256', data));
}

async function sha256Hex(input) {
  return bytesToHex(await sha256Bytes(input));
}

function concatBytes(...arrays) {
  const total = arrays.reduce((sum, a) => sum + a.length, 0);
  const out = new Uint8Array(total);
  let offset = 0;
  for (const arr of arrays) {
    out.set(arr, offset);
    offset += arr.length;
  }
  return out;
}

async function computeMerkleRootBrowser(entries) {
  const sorted = [...entries].sort((a, b) => {
    const ka = `${a.kind}:${a.id}`;
    const kb = `${b.kind}:${b.id}`;
    return ka < kb ? -1 : ka > kb ? 1 : 0;
  });
  if (sorted.length === 0) return sha256Hex(new Uint8Array([0x02]));
  let level = await Promise.all(
    sorted.map(async (entry) => {
      const leafPayload = jcsStringify({ id: entry.id, kind: entry.kind, sha256: entry.sha256 });
      return sha256Bytes(concatBytes(new Uint8Array([0x00]), new TextEncoder().encode(leafPayload)));
    })
  );
  while (level.length > 1) {
    const next = [];
    for (let i = 0; i < level.length; i += 2) {
      if (i + 1 < level.length) {
        next.push(await sha256Bytes(concatBytes(new Uint8Array([0x01]), level[i], level[i + 1])));
      } else {
        next.push(level[i]);
      }
    }
    level = next;
  }
  return bytesToHex(level[0]);
}

function getCopySnippets() {
  const base = state.manifest?.signed_payload?.base_url || 'https://harness-index-beige.vercel.app';
  const sampleIds = state.techniques.slice(0, 2).map((t) => t.id).join(',') || 'context-compaction-livelock-guard,ed25519-jcs-merkle-seal';
  return {
    mcp: `${base}/mcp`,
    cli: 'node src/cli.mjs search livelock',
    api: `${base}/api/v1/search?q=livelock`,
    jsonl: `${base}/api/v1/index.jsonl`,
    graph: `${base}/api/v1/check-stack?ids=${sampleIds}`,
    verify: 'node verify.mjs dist/api/v1/manifest.json'
  };
}

function initTheme() {
  const stored = localStorage.getItem('hi-theme');
  const theme = stored === 'light' ? 'light' : 'dark';
  document.documentElement.setAttribute('data-theme', theme);
  const label = document.getElementById('theme-label');
  label.textContent = theme === 'dark' ? 'Quartz Light' : 'Black Amethyst';
}

function toggleTheme() {
  const current = document.documentElement.getAttribute('data-theme') || 'dark';
  const next = current === 'dark' ? 'light' : 'dark';
  document.documentElement.setAttribute('data-theme', next);
  localStorage.setItem('hi-theme', next);
  document.getElementById('theme-label').textContent = next === 'dark' ? 'Quartz Light' : 'Black Amethyst';
}

function renderMetaBar() {
  const p = state.manifest?.signed_payload;
  if (!p) return;
  document.getElementById('meta-rev').textContent = `REV ${p.version}`;
  document.getElementById('meta-techniques').textContent = `TECHNIQUES ${p.counts.techniques}`;
  document.getElementById('meta-edges').textContent = `EDGES ${p.counts.edges}`;
  document.getElementById('meta-recipes').textContent = `RECIPES ${p.counts.recipes}`;
  document.getElementById('meta-labs').textContent = `LABS ${p.counts.labs}`;
  document.getElementById('meta-sources').textContent = `SOURCES ${p.counts.sources}`;
  document.getElementById('meta-seal').textContent = `${state.manifest.seal.algorithm.toUpperCase()} SEALED`;
}

function populateSelects() {
  const tax = state.taxonomy;
  if (!tax) return;

  const pillarSel = document.getElementById('filter-pillar');
  const probPillarSel = document.getElementById('problem-pillar');
  for (const p of tax.pillars || []) {
    const opt = `<option value="${escapeHtml(p.id)}">${escapeHtml(p.id)}: ${escapeHtml(p.label)}</option>`;
    pillarSel.insertAdjacentHTML('beforeend', opt);
    probPillarSel.insertAdjacentHTML('beforeend', opt);
  }

  const regimeSel = document.getElementById('filter-regime');
  for (const r of tax.horizon_regimes || []) {
    regimeSel.insertAdjacentHTML('beforeend', `<option value="${escapeHtml(r)}">${escapeHtml(r)}</option>`);
  }

  const tierSel = document.getElementById('filter-tier');
  for (const t of tax.evidence_tiers || []) {
    tierSel.insertAdjacentHTML('beforeend', `<option value="${escapeHtml(t.id)}">${escapeHtml(t.label)}</option>`);
  }

  const symSel = document.getElementById('filter-symptom');
  const pbSymSel = document.getElementById('playbook-symptom');
  for (const s of tax.failure_symptoms || []) {
    const opt = `<option value="${escapeHtml(s.id)}">${escapeHtml(s.label)}</option>`;
    symSel.insertAdjacentHTML('beforeend', opt);
    pbSymSel.insertAdjacentHTML('beforeend', opt);
  }
}

async function fetchTechniques() {
  const params = new URLSearchParams();
  const q = document.getElementById('tech-search').value.trim();
  const pillar = document.getElementById('filter-pillar').value;
  const regime = document.getElementById('filter-regime').value;
  const tier = document.getElementById('filter-tier').value;
  const symptom = document.getElementById('filter-symptom').value;
  const proofOnly = document.getElementById('filter-proof').checked;
  if (q) params.set('q', q);
  if (pillar) params.set('pillar', pillar);
  if (regime) params.set('horizon_regime', regime);
  if (tier) params.set('evidence_tier', tier);
  if (symptom) params.set('symptom', symptom);
  if (proofOnly) params.set('has_proof', 'true');
  params.set('limit', '200');

  const res = await fetch(`/api/v1/search?${params.toString()}`);
  const data = await res.json();
  renderTechniques(data.results || [], data.total || 0);
}

function renderTechniques(items, total) {
  document.getElementById('tech-facet-summary').textContent = `Showing ${items.length} of ${total} techniques`;
  const container = document.getElementById('tech-list');
  if (items.length === 0) {
    container.innerHTML = '<div class="card"><h3>No matching techniques</h3><p>Broaden your search query or clear one of the sidebar facets.</p></div>';
    return;
  }
  container.innerHTML = items
    .map(
      (t) => `
      <article class="card card-clickable" data-tech-id="${escapeHtml(t.id)}" tabindex="0" role="button" aria-label="Open ${escapeHtml(t.title)}">
        <div class="card-meta">
          <span class="badge badge-pillar">${escapeHtml(t.pillar)} / ${escapeHtml(t.category)}</span>
          <span class="badge badge-tier">${escapeHtml(t.evidence_tier)}</span>
          ${t.has_proof ? '<span class="badge badge-proof">PROOF</span>' : ''}
        </div>
        <h3>${escapeHtml(t.title)}</h3>
        <p>${escapeHtml(t.summary)}</p>
        <div class="card-footer">
          <span>${escapeHtml(t.verdict)}</span>
          <span>${t.observation_count} obs | ${escapeHtml(t.era)}</span>
        </div>
      </article>`
    )
    .join('');

  for (const el of container.querySelectorAll('[data-tech-id]')) {
    const open = () => openTechniqueDrawer(el.getAttribute('data-tech-id'));
    el.addEventListener('click', open);
    el.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        open();
      }
    });
  }
}

async function openTechniqueDrawer(id) {
  const res = await fetch(`/api/v1/techniques/${encodeURIComponent(id)}`);
  if (!res.ok) return;
  const t = await res.json();
  document.getElementById('drawer-kicker').textContent = `${t.pillar} / ${t.category} | ${t.evidence_tier} | ${t.verdict}`;
  document.getElementById('drawer-title').textContent = t.title;

  const n = t.neighbors || {};
  const renderNeighborChips = (label, list) => {
    if (!list || list.length === 0) return '';
    return `<div><div class="facet-label">${escapeHtml(label)}</div>${list
      .map(
        (item) => `<button type="button" class="neighbor-chip" data-jump-id="${escapeHtml(item.id)}">${escapeHtml(item.title)}</button>`
      )
      .join('')}</div>`;
  };

  const proofHtml = t.proof_cmd
    ? `<div class="drawer-section">
        <h4>Executable Proof Hook</h4>
        <div class="proof-box">
          <code>${escapeHtml(t.proof_cmd)}</code>
          <button type="button" class="ghost-btn" id="drawer-copy-proof">Copy</button>
        </div>
      </div>`
    : '';

  const obsHtml = (t.observations || [])
    .map(
      (o) => `
      <div class="obs-item">
        <div>${escapeHtml(o.claim)}</div>
        <div class="obs-meta">
          <span><strong>Metric:</strong> ${escapeHtml(o.metric)}</span>
          <span><strong>Locator:</strong> ${escapeHtml(o.locator)}</span>
          <a href="${safeHttpsUrl(o.source_url)}" target="_blank" rel="noopener noreferrer">Source</a>
        </div>
      </div>`
    )
    .join('');

  const neighborsHtml = [
    renderNeighborChips('Requires', n.requires),
    renderNeighborChips('Required By', n.required_by),
    renderNeighborChips('Synergizes With', n.synergizes_with),
    renderNeighborChips('Conflicts With', n.conflicts_with),
    renderNeighborChips('Evolved From', n.ancestors),
    renderNeighborChips('Evolved Into', n.descendants)
  ]
    .filter(Boolean)
    .join('');

  document.getElementById('drawer-body').innerHTML = `
    <div class="card-meta">
      ${t.horizon_regimes.map((r) => `<span class="badge">${escapeHtml(r)}</span>`).join('')}
      ${t.optimizes.map((a) => `<span class="badge badge-tier">${escapeHtml(a)}</span>`).join('')}
      ${t.symptoms.map((s) => `<span class="badge badge-warn">${escapeHtml(s)}</span>`).join('')}
    </div>
    <p>${escapeHtml(t.summary)}</p>
    ${proofHtml}
    <div class="drawer-section">
      <h4>Grounded Observations (${(t.observations || []).length})</h4>
      ${obsHtml}
    </div>
    <div class="drawer-section">
      <h4>Typed Lite-Graph Neighbors</h4>
      ${neighborsHtml || '<p class="muted-mono">No incident graph edges recorded.</p>'}
    </div>
    <div class="drawer-section">
      <h4>Specification Notes</h4>
      <pre class="prose-pre">${escapeHtml(t.body || '')}</pre>
    </div>
  `;

  const copyProofBtn = document.getElementById('drawer-copy-proof');
  if (copyProofBtn) {
    copyProofBtn.addEventListener('click', () => {
      navigator.clipboard?.writeText(t.proof_cmd).catch(() => {});
      copyProofBtn.textContent = 'Copied';
      setTimeout(() => { copyProofBtn.textContent = 'Copy'; }, 1200);
    });
  }
  for (const chip of document.querySelectorAll('#drawer-body [data-jump-id]')) {
    chip.addEventListener('click', () => openTechniqueDrawer(chip.getAttribute('data-jump-id')));
  }

  document.getElementById('drawer-backdrop').hidden = false;
  const drawer = document.getElementById('detail-drawer');
  drawer.classList.add('open');
  drawer.setAttribute('aria-hidden', 'false');
}

function closeDrawer() {
  document.getElementById('drawer-backdrop').hidden = true;
  const drawer = document.getElementById('detail-drawer');
  drawer.classList.remove('open');
  drawer.setAttribute('aria-hidden', 'true');
}

function renderStackPicker() {
  const picker = document.getElementById('stack-picker');
  picker.innerHTML = state.techniques
    .map(
      (t) => `
      <label class="picker-item ${state.selectedStack.has(t.id) ? 'selected' : ''}" data-pick-id="${escapeHtml(t.id)}">
        <input type="checkbox" ${state.selectedStack.has(t.id) ? 'checked' : ''} />
        <div>
          <div style="font-size:13px;font-weight:600;">${escapeHtml(t.title)}</div>
          <div class="muted-mono">${escapeHtml(t.pillar)} | ${escapeHtml(t.category)}</div>
        </div>
      </label>`
    )
    .join('');

  for (const item of picker.querySelectorAll('[data-pick-id]')) {
    const id = item.getAttribute('data-pick-id');
    const cb = item.querySelector('input');
    cb.addEventListener('change', () => {
      if (cb.checked) state.selectedStack.add(id);
      else state.selectedStack.delete(id);
      item.classList.toggle('selected', cb.checked);
      document.getElementById('stack-selected-count').textContent = `${state.selectedStack.size} selected`;
    });
  }
  document.getElementById('stack-selected-count').textContent = `${state.selectedStack.size} selected`;
}

async function runStackCheck() {
  const resultEl = document.getElementById('stack-result');
  const ids = [...state.selectedStack];
  if (ids.length === 0) {
    resultEl.innerHTML = '<p class="muted-mono">Select at least one technique above, then run Stack Check.</p>';
    return;
  }
  const res = await fetch(`/api/v1/check-stack?ids=${encodeURIComponent(ids.join(','))}`);
  const r = await res.json();
  const badgeCls = r.status === 'clean' ? 'badge-proof' : r.status === 'conflict' ? 'badge-danger' : 'badge-warn';

  const listOrNone = (arr, fmt) =>
    arr && arr.length ? `<ul class="clean-list">${arr.map((x) => `<li>${fmt(x)}</li>`).join('')}</ul>` : '<span class="muted-mono">None</span>';

  resultEl.innerHTML = `
    <div class="card-meta">
      <span class="badge ${badgeCls}">STATUS: ${escapeHtml(r.status.toUpperCase())}</span>
      <span class="badge">Pillars: ${escapeHtml(r.covered_pillars.join(', ') || 'none')}</span>
      <span class="badge">Axes: ${escapeHtml(r.covered_axes.join(', ') || 'none')}</span>
    </div>
    <div class="result-grid">
      <div class="subbox">
        <h4>Conflicts (${r.conflicts.length})</h4>
        ${listOrNone(r.conflicts, (c) => `${escapeHtml(c.source_title)} conflicts with ${escapeHtml(c.target_title)}`)}
      </div>
      <div class="subbox">
        <h4>Missing Prerequisites (${r.missing_requirements.length})</h4>
        ${listOrNone(r.missing_requirements, (m) => `${escapeHtml(m.technique_title)} requires ${escapeHtml(m.requires_title)}`)}
      </div>
      <div class="subbox">
        <h4>Synergies (${r.synergies.length})</h4>
        ${listOrNone(r.synergies, (s) => `${escapeHtml(s.source_title)} + ${escapeHtml(s.target_title)}`)}
      </div>
    </div>
  `;
}

function renderRecipes() {
  const selA = document.getElementById('diff-a');
  const selB = document.getElementById('diff-b');
  const options = state.recipes.map((r) => `<option value="${escapeHtml(r.id)}">${escapeHtml(r.title)}</option>`).join('');
  selA.innerHTML = options;
  selB.innerHTML = options;
  if (state.recipes.length > 1) selB.selectedIndex = 1;

  document.getElementById('recipes-list').innerHTML = state.recipes
    .map(
      (r) => `
      <article class="card">
        <div class="card-meta">
          <span class="badge badge-pillar">${escapeHtml(r.pillar_focus.join(', '))}</span>
          <span class="badge badge-tier">${escapeHtml(r.evidence_tier)}</span>
          <span class="badge">${escapeHtml(r.horizon_regime)}</span>
        </div>
        <h3>${escapeHtml(r.title)}</h3>
        <p>${escapeHtml(r.summary)}</p>
        <div class="subbox">
          <h4>Included Techniques (${r.techniques.length})</h4>
          <ul class="clean-list">${r.techniques.map((tid) => `<li><code>${escapeHtml(tid)}</code></li>`).join('')}</ul>
        </div>
        <div class="subbox">
          <h4>Tradeoffs</h4>
          <ul class="clean-list">${r.tradeoffs.map((tr) => `<li>${escapeHtml(tr)}</li>`).join('')}</ul>
        </div>
      </article>`
    )
    .join('');

  if (state.recipes.length >= 1) {
    runRecipeDiff();
  }
}

async function runRecipeDiff() {
  const a = document.getElementById('diff-a').value;
  const b = document.getElementById('diff-b').value;
  const out = document.getElementById('diff-result');
  if (!a || !b) {
    out.innerHTML = '<p class="muted-mono">No recipes available to compare.</p>';
    return;
  }
  const res = await fetch(`/api/v1/diff-recipes?a=${encodeURIComponent(a)}&b=${encodeURIComponent(b)}`);
  const d = await res.json();
  const fmtList = (list) =>
    list.length ? `<ul class="clean-list">${list.map((i) => `<li>${escapeHtml(i.title)}</li>`).join('')}</ul>` : '<span class="muted-mono">None</span>';

  out.innerHTML = `
    <div class="card-meta">
      <span class="badge badge-tier">A: ${escapeHtml(d.recipe_a.title)} (${escapeHtml(d.stack_check_a.status)})</span>
      <span class="badge badge-pillar">B: ${escapeHtml(d.recipe_b.title)} (${escapeHtml(d.stack_check_b.status)})</span>
    </div>
    <div class="result-grid">
      <div class="subbox"><h4>Shared Techniques (${d.shared_techniques.length})</h4>${fmtList(d.shared_techniques)}</div>
      <div class="subbox"><h4>Only in A (${d.only_in_a.length})</h4>${fmtList(d.only_in_a)}</div>
      <div class="subbox"><h4>Only in B (${d.only_in_b.length})</h4>${fmtList(d.only_in_b)}</div>
    </div>
  `;
}

function renderLabs() {
  document.getElementById('labs-list').innerHTML = state.labs
    .map(
      (l) => `
      <article class="card">
        <div class="card-meta">
          <span class="badge badge-pillar">${escapeHtml(l.category)}</span>
          <span class="badge badge-tier">${escapeHtml(l.focus_pillars.join(', '))}</span>
        </div>
        <h3>${escapeHtml(l.name)}</h3>
        <p>${escapeHtml(l.summary)}</p>
        <div class="subbox">
          <h4>Signature Artifacts</h4>
          <ul class="clean-list">${l.signature_artifacts.map((a) => `<li>${escapeHtml(a)}</li>`).join('')}</ul>
        </div>
        <div class="card-footer">
          <a href="${safeHttpsUrl(l.primary_url)}" target="_blank" rel="noopener noreferrer">Primary URL</a>
          <span>${escapeHtml(l.disclosure_cadence || '')}</span>
        </div>
      </article>`
    )
    .join('');
}

function renderPlaybooks() {
  const filter = document.getElementById('playbook-symptom').value;
  const list = filter ? state.playbooks.filter((p) => p.symptom === filter) : state.playbooks;
  document.getElementById('playbooks-list').innerHTML = list.length
    ? list
        .map(
          (p) => `
          <article class="card">
            <div class="card-meta">
              <span class="badge badge-danger">${escapeHtml(p.severity.toUpperCase())}</span>
              <span class="badge badge-warn">${escapeHtml(p.symptom)}</span>
            </div>
            <h3>${escapeHtml(p.title)}</h3>
            <p>${escapeHtml(p.summary)}</p>
            <div class="result-grid">
              <div class="subbox">
                <h4>Observable Signals</h4>
                <ul class="clean-list">${p.signals.map((s) => `<li>${escapeHtml(s)}</li>`).join('')}</ul>
              </div>
              <div class="subbox">
                <h4>Triage Steps</h4>
                <ol class="clean-list">${p.triage_steps.map((st) => `<li><strong>${escapeHtml(st.action)}</strong><br /><span class="muted-mono">Check: ${escapeHtml(st.check)}</span></li>`).join('')}</ol>
              </div>
            </div>
            <div>
              <span class="facet-label">Mitigations: </span>
              ${p.mitigations.map((mid) => `<button type="button" class="neighbor-chip" data-pb-tech="${escapeHtml(mid)}">${escapeHtml(mid)}</button>`).join('')}
            </div>
          </article>`
        )
        .join('')
    : '<div class="card"><h3>No playbooks match this symptom</h3></div>';

  for (const btn of document.querySelectorAll('[data-pb-tech]')) {
    btn.addEventListener('click', () => openTechniqueDrawer(btn.getAttribute('data-pb-tech')));
  }
}

function renderProblems() {
  const filter = document.getElementById('problem-pillar').value;
  const list = filter ? state.openProblems.filter((o) => o.pillar === filter) : state.openProblems;
  document.getElementById('problems-list').innerHTML = list.length
    ? list
        .map(
          (o) => `
          <article class="card">
            <div class="card-meta">
              <span class="badge badge-pillar">${escapeHtml(o.pillar)}</span>
              <span class="badge badge-warn">${escapeHtml(o.status)}</span>
              <span class="badge badge-tier">${escapeHtml(o.evidence_tier)}</span>
            </div>
            <h3>${escapeHtml(o.title)}</h3>
            <p>${escapeHtml(o.summary)}</p>
            <div class="result-grid">
              <div class="subbox"><h4>Expired Assumption</h4><div style="font-size:13px;">${escapeHtml(o.expired_assumption)}</div></div>
              <div class="subbox"><h4>Model-7 Bottleneck</h4><div style="font-size:13px;">${escapeHtml(o.model7_bottleneck)}</div></div>
            </div>
          </article>`
        )
        .join('')
    : '<div class="card"><h3>No open problems match this pillar</h3></div>';
}

function renderSources() {
  const q = document.getElementById('source-search').value.trim().toLowerCase();
  const list = q
    ? state.sources.filter(
        (s) =>
          s.url.toLowerCase().includes(q) ||
          (s.arxiv_id || '').toLowerCase().includes(q) ||
          (s.references || []).some((r) => r.id.toLowerCase().includes(q) || r.title.toLowerCase().includes(q))
      )
    : state.sources;

  const rows = list
    .map(
      (s) => `
      <tr>
        <td><a href="${safeHttpsUrl(s.url)}" target="_blank" rel="noopener noreferrer">${escapeHtml(s.url)}</a></td>
        <td class="muted-mono">${escapeHtml(s.arxiv_id || 'web/repo')}</td>
        <td>${(s.references || []).map((r) => `<span class="badge">${escapeHtml(r.id)} (${escapeHtml(r.locator)})</span>`).join(' ')}</td>
      </tr>`
    )
    .join('');

  document.getElementById('sources-list').innerHTML = `
    <table>
      <thead>
        <tr>
          <th>Primary Source URL</th>
          <th>Identifier</th>
          <th>Citing Records &amp; Locators</th>
        </tr>
      </thead>
      <tbody>${rows}</tbody>
    </table>
  `;
}

async function runBrowserSealVerification() {
  const receipt = document.getElementById('seal-receipt');
  receipt.className = 'seal-receipt muted-mono';
  receipt.textContent = 'Running WebCrypto SHA-256 + RFC 8785 JCS + Merkle + Ed25519 verification...';

  try {
    const manifestRes = await fetch('/api/v1/manifest.json', { cache: 'no-store' });
    const manifest = await manifestRes.json();
    const payload = manifest.signed_payload;
    const seal = manifest.seal;

    const canonicalBytes = new TextEncoder().encode(jcsStringify(payload));
    const payloadHash = await sha256Hex(canonicalBytes);
    const payloadOk = payloadHash === seal.payload_sha256;

    const merkleRoot = await computeMerkleRootBrowser(payload.entries || []);
    const merkleOk = merkleRoot === seal.merkle_root && merkleRoot === payload.merkle_root;

    const artifactChecks = [];
    for (const [filename, expected] of Object.entries(payload.artifact_sha256 || {})) {
      const text = await (await fetch(`/api/v1/${filename}`, { cache: 'no-store' })).text();
      const actual = await sha256Hex(text);
      artifactChecks.push({ filename, ok: actual === expected });
    }
    const artifactsOk = artifactChecks.every((a) => a.ok);

    let edOk = false;
    let edNote = 'Verified via WebCrypto Ed25519';
    try {
      const spki = base64ToBytes(seal.public_key_spki_b64);
      const sig = base64ToBytes(seal.signature_b64);
      const pubKey = await crypto.subtle.importKey('spki', spki, { name: 'Ed25519' }, true, ['verify']);
      edOk = await crypto.subtle.verify({ name: 'Ed25519' }, pubKey, sig, canonicalBytes);
    } catch (err) {
      edOk = false;
      edNote = `Browser WebCrypto Ed25519 unavailable or rejected: ${err.message}`;
    }

    const allOk = payloadOk && merkleOk && artifactsOk && edOk;
    receipt.className = `seal-receipt muted-mono ${allOk ? 'verified' : 'failed'}`;
    receipt.textContent = allOk
      ? `VERIFIED INDEX SEAL | key_id=${seal.key_id} | merkle=${merkleRoot.slice(0, 20)}... | artifacts=${artifactChecks.length}/${artifactChecks.length} | PQC=${seal.pqc_reserved_alg} | scope=proves_byte_commitment_only`
      : `VERIFICATION FAILED | payload=${payloadOk} merkle=${merkleOk} artifacts=${artifactsOk} ed25519=${edOk} (${edNote})`;
  } catch (err) {
    receipt.className = 'seal-receipt muted-mono failed';
    receipt.textContent = `VERIFICATION ERROR: ${err.message}`;
  }
}

function wireNavigation() {
  for (const btn of document.querySelectorAll('.nav-tab')) {
    btn.addEventListener('click', () => {
      const target = btn.getAttribute('data-tab');
      for (const b of document.querySelectorAll('.nav-tab')) {
        const active = b === btn;
        b.classList.toggle('active', active);
        b.setAttribute('aria-selected', String(active));
      }
      for (const panel of document.querySelectorAll('.tab-panel')) {
        const show = panel.id === `panel-${target}`;
        panel.hidden = !show;
        panel.classList.toggle('active', show);
      }
    });
  }

  for (const tab of document.querySelectorAll('.copy-tab')) {
    tab.addEventListener('click', () => {
      state.copyMode = tab.getAttribute('data-copy-mode');
      for (const t of document.querySelectorAll('.copy-tab')) {
        const active = t === tab;
        t.classList.toggle('active', active);
        t.setAttribute('aria-selected', String(active));
      }
      const snippets = getCopySnippets();
      document.getElementById('copy-value').textContent = snippets[state.copyMode];
    });
  }

  document.getElementById('copy-btn').addEventListener('click', () => {
    const val = document.getElementById('copy-value').textContent;
    navigator.clipboard?.writeText(val).catch(() => {});
    const btn = document.getElementById('copy-btn');
    btn.textContent = 'Copied';
    setTimeout(() => { btn.textContent = 'Copy'; }, 1200);
  });

  document.getElementById('theme-toggle').addEventListener('click', toggleTheme);
  document.getElementById('drawer-close').addEventListener('click', closeDrawer);
  document.getElementById('drawer-backdrop').addEventListener('click', closeDrawer);
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') closeDrawer();
  });

  const filterIds = ['tech-search', 'filter-pillar', 'filter-regime', 'filter-tier', 'filter-symptom', 'filter-proof'];
  for (const id of filterIds) {
    document.getElementById(id).addEventListener(id === 'tech-search' ? 'input' : 'change', fetchTechniques);
  }
  document.getElementById('clear-filters').addEventListener('click', () => {
    document.getElementById('tech-search').value = '';
    document.getElementById('filter-pillar').value = '';
    document.getElementById('filter-regime').value = '';
    document.getElementById('filter-tier').value = '';
    document.getElementById('filter-symptom').value = '';
    document.getElementById('filter-proof').checked = false;
    fetchTechniques();
  });

  document.getElementById('run-stack-check').addEventListener('click', runStackCheck);
  document.getElementById('clear-stack-check').addEventListener('click', () => {
    state.selectedStack.clear();
    renderStackPicker();
    document.getElementById('stack-result').innerHTML = '';
  });
  document.getElementById('run-diff').addEventListener('click', runRecipeDiff);
  document.getElementById('playbook-symptom').addEventListener('change', renderPlaybooks);
  document.getElementById('problem-pillar').addEventListener('change', renderProblems);
  document.getElementById('source-search').addEventListener('input', renderSources);
  document.getElementById('verify-seal-btn').addEventListener('click', runBrowserSealVerification);
}

async function bootstrap() {
  initTheme();
  wireNavigation();

  const [manifest, taxonomy, searchRes, recipesRes, playbooksRes, problemsRes, labsRes, sourcesRes] = await Promise.all([
    fetch('/api/v1/manifest.json').then((r) => r.json()),
    fetch('/api/v1/taxonomy').then((r) => r.json()),
    fetch('/api/v1/search?limit=200').then((r) => r.json()),
    fetch('/api/v1/recipes').then((r) => r.json()),
    fetch('/api/v1/playbooks').then((r) => r.json()),
    fetch('/api/v1/open-problems').then((r) => r.json()),
    fetch('/api/v1/labs').then((r) => r.json()),
    fetch('/api/v1/sources.json').then((r) => r.json())
  ]);

  state.manifest = manifest;
  state.taxonomy = taxonomy;
  state.techniques = searchRes.results || [];
  state.recipes = recipesRes.recipes || [];
  state.playbooks = playbooksRes.playbooks || [];
  state.openProblems = problemsRes.open_problems || [];
  state.labs = labsRes.labs || [];
  state.sources = sourcesRes.sources || [];

  renderMetaBar();
  populateSelects();
  renderTechniques(state.techniques, searchRes.total || state.techniques.length);
  renderStackPicker();
  renderRecipes();
  renderLabs();
  renderPlaybooks();
  renderProblems();
  renderSources();

  const snippets = getCopySnippets();
  document.getElementById('copy-value').textContent = snippets[state.copyMode];
}

bootstrap().catch((err) => {
  console.error('Failed to initialize harness-index workbench:', err);
});
