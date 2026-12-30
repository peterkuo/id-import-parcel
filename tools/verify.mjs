import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { runInNewContext } from 'node:vm';
import { offlineHTML } from './offline.mjs';
import { validateDirectoryNames } from './directory-names.mjs';
import { loadProfile } from './test-profile.mjs';

const require = createRequire(import.meta.url);
const CK = require('../calc-kit.js');
const DESCRIPTOR = require('../calc-descriptor.js');
const { messages, detectLanguage, matchLanguage, t } = require('../locales.js');
const {
  getJakartaTodayIso,
  isLawReviewDue,
  isValidCalendarIsoDate,
  DEFAULT_STATE,
  fmtIdr,
  fmtIdrSen,
  fmtUsdCents,
  parseUsdCentsStrict,
  parseIntStrict,
  encodeScenarioHash,
  parseScenarioHash,
  parseScenarioHashStatus,
  evaluateRuntimeWithDrafts,
  computeIdImportParcel
} = require('../calc.js');

const read = file => readFileSync(file, 'utf8').replaceAll('\r\n', '\n');

test('R219 test scope is versioned, linked and confirmed', () => {
  const plan = loadProfile(process.cwd());
  assert.ok(!plan.reasons.includes('missing'), 'Restore tools/test-profile.json');
  assert.match(read('docs/HANDOFF.md'), /\]\(\.\.\/tools\/test-profile\.json\)/);
});

test('HTML invariants, zero inline style attrs, ARIA non-nested tabpanels, dialog aria-labelledby, and offline SHA-256 CSP bundle', () => {
  const page = read('index.html');
  assert.match(page, /<html\b[^>]*\blang="id"[^>]*\bdata-region="ID"/);
  assert.match(page, /<code id="traceRuleVal"[^>]*>—<\/code>/);
  assert.doesNotMatch(page, /\sstyle="/i, 'index.html must have zero inline style="..." attributes');
  assert.match(page, /role="tablist"/);
  assert.match(page, /id="panelDetail"[^>]*role="tabpanel"/);
  assert.match(page, /<dialog id="helpDialog"[^>]*aria-labelledby="helpDialogTitle"/);
  assert.match(page, /id="tabResultBtn"[^>]*tabindex="0"/);
  assert.match(page, /id="tabInputBtn"[^>]*tabindex="-1"/);
  assert.match(page, /id="update"[^>]*hidden[^>]*>[^<]*<\/button><p data-text="browserUpdates"/);
  assert.match(read('style.css'), /#update\[hidden\]\s*\{\s*display:\s*none/);
  assert.match(page, /id="offline"[\s\S]*?<\/a><p data-text="downloadHelp"/);

  const builtOffline = offlineHTML();
  assert.equal(read('offline.html'), builtOffline, 'offline.html must match tools/offline.mjs output');
  assert.doesNotMatch(builtOffline, /data-text="(?:updates|browserUpdates|downloadHelp)"/);
  assert.match(builtOffline, /http-equiv="Content-Security-Policy"/);
  assert.match(builtOffline, /script-src 'sha256-/);
  assert.match(builtOffline, /style-src 'sha256-/);
  assert.doesNotMatch(builtOffline, /unsafe-inline/i);
  assert.doesNotMatch(builtOffline, /script-src 'self'/i);
});

test('Bilingual id + en dictionary completeness (data-text & data-aria-label) and safe empty fallback in t()', () => {
  assert.deepEqual(Object.keys(messages).sort(), ['en', 'id']);
  const idKeys = Object.keys(messages.id).sort();
  const enKeys = Object.keys(messages.en).sort();
  assert.deepEqual(enKeys, idKeys);
  for (const k of ['checking', 'latest', 'updated', 'updateFailed', 'updates', 'browserUpdates', 'downloadHelp']) {
    assert.ok(messages.id[k]?.trim(), `id.${k}`);
    assert.ok(messages.en[k]?.trim(), `en.${k}`);
  }
  assert.equal(t('id', '__nonexistent__'), '');
  assert.equal(t('en', '__nonexistent__'), '');

  const page = read('index.html');
  for (const [lang, dict] of Object.entries(messages)) {
    assert.equal(detectLanguage([lang]), lang);
    for (const field of idKeys) assert.ok(dict[field]?.trim(), `${lang}.${field}`);
    for (const [, field] of page.matchAll(/data-text="([^"]+)"/g)) {
      assert.ok(dict[field], `Missing ${lang}.${field} referenced in index.html`);
    }
    for (const [, field] of page.matchAll(/data-aria-label="([^"]+)"/g)) {
      assert.ok(dict[field], `Missing ${lang}.${field} aria-label in index.html`);
    }
  }
  assert.equal(matchLanguage('id-ID'), 'id');
  assert.equal(matchLanguage('en-US'), 'en');
  assert.equal(detectLanguage(['fr-FR']), 'id');
});

test('All 35 Oracles (incl. PER-2/BC/2023 Barang A, PP 49/2022 gold bars & soybeans, formal books_exempt) match BOTH calc.js AND native descriptor engine', () => {
  const oracleDoc = JSON.parse(read('tools/oracles/index.json'));
  const nativeEngine = CK.createCalculatorEngine(DESCRIPTOR);
  assert.ok(oracleDoc.cases.length >= 35, 'Must have 35 Oracles');
  for (const c of oracleDoc.cases) {
    assert.equal(c.origin, 'independent-hand-calculation', c.id);
    assert.ok(['official-example', 'statutory-scenario', 'boundary'].includes(c.kind), `${c.id} invalid kind`);
    const res = computeIdImportParcel(c.input, { evaluationDate: c.evaluationDate });
    assert.equal(res.ok, true, `${c.id} computeIdImportParcel failed: ${res.reason}`);
    assert.equal(res.ruleSetId, c.ruleVersion, `${c.id}.ruleSetId`);

    const nat = nativeEngine.evaluate(c.input, { evaluationDate: c.evaluationDate });
    assert.equal(nat.actionsAllowed, true, `${c.id} native engine failed: ${nat.reason}`);
    for (const [k, exp] of Object.entries(c.expected)) {
      assert.equal(String(res[k]), String(exp), `${c.id}.${k}`);
      assert.equal(String(nat.snapshot.outputs[k]), String(exp), `${c.id}.native.${k}`);
    }
  }
});

test('Dual-layer cross-field guards (deemed ins, impossible PPnBM categories), negative-before-rounding, unit mismatch & calendar date validation', () => {
  const nativeEngine = CK.createCalculatorEngine(DESCRIPTOR);
  const baseDefaults = Object.fromEntries(DESCRIPTOR.inputs.map(i => [i.id, i.default]));

  const contradictions = [
    { name: 'deemed insurance with non-zero actual insurance', patch: { insuranceMode: 'deemed_0_5pct_cfr', insuranceUsd: '5.00' }, errField: 'insuranceUsd' },
    { name: 'watches + luxury_12_ppnbm (P1-02)', patch: { category: 'watches', ppnRegime: 'luxury_12_ppnbm' }, errField: 'ppnRegime' },
    { name: 'bags + luxury_12_ppnbm (P1-02)', patch: { category: 'bags', ppnRegime: 'luxury_12_ppnbm' }, errField: 'ppnRegime' },
    { name: 'footwear + luxury_12_ppnbm (P1-02)', patch: { category: 'footwear', ppnRegime: 'luxury_12_ppnbm' }, errField: 'ppnRegime' },
    { name: 'books_exempt + luxury_12_ppnbm (P1-02)', patch: { category: 'books_exempt', ppnRegime: 'luxury_12_ppnbm' }, errField: 'ppnRegime' }
  ];

  for (const c of contradictions) {
    const r = computeIdImportParcel(c.patch, { evaluationDate: '2026-06-15' });
    assert.equal(r.ok, false, `calc.js must reject: ${c.name}`);
    assert.equal(r.actionsAllowed, false);
    assert.equal(r.errorField, c.errField);

    const nat = nativeEngine.evaluate({ ...baseDefaults, ...c.patch }, { evaluationDate: '2026-06-15' });
    assert.equal(nat.actionsAllowed, false, `native engine must reject: ${c.name}`);
  }

  assert.equal(isValidCalendarIsoDate('2026-02-28'), true);
  assert.equal(isValidCalendarIsoDate('2026-02-30'), false);
  assert.equal(computeIdImportParcel({}, { evaluationDate: '2026-02-30' }).ok, false);
  assert.equal(computeIdImportParcel({}, { evaluationDate: '2027-01-01' }).ok, false);

  assert.equal(parseUsdCentsStrict('-0.01').ok, false);
  assert.equal(parseIntStrict('-16000').ok, false);
  assert.equal(computeIdImportParcel({ fobUsd: 100 }, { evaluationDate: '2026-06-15' }).ok, false);
  assert.equal(computeIdImportParcel({ fobUsd: '100.00', fobUsdCents: 10000 }, { evaluationDate: '2026-06-15' }).ok, false);
  assert.equal(computeIdImportParcel({ unknownField: 1 }, { evaluationDate: '2026-06-15' }).ok, false);
  assert.equal(computeIdImportParcel({ [Symbol('x')]: 1 }, { evaluationDate: '2026-06-15' }).ok, false);
});

test('Scenario hash round-trip (#preset=default, URIError-safe, duplicate params, impossible PPnBM hash), formatters & directory names', () => {
  assert.equal(encodeScenarioHash(DEFAULT_STATE), '#preset=default');
  assert.deepEqual(parseScenarioHash('#preset=default'), DEFAULT_STATE);

  const custom = { ...DEFAULT_STATE, category: 'footwear', fobUsdCents: 20000, insuranceMode: 'deemed_0_5pct_cfr', insuranceUsdCents: 0 };
  const h = encodeScenarioHash(custom);
  assert.deepEqual(parseScenarioHash(h), custom);

  for (const bad of ['#bad=1', '#&', '#fb=%', '#fb=100.00&fb=200.00', '#im=deemed_0_5pct_cfr&in=5.00', '#cat=watches&pr=luxury_12_ppnbm']) {
    assert.equal(parseScenarioHashStatus(bad).status, 'invalid', `Must reject ${bad}`);
  }

  assert.equal(fmtIdr(386500, 'id'), 'Rp 386.500');
  assert.equal(fmtIdr(386500, 'en'), 'Rp 386,500');
  assert.equal(fmtIdrSen(17319680, 'id'), 'Rp 173.196,80');
  assert.equal(fmtUsdCents(12500, 'en'), '$125.00');
  assert.equal(typeof getJakartaTodayIso(new Date('2026-06-15T12:00:00Z')), 'string');
  assert.equal(isLawReviewDue(new Date('2026-12-30T12:00:00Z')), false);
  assert.equal(isLawReviewDue(new Date('2026-12-31T12:00:00Z')), true);

  assert.equal(evaluateRuntimeWithDrafts(DEFAULT_STATE, { fobUsd: 'abc' }, { evaluationDate: '2026-06-15' }).ok, false);
  validateDirectoryNames(JSON.parse(read('tools/directory-names.json')));
});

test('VM persistence, P1-03 corrupt enum rejection, P1-04 cross-tab re-opt-in/clear conflict & 4-key rollback, P2-01 empty hash recovery, AbortError & file:// share URL', async () => {
  function bootApp({ initialStorage = {}, initialHash = '', protocol = 'https:', nowIso = '2026-06-15T12:00:00Z', failSetKey = null, failRemoveKey = null, shareRejectName = null } = {}) {
    const store = new Map(Object.entries(initialStorage));
    const currentNow = new Date(nowIso);
    let lastCopied = '';
    const nodes = new Map();
    const makeEl = id => {
      if (nodes.has(id)) return nodes.get(id);
      const listeners = new Map();
      const attrs = new Map();
      const n = {
        id,
        value: '',
        textContent: '',
        hidden: false,
        disabled: false,
        open: false,
        dataset: {},
        style: {},
        classList: {
          _set: new Set(),
          add(c) { this._set.add(c); },
          remove(c) { this._set.delete(c); },
          toggle(c, f) { if (f === undefined ? !this._set.has(c) : f) this._set.add(c); else this._set.delete(c); }
        },
        getAttribute: k => attrs.get(k) ?? null,
        setAttribute: (k, v) => attrs.set(k, String(v)),
        removeAttribute: k => attrs.delete(k),
        addEventListener: (ev, fn) => {
          if (!listeners.has(ev)) listeners.set(ev, []);
          listeners.get(ev).push(fn);
        },
        dispatch(ev, payload = {}) {
          for (const fn of listeners.get(ev) || []) fn({ target: n, ...payload });
        },
        click() { this.dispatch('click'); }
      };
      nodes.set(id, n);
      return n;
    };

    const FakeDate = class extends Date {
      constructor(...args) { super(...(args.length ? args : [currentNow.getTime()])); }
      static now() { return currentNow.getTime(); }
    };

    const localStorage = {
      getItem: k => (store.has(k) ? store.get(k) : null),
      setItem: (k, v) => {
        if (failSetKey && k === failSetKey) throw new Error('QuotaExceededError');
        store.set(k, String(v));
      },
      removeItem: k => {
        if (failRemoveKey && (failRemoveKey === '*' || k === failRemoveKey)) throw new Error('RemoveBlocked');
        store.delete(k);
      }
    };

    const winListeners = new Map();
    const ctx = {
      Date: FakeDate,
      RELEASE: 'v001',
      Intl, URLSearchParams, Math, JSON, BigInt, Object, Array, Number, String, Boolean, Map, Set, Uint8Array,
      setTimeout: () => 1,
      clearTimeout: () => {},
      setInterval: () => 1,
      clearInterval: () => {},
      crypto: { randomUUID: () => 'gen-1111-2222-3333-444444444444' },
      location: { protocol, origin: protocol === 'file:' ? 'null' : 'https://example.test', pathname: '/id-import-parcel/', search: '', hash: initialHash, href: protocol === 'file:' ? 'file:///C:/offline.html' : `https://example.test/id-import-parcel/${initialHash}` },
      history: { state: null, replaceState: (_s, _t, u) => { ctx.location.href = u; ctx.location.hash = ''; } },
      navigator: {
        languages: ['id-ID'],
        clipboard: { writeText: async txt => { lastCopied = txt; } },
        share: shareRejectName ? async () => { const e = new Error('abort'); e.name = shareRejectName; throw e; } : undefined
      },
      localStorage,
      document: {
        documentElement: { lang: 'id' },
        visibilityState: 'visible',
        getElementById: id => makeEl(id),
        querySelector: () => null,
        querySelectorAll: () => []
      },
      window: null,
      CalculatorKit: CK,
      CalculatorDescriptor: DESCRIPTOR,
      IdImportParcelCalc: require('../calc.js'),
      messages,
      detectLanguage,
      t
    };
    ctx.window = {
      addEventListener: (ev, fn) => {
        if (!winListeners.has(ev)) winListeners.set(ev, []);
        winListeners.get(ev).push(fn);
      },
      dispatch: (ev, payload = {}) => {
        for (const fn of winListeners.get(ev) || []) fn(payload);
      },
      t
    };

    runInNewContext(read('app.js'), ctx, { filename: 'app.js' });
    return { ctx, store, nodes, getLastCopied: () => lastCopied };
  }

  // 1. Save -> Reload -> Restore -> Recompute round-trip
  const run1 = bootApp();
  run1.nodes.get('presetCnFashionBtn').click();
  assert.equal(run1.ctx.window.webAppCanReload(), false);
  run1.nodes.get('saveLocalBtn').click();
  assert.equal(run1.store.get('id-import-parcel.storageOptIn'), '1');
  assert.equal(run1.ctx.window.webAppCanReload(), true);

  const run2 = bootApp({ initialStorage: Object.fromEntries(run1.store.entries()) });
  assert.equal(run2.nodes.get('heroTotalOut').textContent, 'Rp 1.670.400');

  // 2. P1-03: Corrupt enum category:"BAD" MUST NOT silently coerce to default — enters corrupt banner & keeps raw data intact
  const badEnumRaw = run1.store.get('id-import-parcel.state.v2').replace('"footwear"', '"BAD"');
  const corruptEnumRun = bootApp({
    initialStorage: {
      'id-import-parcel.storageOptIn': '1',
      'id-import-parcel.storageOptInGen': 'g1',
      'id-import-parcel.state.v2': badEnumRaw
    }
  });
  assert.equal(corruptEnumRun.nodes.get('storageBanner').hidden, false, 'P1-03: corrupt enum must trigger corrupt banner');
  assert.equal(corruptEnumRun.store.get('id-import-parcel.state.v2'), badEnumRaw, 'P1-03: raw corrupt data must remain intact');

  // 3. P1-04: Unowned tab refuses re-opt-in AND clear if sibling tab wrote newer data since boot!
  const unownedRun = bootApp();
  unownedRun.store.set('id-import-parcel.storageOptIn', '1');
  unownedRun.store.set('id-import-parcel.storageOptInGen', 'sibling-gen');
  unownedRun.store.set('id-import-parcel.state.v2', run1.store.get('id-import-parcel.state.v2'));
  unownedRun.nodes.get('saveLocalBtn').click();
  assert.equal(unownedRun.store.get('id-import-parcel.storageOptInGen'), 'sibling-gen', 'P1-04: must refuse re-opt-in overwrite');
  unownedRun.nodes.get('clearLocalBtn').click();
  assert.equal(unownedRun.store.get('id-import-parcel.storageOptInGen'), 'sibling-gen', 'P1-04: must refuse unowned clear');

  // 4. P1-04: Opt-in mid-way write failure rolls back all 4 keys cleanly
  const rollbackRun = bootApp({ failSetKey: 'id-import-parcel.storageOptIn' });
  rollbackRun.nodes.get('saveLocalBtn').click();
  assert.equal(rollbackRun.store.has('id-import-parcel.storageOptInGen'), false, 'P1-04: rollback OPTIN_GEN_KEY');
  assert.equal(rollbackRun.store.has('id-import-parcel.state.v2'), false, 'P1-04: rollback STORAGE_V2_KEY');
  assert.equal(rollbackRun.store.has('id-import-parcel.language'), false, 'P1-04: rollback LANG_KEY');

  // 5. P2-01: Clearing invalid hash back to "" restores valid state & re-enables print/export buttons
  const hashRecRun = bootApp({ initialHash: '#bad=1' });
  assert.equal(hashRecRun.nodes.get('heroTotalOut').textContent, '—');
  assert.equal(hashRecRun.nodes.get('printBtn').disabled, true);
  hashRecRun.ctx.location.hash = '';
  hashRecRun.ctx.window.dispatch('hashchange');
  assert.equal(hashRecRun.nodes.get('heroTotalOut').textContent, 'Rp 386.500');
  assert.equal(hashRecRun.nodes.get('printBtn').disabled, false);

  // 6. file:// canonical share URL + AbortError silent
  const fileRun = bootApp({ protocol: 'file:' });
  fileRun.nodes.get('shareIncludeScenarioBtn').click();
  fileRun.nodes.get('shareBtn').click();
  await new Promise(r => setTimeout(r, 10));
  assert.equal(fileRun.getLastCopied(), 'https://peterkuo.github.io/id-import-parcel/#preset=default');

  const abortRun = bootApp({ shareRejectName: 'AbortError' });
  abortRun.nodes.get('shareBtn').click();
  await new Promise(r => setTimeout(r, 10));
  assert.equal(abortRun.getLastCopied(), '');
});

test('P1-05 & P1-06: 4-mode SW update in site.js (target, installing, early, other/reg.update fail) + download.js cache alignment', async () => {
  async function runSwMode(mode) {
    let reloaded = 0;
    const statusEl = { dataset: {}, textContent: '' };
    const updateBtn = { hidden: false, disabled: false, onclick: null };
    const listeners = new Map();
    const prevWorker = { id: 'v1' };
    const nextWorker = {
      id: 'v2',
      state: mode === 'installing' ? 'installing' : 'installed',
      _listeners: [],
      addEventListener(ev, fn) { this._listeners.push(fn); },
      removeEventListener(ev, fn) { this._listeners = this._listeners.filter(f => f !== fn); },
      postMessage(msg) {
        if (msg && msg.type === 'SKIP_WAITING') {
          if (mode === 'other') {
            sw.controller = { id: 'unrelated-worker' };
          } else {
            sw.controller = nextWorker;
          }
          for (const fn of listeners.get('controllerchange') || []) fn();
        }
      }
    };
    const reg = {
      active: {
        postMessage(msg, ports) {
          if (msg === 'check-and-update' && ports?.[0]) {
            ports[0].postMessage(2);
          }
        }
      },
      waiting: mode === 'target' || mode === 'other' ? nextWorker : null,
      installing: mode === 'installing' ? nextWorker : null,
      async update() {
        if (mode === 'updateReject') throw new Error('NetworkError');
        if (mode === 'early') {
          reg.active = nextWorker;
          sw.controller = nextWorker;
          for (const fn of listeners.get('controllerchange') || []) fn();
        } else if (mode === 'installing') {
          setTimeout(() => {
            nextWorker.state = 'installed';
            for (const fn of nextWorker._listeners) fn();
          }, 5);
        }
      }
    };
    const sw = {
      controller: prevWorker,
      ready: Promise.resolve(reg),
      register: async () => reg,
      addEventListener(ev, fn) { if (!listeners.has(ev)) listeners.set(ev, []); listeners.get(ev).push(fn); },
      removeEventListener(ev, fn) { listeners.set(ev, (listeners.get(ev) || []).filter(f => f !== fn)); }
    };
    const ctx = {
      RELEASE: 'v001',
      messages,
      URL, URLSearchParams, MessageChannel, Promise, setTimeout, clearTimeout, Number, Boolean, Error,
      matchMedia: () => ({ matches: true }),
      webAppCanReload: () => true,
      location: { protocol: 'https:', origin: 'https://example.test', pathname: '/id-import-parcel/', search: '', href: 'https://example.test/id-import-parcel/', reload: () => { reloaded++; } },
      navigator: { standalone: true, serviceWorker: sw, onLine: true },
      document: {
        documentElement: { lang: 'id' },
        visibilityState: 'visible',
        getElementById: id => (id === 'update' ? updateBtn : (id === 'updateStatus' ? statusEl : null)),
        querySelector: sel => (sel === 'dialog' ? { open: true } : null)
      },
      window: { top: null, self: null },
      console
    };
    ctx.window.top = ctx.window;
    ctx.window.self = ctx.window;
    ctx.globalThis = ctx;
    runInNewContext(read('site.js'), ctx, { filename: 'site.js' });
    await updateBtn.onclick();
    return { status: statusEl.dataset.text, reloaded };
  }

  assert.deepEqual(await runSwMode('target'), { status: 'updated', reloaded: 1 });
  assert.deepEqual(await runSwMode('installing'), { status: 'updated', reloaded: 1 });
  assert.deepEqual(await runSwMode('early'), { status: 'updated', reloaded: 1 });
  assert.deepEqual(await runSwMode('other'), { status: 'updateFailed', reloaded: 0 });
  assert.deepEqual(await runSwMode('updateReject'), { status: 'updateFailed', reloaded: 0 });

  // P1-06: Verify download.js aligns with id-import-parcel-${RELEASE} cache and sw.js serves offline.html & version.js
  const dlSrc = read('download.js');
  assert.match(dlSrc, /'id-import-parcel-' \+ RELEASE/);
  assert.match(dlSrc, /const RELEASE = '/);
  const swSrc = read('sw.js');
  assert.doesNotMatch(swSrc, /endsWith\('\/offline\.html'\)/, 'sw.js must serve cached offline.html & version.js offline');

  // P1-05: Sending prime-installed / prime-browser to sw.js must NOT call addAll or fetch into active CACHE
  let addAllCalled = 0;
  let fetchCalled = 0;
  const swListeners = new Map();
  const swCtx = {
    RELEASE: 'v001',
    importScripts: () => {},
    fetch: async () => { fetchCalled++; return { ok: true }; },
    caches: {
      open: async () => ({
        match: async () => ({ ok: true }),
        addAll: async () => { addAllCalled++; }
      })
    },
    self: {
      location: { origin: 'https://example.test' },
      addEventListener: (ev, fn) => swListeners.set(ev, fn),
      skipWaiting: () => {},
      clients: { claim: async () => {} }
    },
    Promise, Number, URL
  };
  runInNewContext(swSrc, swCtx, { filename: 'sw.js' });
  const msgHandler = swListeners.get('message');
  let posted = null;
  let waitPromise = null;
  msgHandler({
    data: 'prime-installed',
    ports: [{ postMessage: v => { posted = v; } }],
    waitUntil: p => { waitPromise = p; }
  });
  await waitPromise;
  assert.equal(posted, true, 'prime-installed reports cache completeness');
  assert.equal(addAllCalled, 0, 'prime-installed must NEVER call cache.addAll into active CACHE');
  assert.equal(fetchCalled, 0, 'prime-installed must NEVER fetch remote assets');
});
