const state = {
  manifest: null,
  taxonomy: null,
  stats: null,
  techniques: [],
  recipes: [],
  playbooks: [],
  openProblems: [],
  labs: [],
  sources: [],
  graph: null,
  selectedStack: new Set(),
  topoPillar: 'ALL',
  topoRelations: new Set(['requires', 'synergizes_with', 'conflicts_with', 'evolved_from']),
  topoFocusedNode: null,
  copyMode: 'mcp',
  activeTab: 'techniques',
  activeTechniqueId: null,
  searchTimer: null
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
  const liveOrigin =
    typeof window !== 'undefined' && /^https?:\/\//.test(window.location.origin || '')
      ? window.location.origin
      : null;
  const base = liveOrigin || state.manifest?.signed_payload?.base_url || 'https://index.metaventionsai.com';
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

function hexToBytes(hex) {
  const bytes = new Uint8Array(hex.length / 2);
  for (let i = 0; i < bytes.length; i += 1) {
    bytes[i] = Number.parseInt(hex.slice(i * 2, i * 2 + 2), 16);
  }
  return bytes;
}

async function verifyMerkleProofBrowser(entry, proof, expectedRoot) {
  const leafPayload = jcsStringify({ id: entry.id, kind: entry.kind, sha256: entry.sha256 });
  let cur = await sha256Bytes(concatBytes(new Uint8Array([0x00]), new TextEncoder().encode(leafPayload)));
  const leafHash = bytesToHex(cur);
  for (const step of proof || []) {
    const sibling = hexToBytes(step.hash);
    cur = step.position === 'left'
      ? await sha256Bytes(concatBytes(new Uint8Array([0x01]), sibling, cur))
      : await sha256Bytes(concatBytes(new Uint8Array([0x01]), cur, sibling));
  }
  const computedRoot = bytesToHex(cur);
  return {
    valid: computedRoot === String(expectedRoot || '').toLowerCase(),
    leafHash,
    computedRoot,
    steps: (proof || []).length
  };
}

function updateUrlHash() {
  if (typeof window === 'undefined' || !window.history?.replaceState) return;
  const params = new URLSearchParams();
  if (state.activeTab && state.activeTab !== 'techniques') params.set('tab', state.activeTab);
  if (state.activeTechniqueId) params.set('technique', state.activeTechniqueId);
  const hash = params.toString() ? `#${params.toString()}` : '';
  window.history.replaceState(null, '', `${window.location.pathname}${window.location.search}${hash}`);
}

function activateTab(target, { syncHash = true } = {}) {
  const btns = document.querySelectorAll('.nav-tab');
  let matched = false;
  for (const b of btns) {
    const active = b.getAttribute('data-tab') === target;
    if (active) matched = true;
    b.classList.toggle('active', active);
    b.setAttribute('aria-selected', String(active));
  }
  if (!matched) return;
  for (const panel of document.querySelectorAll('.tab-panel')) {
    const show = panel.id === `panel-${target}`;
    panel.hidden = !show;
    panel.classList.toggle('active', show);
  }
  state.activeTab = target;
  if (syncHash) updateUrlHash();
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
  const footerVer = document.getElementById('footer-version');
  if (footerVer) {
    footerVer.textContent = `harness-index v${p.version} | Zero-dependency Node 22 ESM | Ed25519 + ML-DSA-65 reserved`;
  }
}

function populateSelects() {
  const tax = state.taxonomy;
  if (!tax) return;

  const pillarSel = document.getElementById('filter-pillar');
  const probPillarSel = document.getElementById('problem-pillar');
  const recPillarSel = document.getElementById('rec-pillar');
  for (const p of tax.pillars || []) {
    const opt = `<option value="${escapeHtml(p.id)}">${escapeHtml(p.id)}: ${escapeHtml(p.label)}</option>`;
    pillarSel.insertAdjacentHTML('beforeend', opt);
    probPillarSel.insertAdjacentHTML('beforeend', opt);
    if (recPillarSel) recPillarSel.insertAdjacentHTML('beforeend', opt);
  }

  const regimeSel = document.getElementById('filter-regime');
  const recRegimeSel = document.getElementById('rec-regime');
  for (const r of tax.horizon_regimes || []) {
    const opt = `<option value="${escapeHtml(r)}">${escapeHtml(r)}</option>`;
    regimeSel.insertAdjacentHTML('beforeend', opt);
    if (recRegimeSel) recRegimeSel.insertAdjacentHTML('beforeend', opt);
  }

  const tierSel = document.getElementById('filter-tier');
  for (const t of tax.evidence_tiers || []) {
    tierSel.insertAdjacentHTML('beforeend', `<option value="${escapeHtml(t.id)}">${escapeHtml(t.label)}</option>`);
  }

  const symSel = document.getElementById('filter-symptom');
  const pbSymSel = document.getElementById('playbook-symptom');
  const recSymSel = document.getElementById('rec-symptom');
  for (const s of tax.failure_symptoms || []) {
    const opt = `<option value="${escapeHtml(s.id)}">${escapeHtml(s.label)}</option>`;
    symSel.insertAdjacentHTML('beforeend', opt);
    pbSymSel.insertAdjacentHTML('beforeend', opt);
    if (recSymSel) recSymSel.insertAdjacentHTML('beforeend', opt);
  }
}

async function fetchTechniques() {
  const params = new URLSearchParams();
  const q = document.getElementById('tech-search').value.trim();
  const pillar = document.getElementById('filter-pillar').value;
  const regime = document.getElementById('filter-regime').value;
  const tier = document.getElementById('filter-tier').value;
  const symptom = document.getElementById('filter-symptom').value;
  const sort = document.getElementById('tech-sort')?.value || 'id';
  const proofOnly = document.getElementById('filter-proof').checked;
  if (q) params.set('q', q);
  if (pillar) params.set('pillar', pillar);
  if (regime) params.set('horizon_regime', regime);
  if (tier) params.set('evidence_tier', tier);
  if (symptom) params.set('symptom', symptom);
  if (sort) params.set('sort', sort);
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

  const inStack = state.selectedStack.has(t.id);
  document.getElementById('drawer-body').innerHTML = `
    <div class="card-meta">
      ${t.horizon_regimes.map((r) => `<span class="badge">${escapeHtml(r)}</span>`).join('')}
      ${t.optimizes.map((a) => `<span class="badge badge-tier">${escapeHtml(a)}</span>`).join('')}
      ${t.symptoms.map((s) => `<span class="badge badge-warn">${escapeHtml(s)}</span>`).join('')}
    </div>
    <p>${escapeHtml(t.summary)}</p>
    <div class="drawer-actions">
      <button type="button" class="ghost-btn" id="drawer-toggle-stack">${inStack ? 'Remove from Stack Check' : '+ Add to Stack Check'}</button>
      <button type="button" class="ghost-btn" id="drawer-verify-merkle">Verify Merkle Proof (WebCrypto)</button>
    </div>
    <div id="drawer-merkle-receipt" class="seal-receipt muted-mono" hidden></div>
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

  const toggleStackBtn = document.getElementById('drawer-toggle-stack');
  if (toggleStackBtn) {
    toggleStackBtn.addEventListener('click', () => {
      if (state.selectedStack.has(t.id)) state.selectedStack.delete(t.id);
      else state.selectedStack.add(t.id);
      toggleStackBtn.textContent = state.selectedStack.has(t.id) ? 'Remove from Stack Check' : '+ Add to Stack Check';
      renderStackPicker();
    });
  }

  const merkleBtn = document.getElementById('drawer-verify-merkle');
  if (merkleBtn) {
    merkleBtn.addEventListener('click', async () => {
      const box = document.getElementById('drawer-merkle-receipt');
      box.hidden = false;
      box.className = 'seal-receipt muted-mono';
      box.textContent = 'Fetching RFC 6962 Merkle inclusion proof and verifying in WebCrypto...';
      try {
        const prRes = await fetch(`/api/v1/merkle-proof/technique/${encodeURIComponent(t.id)}`);
        if (!prRes.ok) throw new Error(`HTTP ${prRes.status}`);
        const pr = await prRes.json();
        const expectedRoot = state.manifest?.seal?.merkle_root || pr.merkle_root;
        const verified = await verifyMerkleProofBrowser(pr.entry, pr.proof, expectedRoot);
        box.className = `seal-receipt muted-mono ${verified.valid ? 'verified' : 'failed'}`;
        box.textContent = verified.valid
          ? `VERIFIED MERKLE INCLUSION | leaf=${pr.leaf_index}/${pr.tree_size} | steps=${verified.steps} (O(log N)) | leaf_hash=${verified.leafHash.slice(0, 16)}... | root=${verified.computedRoot.slice(0, 16)}...`
          : `MERKLE PROOF FAILED | expected=${expectedRoot.slice(0, 16)}... got=${verified.computedRoot.slice(0, 16)}...`;
      } catch (err) {
        box.className = 'seal-receipt muted-mono failed';
        box.textContent = `MERKLE PROOF ERROR: ${err.message}`;
      }
    });
  }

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

  state.activeTechniqueId = t.id;
  updateUrlHash();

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
  if (state.activeTechniqueId) {
    state.activeTechniqueId = null;
    updateUrlHash();
  }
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
      syncTopologySelection();
    });
  }
  document.getElementById('stack-selected-count').textContent = `${state.selectedStack.size} selected`;
  syncTopologySelection();
}

const PILLAR_COLORS = {
  P1: '#22D3EE',
  P2: '#F43F5E',
  P3: '#10B981',
  P4: '#F59E0B',
  P5: '#A78BFA',
  P6: '#60A5FA'
};

const RELATION_LABELS = {
  requires: 'requires',
  synergizes_with: 'synergizes_with',
  conflicts_with: 'conflicts_with',
  evolved_from: 'evolved_from'
};

function syncTopologySelection() {
  const stage = document.getElementById('topo-stage');
  if (!stage) return;
  for (const g of stage.querySelectorAll('.topo-node[data-node-id]')) {
    g.classList.toggle('selected', state.selectedStack.has(g.getAttribute('data-node-id')));
  }
}

function updateTopologyHighlight() {
  const stage = document.getElementById('topo-stage');
  const readout = document.getElementById('topo-readout');
  if (!stage || !state.graph) return;
  const focusId = state.topoFocusedNode;
  const activePillar = state.topoPillar;
  const nodesById = new Map((state.graph.nodes || []).map((n) => [n.id, n]));
  const incidentNodes = new Set();
  if (focusId) incidentNodes.add(focusId);

  let visibleEdges = 0;
  let hotCounts = { requires: 0, synergizes_with: 0, conflicts_with: 0, evolved_from: 0 };

  for (const edgeEl of stage.querySelectorAll('.topo-edge')) {
    const src = edgeEl.getAttribute('data-src');
    const dst = edgeEl.getAttribute('data-dst');
    const rel = edgeEl.getAttribute('data-rel');
    const relEnabled = state.topoRelations.has(rel);
    edgeEl.classList.toggle('hidden', !relEnabled);
    edgeEl.classList.remove('hot', 'dim');
    if (!relEnabled) continue;

    if (focusId) {
      if (src === focusId || dst === focusId) {
        edgeEl.classList.add('hot');
        incidentNodes.add(src);
        incidentNodes.add(dst);
        hotCounts[rel] = (hotCounts[rel] || 0) + 1;
        visibleEdges += 1;
      } else {
        edgeEl.classList.add('dim');
      }
    } else if (activePillar !== 'ALL') {
      const sp = nodesById.get(src)?.pillar;
      const dp = nodesById.get(dst)?.pillar;
      if (sp === activePillar || dp === activePillar) {
        edgeEl.classList.add('hot');
        visibleEdges += 1;
      } else {
        edgeEl.classList.add('dim');
      }
    } else {
      visibleEdges += 1;
    }
  }

  for (const nodeEl of stage.querySelectorAll('.topo-node[data-node-id]')) {
    const id = nodeEl.getAttribute('data-node-id');
    const pillar = nodeEl.getAttribute('data-pillar');
    nodeEl.classList.remove('hot', 'dim');
    if (focusId) {
      if (id === focusId) nodeEl.classList.add('hot');
      else if (!incidentNodes.has(id)) nodeEl.classList.add('dim');
    } else if (activePillar !== 'ALL') {
      if (pillar !== activePillar) nodeEl.classList.add('dim');
    }
  }

  const centerSub = stage.querySelector('#topo-center-sub');
  if (centerSub) {
    centerSub.textContent = `${visibleEdges} visible edges`;
  }

  if (readout) {
    if (focusId && nodesById.has(focusId)) {
      const n = nodesById.get(focusId);
      readout.textContent = `${n.id} (${n.pillar} / ${n.category} | ${n.evidence_tier}) | req=${hotCounts.requires} syn=${hotCounts.synergizes_with} conf=${hotCounts.conflicts_with} evo=${hotCounts.evolved_from} | click to inspect`;
    } else if (activePillar !== 'ALL') {
      const count = (state.graph.nodes || []).filter((n) => n.pillar === activePillar).length;
      readout.textContent = `Filter: ${activePillar} (${count} nodes, ${visibleEdges} incident edges). Click any node to open its detail drawer.`;
    } else {
      readout.textContent = 'Hover or focus any node to highlight incident edges. Click a node to open its detail drawer.';
    }
  }
}

function renderTopology() {
  const stage = document.getElementById('topo-stage');
  const titleEl = document.getElementById('topology-title');
  const pillarBar = document.getElementById('topo-pillar-filters');
  const edgeBar = document.getElementById('topo-edge-filters');
  if (!stage || !state.graph) return;

  const nodes = state.graph.nodes || [];
  const edges = state.graph.edges || [];
  if (titleEl) {
    titleEl.textContent = `Lite-Graph Topology (${nodes.length} Nodes | ${edges.length} Edges)`;
  }

  const pillarOrder = ['P1', 'P2', 'P3', 'P4', 'P5', 'P6'];
  const pillarMeta = new Map((state.taxonomy?.pillars || []).map((p) => [p.id, p]));
  const grouped = new Map(pillarOrder.map((p) => [p, []]));
  for (const n of nodes) {
    if (!grouped.has(n.pillar)) grouped.set(n.pillar, []);
    grouped.get(n.pillar).push(n);
  }
  for (const list of grouped.values()) {
    list.sort((a, b) => a.category.localeCompare(b.category) || a.id.localeCompare(b.id));
  }

  const relCounts = { requires: 0, synergizes_with: 0, conflicts_with: 0, evolved_from: 0 };
  for (const e of edges) {
    relCounts[e.relation] = (relCounts[e.relation] || 0) + 1;
  }

  if (pillarBar) {
    const chips = ['ALL', ...pillarOrder].map((pid) => {
      const label = pid === 'ALL' ? `ALL (${nodes.length})` : `${pid} (${(grouped.get(pid) || []).length})`;
      return `<button type="button" class="topo-chip ${state.topoPillar === pid ? 'active' : ''}" data-topo-pillar="${escapeHtml(pid)}">${escapeHtml(label)}</button>`;
    });
    pillarBar.innerHTML = chips.join('');
    for (const btn of pillarBar.querySelectorAll('[data-topo-pillar]')) {
      btn.addEventListener('click', () => {
        state.topoPillar = btn.getAttribute('data-topo-pillar');
        state.topoFocusedNode = null;
        for (const b of pillarBar.querySelectorAll('[data-topo-pillar]')) {
          b.classList.toggle('active', b === btn);
        }
        updateTopologyHighlight();
      });
    }
  }

  if (edgeBar) {
    edgeBar.innerHTML = Object.keys(RELATION_LABELS)
      .map((rel) => {
        const active = state.topoRelations.has(rel);
        return `<button type="button" class="topo-chip ${active ? '' : 'off'}" data-topo-rel="${escapeHtml(rel)}" aria-pressed="${String(active)}"><span class="topo-swatch topo-swatch-${escapeHtml(rel)}"></span>${escapeHtml(rel)} (${relCounts[rel] || 0})</button>`;
      })
      .join('');
    for (const btn of edgeBar.querySelectorAll('[data-topo-rel]')) {
      btn.addEventListener('click', () => {
        const rel = btn.getAttribute('data-topo-rel');
        if (state.topoRelations.has(rel)) state.topoRelations.delete(rel);
        else state.topoRelations.add(rel);
        const on = state.topoRelations.has(rel);
        btn.classList.toggle('off', !on);
        btn.setAttribute('aria-pressed', String(on));
        updateTopologyHighlight();
      });
    }
  }

  const cx = 420;
  const cy = 310;
  const nodeR = 212;
  const labelR = 272;
  const pos = new Map();
  const degree = new Map();
  for (const e of edges) {
    degree.set(e.source, (degree.get(e.source) || 0) + 1);
    degree.set(e.target, (degree.get(e.target) || 0) + 1);
  }

  const sectorSpan = (Math.PI * 2) / pillarOrder.length;
  const gap = 0.14;
  const pillarLabelsSvg = [];

  pillarOrder.forEach((pid, idx) => {
    const list = grouped.get(pid) || [];
    const start = -Math.PI / 2 + idx * sectorSpan + gap / 2;
    const usable = sectorSpan - gap;
    const mid = start + usable / 2;
    list.forEach((n, i) => {
      const frac = list.length <= 1 ? 0.5 : i / (list.length - 1);
      const angle = start + frac * usable;
      const x = cx + Math.cos(angle) * nodeR;
      const y = cy + Math.sin(angle) * nodeR;
      pos.set(n.id, { x, y, angle, pillar: pid });
    });

    const lx = cx + Math.cos(mid) * labelR;
    const ly = cy + Math.sin(mid) * labelR;
    const shortLabel = (pillarMeta.get(pid)?.label || pid).split('&')[0].trim();
    const color = PILLAR_COLORS[pid] || '#A78BFA';
    pillarLabelsSvg.push(
      `<g data-pillar-label="${escapeHtml(pid)}">` +
        `<circle cx="${(lx - 35).toFixed(1)}" cy="${(ly - 6).toFixed(1)}" r="3.5" fill="${color}" />` +
        `<text x="${lx.toFixed(1)}" y="${(ly - 2).toFixed(1)}" class="topo-pillar-label">${escapeHtml(pid)} (${list.length})</text>` +
        `<text x="${lx.toFixed(1)}" y="${(ly + 11).toFixed(1)}" class="topo-pillar-sub">${escapeHtml(shortLabel)}</text>` +
      `</g>`
    );
  });

  const relOrder = { synergizes_with: 0, evolved_from: 1, requires: 2, conflicts_with: 3 };
  const sortedEdges = [...edges].sort((a, b) => (relOrder[a.relation] ?? 9) - (relOrder[b.relation] ?? 9));
  const edgePathsSvg = [];
  for (const e of sortedEdges) {
    const a = pos.get(e.source);
    const b = pos.get(e.target);
    if (!a || !b) continue;
    const pull = a.pillar === b.pillar ? 0.62 : 0.24;
    const mx = cx + ((a.x + b.x) / 2 - cx) * pull;
    const my = cy + ((a.y + b.y) / 2 - cy) * pull;
    edgePathsSvg.push(
      `<path class="topo-edge topo-edge-${escapeHtml(e.relation)}" data-src="${escapeHtml(e.source)}" data-dst="${escapeHtml(e.target)}" data-rel="${escapeHtml(e.relation)}" d="M${a.x.toFixed(1)},${a.y.toFixed(1)} Q${mx.toFixed(1)},${my.toFixed(1)} ${b.x.toFixed(1)},${b.y.toFixed(1)}" />`
    );
  }

  const nodeCirclesSvg = [];
  for (const n of nodes) {
    const p = pos.get(n.id);
    if (!p) continue;
    const deg = degree.get(n.id) || 0;
    const radius = Math.min(8.5, Math.max(4.4, 3.8 + deg * 0.25));
    const color = PILLAR_COLORS[n.pillar] || '#A78BFA';
    const selectedCls = state.selectedStack.has(n.id) ? ' selected' : '';
    nodeCirclesSvg.push(
      `<g class="topo-node${selectedCls}" data-node-id="${escapeHtml(n.id)}" data-pillar="${escapeHtml(n.pillar)}" tabindex="0" role="button" aria-label="${escapeHtml(n.title)} (${escapeHtml(n.pillar)})">` +
        `<title>${escapeHtml(n.id)}: ${escapeHtml(n.title)} (${deg} edges)</title>` +
        `<circle class="node-halo" cx="${p.x.toFixed(1)}" cy="${p.y.toFixed(1)}" r="${(radius + 3.6).toFixed(1)}" />` +
        `<circle class="node-dot" cx="${p.x.toFixed(1)}" cy="${p.y.toFixed(1)}" r="${radius.toFixed(1)}" fill="${color}" />` +
      `</g>`
    );
  }

  stage.innerHTML = `
    <svg class="topo-svg" viewBox="0 0 840 620" role="img" aria-label="Radial lite-graph topology of ${nodes.length} techniques and ${edges.length} typed edges across 6 pillars">
      <circle class="topo-ring" cx="${cx}" cy="${cy}" r="244" />
      <circle class="topo-ring" cx="${cx}" cy="${cy}" r="${nodeR}" />
      <circle class="topo-ring" cx="${cx}" cy="${cy}" r="142" stroke-dasharray="3 5" />
      <g class="topo-edges">${edgePathsSvg.join('')}</g>
      <circle class="topo-ring-core" cx="${cx}" cy="${cy}" r="66" />
      <text class="topo-center-text" x="${cx}" y="${cy - 4}">${nodes.length} NODES</text>
      <text id="topo-center-sub" class="topo-center-sub" x="${cx}" y="${cy + 13}">${edges.length} visible edges</text>
      <g class="topo-nodes">${nodeCirclesSvg.join('')}</g>
      <g class="topo-labels">${pillarLabelsSvg.join('')}</g>
    </svg>
  `;

  for (const nodeEl of stage.querySelectorAll('.topo-node[data-node-id]')) {
    const id = nodeEl.getAttribute('data-node-id');
    const enter = () => {
      state.topoFocusedNode = id;
      updateTopologyHighlight();
    };
    const leave = () => {
      state.topoFocusedNode = null;
      updateTopologyHighlight();
    };
    const open = () => openTechniqueDrawer(id);
    nodeEl.addEventListener('mouseenter', enter);
    nodeEl.addEventListener('mouseleave', leave);
    nodeEl.addEventListener('focus', enter);
    nodeEl.addEventListener('blur', leave);
    nodeEl.addEventListener('click', open);
    nodeEl.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        open();
      }
    });
  }

  for (const lbl of stage.querySelectorAll('[data-pillar-label]')) {
    lbl.addEventListener('click', () => {
      const pid = lbl.getAttribute('data-pillar-label');
      state.topoPillar = state.topoPillar === pid ? 'ALL' : pid;
      state.topoFocusedNode = null;
      if (pillarBar) {
        for (const b of pillarBar.querySelectorAll('[data-topo-pillar]')) {
          b.classList.toggle('active', b.getAttribute('data-topo-pillar') === state.topoPillar);
        }
      }
      updateTopologyHighlight();
    });
  }

  updateTopologyHighlight();
}

async function runStackRecommendation() {
  const outEl = document.getElementById('recommend-output');
  const params = new URLSearchParams();
  const symptom = document.getElementById('rec-symptom')?.value || '';
  const pillar = document.getElementById('rec-pillar')?.value || '';
  const regime = document.getElementById('rec-regime')?.value || '';
  const proofOnly = document.getElementById('rec-proof')?.checked || false;
  if (symptom) params.set('symptoms', symptom);
  if (pillar) params.set('pillar', pillar);
  if (regime) params.set('horizon_regime', regime);
  if (proofOnly) params.set('proof_only', 'true');
  params.set('max_techniques', '6');

  outEl.textContent = 'Solving conflict-free, prerequisite-closed stack...';
  const res = await fetch(`/api/v1/recommend-stack?${params.toString()}`);
  const rec = await res.json();
  if (!rec.recommended_ids || rec.recommended_ids.length === 0) {
    outEl.textContent = 'No matching conflict-free stack found for these constraints. Broaden a filter and try again.';
    return;
  }

  state.selectedStack = new Set(rec.recommended_ids);
  renderStackPicker();
  outEl.innerHTML = `Loaded <strong>${rec.recommended_ids.length}</strong> techniques (${escapeHtml(rec.stack_check.status.toUpperCase())}): ${rec.recommendations
    .map((r) => `<span class="badge ${r.role === 'primary' ? 'badge-pillar' : 'badge-tier'}">${escapeHtml(r.id)} (${escapeHtml(r.role)})</span>`)
    .join(' ')}`;
  await runStackCheck();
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

  const transMissing = r.transitive_missing_requirements || [];
  const repairable = transMissing.length > 0 && (r.auto_repaired_stack || []).length > ids.length;
  const repairHtml = repairable
    ? `<div class="repair-bar">
        <span class="muted-mono">Auto-repair can add ${r.auto_repaired_stack.length - ids.length} missing prerequisite(s) cleanly.</span>
        <button type="button" id="apply-auto-repair" class="primary-btn">Auto-Repair Prerequisites</button>
      </div>`
    : '';

  const recSynergies = r.recommended_synergies || [];
  const synRecHtml = recSynergies.length
    ? `<div style="margin-top:12px;">
        <span class="facet-label">Recommended Synergies (conflict-free): </span>
        ${recSynergies
          .map(
            (s) =>
              `<button type="button" class="neighbor-chip" data-add-syn="${escapeHtml(s.id)}">+ ${escapeHtml(s.id)} (${s.synergy_count}x)</button>`
          )
          .join('')}
      </div>`
    : '';

  resultEl.innerHTML = `
    <div class="card-meta">
      <span class="badge ${badgeCls}">STATUS: ${escapeHtml(r.status.toUpperCase())}</span>
      <span class="badge">Pillars: ${escapeHtml(r.covered_pillars.join(', ') || 'none')}</span>
      <span class="badge">Axes: ${escapeHtml(r.covered_axes.join(', ') || 'none')}</span>
    </div>
    ${repairHtml}
    <div class="result-grid">
      <div class="subbox">
        <h4>Conflicts (${r.conflicts.length})</h4>
        ${listOrNone(r.conflicts, (c) => `${escapeHtml(c.source_title)} conflicts with ${escapeHtml(c.target_title)}`)}
      </div>
      <div class="subbox">
        <h4>Missing Prerequisites (${r.missing_requirements.length} direct / ${transMissing.length} transitive)</h4>
        ${listOrNone(transMissing, (m) => `${escapeHtml(m.title)} (depth ${m.depth}, required by ${escapeHtml((m.required_by || []).join(', '))})`)}
      </div>
      <div class="subbox">
        <h4>Synergies (${r.synergies.length})</h4>
        ${listOrNone(r.synergies, (s) => `${escapeHtml(s.source_title)} + ${escapeHtml(s.target_title)}`)}
      </div>
    </div>
    ${synRecHtml}
  `;

  const repairBtn = document.getElementById('apply-auto-repair');
  if (repairBtn) {
    repairBtn.addEventListener('click', () => {
      state.selectedStack = new Set(r.auto_repaired_stack);
      renderStackPicker();
      runStackCheck();
    });
  }

  for (const chip of resultEl.querySelectorAll('[data-add-syn]')) {
    chip.addEventListener('click', () => {
      state.selectedStack.add(chip.getAttribute('data-add-syn'));
      renderStackPicker();
      runStackCheck();
    });
  }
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

function renderStatsStrip() {
  const container = document.getElementById('stats-strip');
  if (!container || !state.stats) return;
  const s = state.stats;
  const gm = s.graph_metrics || {};
  const pc = s.proof_coverage || {};
  const tiers = Object.entries(s.by_evidence_tier || {})
    .map(([k, v]) => `${k}: ${v}`)
    .join(' | ');
  const dagOk = gm.dag_acyclic?.requires && gm.dag_acyclic?.evolved_from;
  const topHubs = (gm.top_hubs || []).slice(0, 4);

  container.innerHTML = `
    <div class="stat-card">
      <span class="stat-card-label">Executable Proof Hooks</span>
      <span class="stat-card-value">${pc.techniques_with_proof}/${pc.total_techniques} (${(Number(pc.ratio || 0) * 100).toFixed(1)}%)</span>
      <span class="stat-card-detail">${pc.recipes_with_proof}/${pc.total_recipes} recipes include proof_cmd</span>
    </div>
    <div class="stat-card">
      <span class="stat-card-label">Graph Topology</span>
      <span class="stat-card-value">deg ${gm.avg_degree} / max ${gm.max_degree}</span>
      <span class="stat-card-detail">density=${gm.density} | DAG acyclic=${dagOk ? 'PASS' : 'FAIL'}</span>
    </div>
    <div class="stat-card">
      <span class="stat-card-label">Evidence Distribution</span>
      <span class="stat-card-value">${escapeHtml(tiers || '--')}</span>
      <span class="stat-card-detail">${s.counts?.sources || 0} canonical HTTPS citations</span>
    </div>
    <div class="stat-card">
      <span class="stat-card-label">Top Graph Hubs</span>
      <div class="stat-card-detail">${topHubs
        .map((h) => `<button type="button" class="neighbor-chip" data-hub-id="${escapeHtml(h.id)}">${escapeHtml(h.id)} (${h.degree})</button>`)
        .join('')}</div>
    </div>
  `;

  for (const btn of container.querySelectorAll('[data-hub-id]')) {
    btn.addEventListener('click', () => openTechniqueDrawer(btn.getAttribute('data-hub-id')));
  }
}

function wireNavigation() {
  for (const btn of document.querySelectorAll('.nav-tab')) {
    btn.addEventListener('click', () => {
      activateTab(btn.getAttribute('data-tab'));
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
    if (e.key === 'Escape') {
      closeDrawer();
      return;
    }
    if (e.key === '/' && !e.metaKey && !e.ctrlKey && !e.altKey) {
      const tag = (document.activeElement?.tagName || '').toLowerCase();
      if (tag !== 'input' && tag !== 'textarea' && tag !== 'select') {
        e.preventDefault();
        activateTab('techniques');
        document.getElementById('tech-search')?.focus();
      }
    }
  });

  const searchInput = document.getElementById('tech-search');
  searchInput.addEventListener('input', () => {
    if (state.searchTimer) clearTimeout(state.searchTimer);
    state.searchTimer = setTimeout(fetchTechniques, 150);
  });

  const changeFilterIds = ['filter-pillar', 'filter-regime', 'filter-tier', 'filter-symptom', 'filter-proof', 'tech-sort'];
  for (const id of changeFilterIds) {
    document.getElementById(id)?.addEventListener('change', fetchTechniques);
  }
  document.getElementById('clear-filters').addEventListener('click', () => {
    document.getElementById('tech-search').value = '';
    document.getElementById('filter-pillar').value = '';
    document.getElementById('filter-regime').value = '';
    document.getElementById('filter-tier').value = '';
    document.getElementById('filter-symptom').value = '';
    document.getElementById('filter-proof').checked = false;
    const sortEl = document.getElementById('tech-sort');
    if (sortEl) sortEl.value = 'id';
    fetchTechniques();
  });

  document.getElementById('run-recommend')?.addEventListener('click', runStackRecommendation);
  document.getElementById('run-stack-check').addEventListener('click', runStackCheck);
  document.getElementById('clear-stack-check').addEventListener('click', () => {
    state.selectedStack.clear();
    renderStackPicker();
    document.getElementById('stack-result').innerHTML = '';
    const recOut = document.getElementById('recommend-output');
    if (recOut) recOut.textContent = '';
  });
  document.getElementById('run-diff').addEventListener('click', runRecipeDiff);
  document.getElementById('playbook-symptom').addEventListener('change', renderPlaybooks);
  document.getElementById('problem-pillar').addEventListener('change', renderProblems);
  document.getElementById('source-search').addEventListener('input', renderSources);
  document.getElementById('verify-seal-btn').addEventListener('click', runBrowserSealVerification);

  window.addEventListener('hashchange', applyUrlHash);
}

function applyUrlHash() {
  const raw = (window.location.hash || '').replace(/^#/, '');
  if (!raw) return;
  const params = new URLSearchParams(raw);
  const tab = params.get('tab');
  if (tab) activateTab(tab, { syncHash: false });
  const techId = params.get('technique');
  if (techId && techId !== state.activeTechniqueId) {
    openTechniqueDrawer(techId);
  }
}

async function bootstrap() {
  initTheme();
  wireNavigation();

  const [manifest, taxonomy, stats, searchRes, recipesRes, playbooksRes, problemsRes, labsRes, sourcesRes, graphDoc] = await Promise.all([
    fetch('/api/v1/manifest.json').then((r) => r.json()),
    fetch('/api/v1/taxonomy').then((r) => r.json()),
    fetch('/api/v1/stats').then((r) => r.json()),
    fetch('/api/v1/search?limit=200').then((r) => r.json()),
    fetch('/api/v1/recipes').then((r) => r.json()),
    fetch('/api/v1/playbooks').then((r) => r.json()),
    fetch('/api/v1/open-problems').then((r) => r.json()),
    fetch('/api/v1/labs').then((r) => r.json()),
    fetch('/api/v1/sources.json').then((r) => r.json()),
    fetch('/api/v1/graph.json').then((r) => r.json())
  ]);

  state.manifest = manifest;
  state.taxonomy = taxonomy;
  state.stats = stats;
  state.techniques = searchRes.results || [];
  state.recipes = recipesRes.recipes || [];
  state.playbooks = playbooksRes.playbooks || [];
  state.openProblems = problemsRes.open_problems || [];
  state.labs = labsRes.labs || [];
  state.sources = sourcesRes.sources || [];
  state.graph = graphDoc;

  renderMetaBar();
  populateSelects();
  renderTechniques(state.techniques, searchRes.total || state.techniques.length);
  renderStackPicker();
  renderTopology();
  renderRecipes();
  renderLabs();
  renderPlaybooks();
  renderProblems();
  renderStatsStrip();
  renderSources();

  const snippets = getCopySnippets();
  document.getElementById('copy-value').textContent = snippets[state.copyMode];
  applyUrlHash();
}

bootstrap().catch((err) => {
  console.error('Failed to initialize harness-index workbench:', err);
});
