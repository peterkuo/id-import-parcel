'use strict';

// Single-source-of-truth adapter delegating all Indonesia 2026 Cross-Border Consignment
// (Barang Kiriman: PMK 96/2023 jo. PMK 111/2023 jo. PMK 4/2025, PMK 131/2024, PMK 51/2025,
// PER-2/BC/2023 Lampiran II & PMK 144/2022 Pasal 9) exact BigInt calculations to
// calculator-kit v1.1.0 + calc-descriptor.js.
const IdImportParcelCalc = (() => {
const isNodeCjs = typeof module !== 'undefined' && typeof require === 'function';
const CK = isNodeCjs
  ? require('./calc-kit.js')
  : (typeof CalculatorKit !== 'undefined' ? CalculatorKit : null);
const DESCRIPTOR = isNodeCjs
  ? require('./calc-descriptor.js')
  : (typeof CalculatorDescriptor !== 'undefined' ? CalculatorDescriptor : null);

if (!CK || !DESCRIPTOR) {
  throw new Error('CalculatorKit runtime and CalculatorDescriptor must be loaded before calc.js');
}

const kitEngine = CK.createCalculatorEngine(DESCRIPTOR);

const LAW_META = Object.freeze({
  region: 'ID',
  jurisdiction: DESCRIPTOR.LAW_META.jurisdiction,
  taxYear: Number(DESCRIPTOR.LAW_META.taxYear),
  effectiveFrom: DESCRIPTOR.LAW_META.effectiveFrom,
  effectiveTo: DESCRIPTOR.LAW_META.effectiveTo,
  reviewDue: DESCRIPTOR.LAW_META.reviewDue,
  timeZone: DESCRIPTOR.LAW_META.timeZone,
  authority: DESCRIPTOR.LAW_META.authority,
  officialUrl: DESCRIPTOR.LAW_META.officialUrl
});

const VALID_DECLARATION_MODES = Object.freeze(['auto', 'pib']);
const VALID_CATEGORIES = Object.freeze([
  'general', 'books_exempt', 'books_taxable',
  'cosmetics', 'iron_steel', 'watches',
  'bags', 'textiles', 'footwear', 'bicycles'
]);
const VALID_INSURANCE_MODES = Object.freeze(['actual_documented', 'deemed_0_5pct_cfr']);
const VALID_PPN_REGIMES = Object.freeze(['standard_11', 'luxury_12_ppnbm', 'exempt_pp49_2022']);
const VALID_BOOL_FLAGS = Object.freeze(['0', '1']);
const VALID_PIB_PPH_CATEGORIES = Object.freeze([
  'non_api_7_5', 'api_general_2_5', 'specified_7_5',
  'schedule_a_10', 'api_agri_0_5', 'gold_bar_0_25', 'exempt_0'
]);

const MAX_FOB_CENTS = 100000000;
const MAX_FREIGHT_CENTS = 50000000;
const MAX_INSURANCE_CENTS = 50000000;
const MIN_KURS_IDR = 1000;
const MAX_KURS_IDR = 100000;
const MAX_BM_BPS = 20000;

const DEFAULT_STATE = Object.freeze({
  declarationMode: 'auto',
  category: 'general',
  fobUsdCents: 10000,
  freightUsdCents: 2000,
  insuranceMode: 'actual_documented',
  insuranceUsdCents: 500,
  kursPajakIdr: 16000,
  ppnRegime: 'standard_11',
  mfnBmRateBps: 1000,
  pibPphCategory: 'non_api_7_5',
  hasNpwp: '1'
});

const SCENARIO_PRESETS = Object.freeze({
  cnGeneral: Object.freeze({ ...DEFAULT_STATE }),
  cnFashion25: Object.freeze({
    ...DEFAULT_STATE,
    category: 'footwear',
    fobUsdCents: 20000,
    freightUsdCents: 3000,
    insuranceUsdCents: 200
  }),
  deMinimis: Object.freeze({
    ...DEFAULT_STATE,
    category: 'general',
    fobUsdCents: 250,
    freightUsdCents: 150,
    insuranceUsdCents: 0
  }),
  pibFormal: Object.freeze({
    ...DEFAULT_STATE,
    category: 'general',
    fobUsdCents: 200000,
    freightUsdCents: 15000,
    insuranceUsdCents: 2500,
    mfnBmRateBps: 1000,
    pibPphCategory: 'non_api_7_5',
    hasNpwp: '0'
  })
});

const RUNTIME_STATE_KEYS = Object.freeze(Object.keys(DEFAULT_STATE));
const RUNTIME_STATE_KEY_SET = new Set(RUNTIME_STATE_KEYS);
const DRAFT_KEY_SET = new Set(['fobUsd', 'freightUsd', 'insuranceUsd', 'kursPajakIdr', 'mfnBmRatePct']);
const COMPUTE_KEY_SET = new Set([
  ...RUNTIME_STATE_KEYS,
  'fobUsd', 'freightUsd', 'insuranceUsd', 'mfnBmRatePct',
  'evaluationDate'
]);

function getJakartaTodayIso(now = new Date()) {
  if (!(now instanceof Date) || Number.isNaN(now.getTime())) {
    throw new TypeError('getJakartaTodayIso requires a valid Date');
  }
  const parts = Object.fromEntries(
    new Intl.DateTimeFormat('en-CA', {
      timeZone: LAW_META.timeZone || 'Asia/Jakarta',
      year: 'numeric',
      month: '2-digit',
      day: '2-digit'
    }).formatToParts(now).map(p => [p.type, p.value])
  );
  return `${parts.year}-${parts.month}-${parts.day}`;
}

function isLawReviewDue(now = new Date()) {
  const iso = getJakartaTodayIso(now);
  return Number(iso.replaceAll('-', '')) >= Number(LAW_META.reviewDue.replaceAll('-', ''));
}

// Strict real-calendar ISO date validation via Date.UTC (rejects 2026-02-30, 2026-13-01, etc.)
function isValidCalendarIsoDate(raw) {
  if (typeof raw !== 'string') return false;
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(raw);
  if (!m) return false;
  const y = Number(m[1]);
  const mo = Number(m[2]);
  const d = Number(m[3]);
  if (mo < 1 || mo > 12 || d < 1 || d > 31) return false;
  const dt = new Date(Date.UTC(y, mo - 1, d));
  return dt.getUTCFullYear() === y && dt.getUTCMonth() === mo - 1 && dt.getUTCDate() === d;
}

function formatCentsForInput(cents) {
  const n = typeof cents === 'bigint' ? Number(cents) : Number(cents);
  if (!Number.isSafeInteger(n) || n < 0) return '0.00';
  return `${Math.floor(n / 100)}.${String(n % 100).padStart(2, '0')}`;
}

function formatBpsForInput(bps) {
  const n = typeof bps === 'bigint' ? Number(bps) : Number(bps);
  if (!Number.isSafeInteger(n) || n < 0) return '0.00';
  return `${Math.floor(n / 100)}.${String(n % 100).padStart(2, '0')}`;
}

function fmtIdr(amount, lang = 'id') {
  const bi = typeof amount === 'bigint' ? amount : BigInt(Math.trunc(Number(amount || 0)));
  const neg = bi < 0n;
  const abs = neg ? -bi : bi;
  const sep = lang === 'id' ? '.' : ',';
  const grouped = abs.toString().replace(/\B(?=(\d{3})+(?!\d))/g, sep);
  return `${neg ? '−' : ''}Rp ${grouped}`;
}

function fmtIdrSen(sen, lang = 'id') {
  const bi = typeof sen === 'bigint' ? sen : BigInt(Math.trunc(Number(sen || 0)));
  const neg = bi < 0n;
  const abs = neg ? -bi : bi;
  const whole = (abs / 100n).toString();
  const frac = (abs % 100n).toString().padStart(2, '0');
  const sep = lang === 'id' ? '.' : ',';
  const dec = lang === 'id' ? ',' : '.';
  const grouped = whole.replace(/\B(?=(\d{3})+(?!\d))/g, sep);
  return `${neg ? '−' : ''}Rp ${grouped}${dec}${frac}`;
}

function fmtUsdCents(cents, lang = 'id') {
  const bi = typeof cents === 'bigint' ? cents : BigInt(Math.trunc(Number(cents || 0)));
  const neg = bi < 0n;
  const abs = neg ? -bi : bi;
  const whole = (abs / 100n).toString();
  const frac = (abs % 100n).toString().padStart(2, '0');
  const sep = lang === 'id' ? '.' : ',';
  const dec = lang === 'id' ? ',' : '.';
  const grouped = whole.replace(/\B(?=(\d{3})+(?!\d))/g, sep);
  return `${neg ? '−' : ''}$${grouped}${dec}${frac}`;
}

function fmtBpsPct(bps, lang = 'id') {
  const n = typeof bps === 'bigint' ? Number(bps) : Number(bps || 0);
  const whole = Math.floor(n / 100);
  const frac = n % 100;
  const dec = lang === 'id' ? ',' : '.';
  if (frac === 0) return `${whole}%`;
  const trimmed = String(frac).padStart(2, '0').replace(/0+$/, '');
  return `${whole}${dec}${trimmed}%`;
}

// Strict USD cents parser: rejects negatives before rounding, rejects grouping separators
function parseUsdCentsStrict(raw, minCents = 0, maxCents = MAX_FOB_CENTS) {
  if (typeof raw !== 'string') return { ok: false, cents: null, reason: 'not-string' };
  const trimmed = raw.trim();
  if (!trimmed) return { ok: false, cents: null, reason: 'empty' };
  if (trimmed.startsWith('-')) return { ok: false, cents: null, reason: 'negative-not-allowed' };
  if (!/^\d+(?:\.\d{1,2})?$/.test(trimmed)) return { ok: false, cents: null, reason: 'invalid-format' };
  const parsed = CK.parseStrictInputNumber(trimmed, {
    digits: 2,
    decimal: '.',
    group: ',',
    allowGrouping: false,
    allowSpaceGrouping: false,
    signed: false,
    min: BigInt(minCents),
    max: BigInt(maxCents)
  });
  if (parsed.status !== 'ok') return { ok: false, cents: null, reason: parsed.reason || 'out-of-range' };
  return { ok: true, cents: Number(parsed.value), reason: null };
}

function parseIntStrict(raw, minVal = MIN_KURS_IDR, maxVal = MAX_KURS_IDR) {
  if (typeof raw !== 'string') return { ok: false, value: null, reason: 'not-string' };
  const trimmed = raw.trim();
  if (!trimmed) return { ok: false, value: null, reason: 'empty' };
  if (trimmed.startsWith('-')) return { ok: false, value: null, reason: 'negative-not-allowed' };
  if (!/^\d+$/.test(trimmed)) return { ok: false, value: null, reason: 'invalid-integer' };
  const parsed = CK.parseStrictInputNumber(trimmed, {
    digits: 0,
    decimal: '.',
    group: ',',
    allowGrouping: false,
    allowSpaceGrouping: false,
    signed: false,
    min: BigInt(minVal),
    max: BigInt(maxVal)
  });
  if (parsed.status !== 'ok') return { ok: false, value: null, reason: parsed.reason || 'out-of-range' };
  return { ok: true, value: Number(parsed.value), reason: null };
}

function parseRateBpsStrict(raw, maxBps = MAX_BM_BPS) {
  return parseUsdCentsStrict(raw, 0, maxBps);
}

function checkPlainKeysOnly(obj, allowedSet) {
  if (!obj || typeof obj !== 'object' || Array.isArray(obj)) {
    return { ok: false, errorField: null, reason: 'invalid-input-object' };
  }
  if (Object.getOwnPropertySymbols(obj).length > 0) {
    return { ok: false, errorField: null, reason: 'symbol-key-not-allowed' };
  }
  for (const k of Object.getOwnPropertyNames(obj)) {
    const desc = Object.getOwnPropertyDescriptor(obj, k);
    if (!desc || !desc.enumerable) return { ok: false, errorField: k, reason: 'non-enumerable-key' };
    if (!allowedSet.has(k)) return { ok: false, errorField: k, reason: 'unknown-field' };
    if (obj[k] === undefined) return { ok: false, errorField: k, reason: 'undefined-field' };
  }
  return { ok: true, errorField: null, reason: null };
}

function rejectResult(reason, errorField = null) {
  return { ok: false, actionsAllowed: false, reason, errorField, ruleSetId: null };
}

function validateCrossField(s) {
  if (s.insuranceMode === 'deemed_0_5pct_cfr' && s.insuranceUsdCents > 0) {
    return rejectResult('deemed-insurance-requires-zero-actual', 'insuranceUsd');
  }
  if (s.ppnRegime === 'luxury_12_ppnbm' && s.category !== 'general') {
    return rejectResult('luxury-ppnbm-requires-general-category', 'ppnRegime');
  }
  return null;
}

function normalizeStateRuntime(input) {
  const keyCheck = checkPlainKeysOnly(input, COMPUTE_KEY_SET);
  if (!keyCheck.ok) return keyCheck;

  // Reject conflicting USD string vs Cents integer pairs, and reject number-type unit mismatches!
  const pairs = [
    { strKey: 'fobUsd', intKey: 'fobUsdCents', min: 1, max: MAX_FOB_CENTS },
    { strKey: 'freightUsd', intKey: 'freightUsdCents', min: 0, max: MAX_FREIGHT_CENTS },
    { strKey: 'insuranceUsd', intKey: 'insuranceUsdCents', min: 0, max: MAX_INSURANCE_CENTS },
    { strKey: 'mfnBmRatePct', intKey: 'mfnBmRateBps', min: 0, max: MAX_BM_BPS }
  ];

  const out = { ...DEFAULT_STATE };

  for (const p of pairs) {
    const hasStr = Object.hasOwn(input, p.strKey);
    const hasInt = Object.hasOwn(input, p.intKey);
    if (hasStr && hasInt) return { ok: false, errorField: p.strKey, reason: 'conflicting-unit-fields' };
    if (hasStr) {
      if (typeof input[p.strKey] !== 'string') {
        return { ok: false, errorField: p.strKey, reason: 'unit-type-mismatch' };
      }
      const parsed = parseUsdCentsStrict(input[p.strKey], p.min, p.max);
      if (!parsed.ok) return { ok: false, errorField: p.strKey, reason: parsed.reason };
      out[p.intKey] = parsed.cents;
    } else if (hasInt) {
      const v = input[p.intKey];
      if (!Number.isSafeInteger(v) || v < p.min || v > p.max) {
        return { ok: false, errorField: p.strKey, reason: 'invalid-minor-unit' };
      }
      out[p.intKey] = v;
    }
  }

  if (Object.hasOwn(input, 'kursPajakIdr')) {
    const v = input.kursPajakIdr;
    if (typeof v === 'string') {
      const parsed = parseIntStrict(v, MIN_KURS_IDR, MAX_KURS_IDR);
      if (!parsed.ok) return { ok: false, errorField: 'kursPajakIdr', reason: parsed.reason };
      out.kursPajakIdr = parsed.value;
    } else if (Number.isSafeInteger(v) && v >= MIN_KURS_IDR && v <= MAX_KURS_IDR) {
      out.kursPajakIdr = v;
    } else {
      return { ok: false, errorField: 'kursPajakIdr', reason: 'invalid-kurs' };
    }
  }

  const enums = [
    ['declarationMode', VALID_DECLARATION_MODES],
    ['category', VALID_CATEGORIES],
    ['insuranceMode', VALID_INSURANCE_MODES],
    ['ppnRegime', VALID_PPN_REGIMES],
    ['pibPphCategory', VALID_PIB_PPH_CATEGORIES],
    ['hasNpwp', VALID_BOOL_FLAGS]
  ];
  for (const [k, allowed] of enums) {
    if (Object.hasOwn(input, k)) {
      if (typeof input[k] !== 'string' || !allowed.includes(input[k])) {
        return { ok: false, errorField: k, reason: 'invalid-enum' };
      }
      out[k] = input[k];
    }
  }

  return { ok: true, state: out };
}

function toDescriptorInput(s) {
  return {
    declarationMode: s.declarationMode,
    category: s.category,
    fobUsd: formatCentsForInput(s.fobUsdCents),
    freightUsd: formatCentsForInput(s.freightUsdCents),
    insuranceMode: s.insuranceMode,
    insuranceUsd: formatCentsForInput(s.insuranceUsdCents),
    kursPajakIdr: String(s.kursPajakIdr),
    ppnRegime: s.ppnRegime,
    mfnBmRatePct: formatBpsForInput(s.mfnBmRateBps),
    pibPphCategory: s.pibPphCategory,
    hasNpwp: s.hasNpwp
  };
}

function computeIdImportParcel(input = {}, options = {}) {
  const evalDate = options.evaluationDate ?? input.evaluationDate ?? getJakartaTodayIso(new Date());
  if (!isValidCalendarIsoDate(evalDate)) {
    return rejectResult('invalid-evaluation-date', 'evaluationDate');
  }

  const norm = normalizeStateRuntime(input);
  if (!norm.ok) return rejectResult(norm.reason, norm.errorField);
  const s = norm.state;

  const crossErr = validateCrossField(s);
  if (crossErr) return crossErr;

  const ev = kitEngine.evaluate(toDescriptorInput(s), { evaluationDate: evalDate });
  if (!ev.actionsAllowed || !ev.snapshot) {
    const failedField = ev.errorField || ev.field || null;
    return rejectResult(ev.reason || ev.status || 'evaluation-failed', failedField);
  }

  const o = ev.snapshot.outputs;
  const toNum = v => (typeof v === 'bigint' ? Number(v) : Number(v));

  return {
    ok: true,
    actionsAllowed: true,
    ruleSetId: ev.ruleSetId,
    evaluationDate: evalDate,
    input: s,
    tierCode: toNum(o.tierCode),
    cifUsdCents: toNum(o.cifUsdCents),
    deemedInsuranceIdr: toNum(o.deemedInsuranceIdr),
    cifIdr: toNum(o.cifIdr),
    cashOutlayBaseIdr: toNum(o.cashOutlayBaseIdr),
    bmRateBps: toNum(o.bmRateBps),
    rawBmSen: toNum(o.rawBmSen),
    payableBmIdr: toNum(o.payableBmIdr),
    nilaiImporSen: toNum(o.nilaiImporSen),
    nilaiImporIdr: toNum(o.nilaiImporIdr),
    ppnEffectiveRatePct: toNum(o.ppnEffectiveRatePct),
    dppPpnIdr: toNum(o.dppPpnIdr),
    ppnIdr: toNum(o.ppnIdr),
    pphRateBps: toNum(o.pphRateBps),
    dppPphIdr: toNum(o.dppPphIdr),
    pphIdr: toNum(o.pphIdr),
    totalTaxesIdr: toNum(o.totalTaxesIdr),
    totalLandedCostIdr: toNum(o.totalLandedCostIdr)
  };
}

function evaluateRuntimeWithDrafts(state, drafts = {}, options = {}) {
  const keyCheck = checkPlainKeysOnly(state, RUNTIME_STATE_KEY_SET);
  if (!keyCheck.ok) return rejectResult(keyCheck.reason, keyCheck.errorField);
  const draftCheck = checkPlainKeysOnly(drafts, DRAFT_KEY_SET);
  if (!draftCheck.ok) return rejectResult(draftCheck.reason, draftCheck.errorField);

  const merged = { ...state };
  if (Object.hasOwn(drafts, 'fobUsd')) { delete merged.fobUsdCents; merged.fobUsd = drafts.fobUsd; }
  if (Object.hasOwn(drafts, 'freightUsd')) { delete merged.freightUsdCents; merged.freightUsd = drafts.freightUsd; }
  if (Object.hasOwn(drafts, 'insuranceUsd')) { delete merged.insuranceUsdCents; merged.insuranceUsd = drafts.insuranceUsd; }
  if (Object.hasOwn(drafts, 'kursPajakIdr')) { merged.kursPajakIdr = drafts.kursPajakIdr; }
  if (Object.hasOwn(drafts, 'mfnBmRatePct')) { delete merged.mfnBmRateBps; merged.mfnBmRatePct = drafts.mfnBmRatePct; }

  return computeIdImportParcel(merged, options);
}

// Scenario Hash codec (#preset=default for explicit default share; URIError-safe; rejects duplicates)
const HASH_ALLOWED_KEYS = new Set(['preset', 'dm', 'cat', 'fb', 'fr', 'im', 'in', 'kp', 'pr', 'bm', 'pp', 'np']);

function isDefaultState(s) {
  return RUNTIME_STATE_KEYS.every(k => s[k] === DEFAULT_STATE[k]);
}

function encodeScenarioHash(s) {
  const norm = normalizeStateRuntime(s);
  if (!norm.ok || validateCrossField(norm.state)) return '';
  const v = norm.state;
  if (isDefaultState(v)) return '#preset=default';
  const params = new URLSearchParams();
  if (v.declarationMode !== DEFAULT_STATE.declarationMode) params.set('dm', v.declarationMode);
  if (v.category !== DEFAULT_STATE.category) params.set('cat', v.category);
  if (v.fobUsdCents !== DEFAULT_STATE.fobUsdCents) params.set('fb', formatCentsForInput(v.fobUsdCents));
  if (v.freightUsdCents !== DEFAULT_STATE.freightUsdCents) params.set('fr', formatCentsForInput(v.freightUsdCents));
  if (v.insuranceMode !== DEFAULT_STATE.insuranceMode) params.set('im', v.insuranceMode);
  if (v.insuranceMode === 'actual_documented' && v.insuranceUsdCents !== DEFAULT_STATE.insuranceUsdCents) {
    params.set('in', formatCentsForInput(v.insuranceUsdCents));
  }
  if (v.kursPajakIdr !== DEFAULT_STATE.kursPajakIdr) params.set('kp', String(v.kursPajakIdr));
  if (v.ppnRegime !== DEFAULT_STATE.ppnRegime) params.set('pr', v.ppnRegime);
  if (v.mfnBmRateBps !== DEFAULT_STATE.mfnBmRateBps) params.set('bm', formatBpsForInput(v.mfnBmRateBps));
  if (v.pibPphCategory !== DEFAULT_STATE.pibPphCategory) params.set('pp', v.pibPphCategory);
  if (v.hasNpwp !== DEFAULT_STATE.hasNpwp) params.set('np', v.hasNpwp);
  const qs = params.toString();
  return qs ? `#${qs}` : '#preset=default';
}

function parseScenarioHashStatus(rawHash) {
  if (typeof rawHash !== 'string' || !rawHash || rawHash === '#') {
    return { status: 'empty', state: null };
  }
  const body = rawHash.startsWith('#') ? rawHash.slice(1) : rawHash;
  if (!body) return { status: 'empty', state: null };

  // Strict raw segment check: rejects empty segments (#&), missing '=', URIError (%-malformed), and duplicate keys
  const segments = body.split('&');
  const seen = new Set();
  const kv = {};
  for (const seg of segments) {
    if (!seg || !seg.includes('=')) return { status: 'invalid', state: null };
    const idx = seg.indexOf('=');
    const rawK = seg.slice(0, idx);
    const rawV = seg.slice(idx + 1);
    let k, val;
    try {
      k = decodeURIComponent(rawK.replaceAll('+', ' '));
      val = decodeURIComponent(rawV.replaceAll('+', ' '));
    } catch {
      return { status: 'invalid', state: null };
    }
    if (!HASH_ALLOWED_KEYS.has(k) || seen.has(k)) return { status: 'invalid', state: null };
    seen.add(k);
    kv[k] = val;
  }

  if (Object.hasOwn(kv, 'preset')) {
    if (seen.size !== 1) return { status: 'invalid', state: null };
    if (kv.preset === 'default') return { status: 'ok', state: { ...DEFAULT_STATE } };
    if (Object.hasOwn(SCENARIO_PRESETS, kv.preset)) {
      return { status: 'ok', state: { ...SCENARIO_PRESETS[kv.preset] } };
    }
    return { status: 'invalid', state: null };
  }

  const patch = {};
  if (Object.hasOwn(kv, 'dm')) patch.declarationMode = kv.dm;
  if (Object.hasOwn(kv, 'cat')) patch.category = kv.cat;
  if (Object.hasOwn(kv, 'fb')) patch.fobUsd = kv.fb;
  if (Object.hasOwn(kv, 'fr')) patch.freightUsd = kv.fr;
  if (Object.hasOwn(kv, 'im')) {
    patch.insuranceMode = kv.im;
    if (kv.im === 'deemed_0_5pct_cfr' && !Object.hasOwn(kv, 'in')) patch.insuranceUsd = '0.00';
  }
  if (Object.hasOwn(kv, 'in')) patch.insuranceUsd = kv.in;
  if (Object.hasOwn(kv, 'kp')) patch.kursPajakIdr = kv.kp;
  if (Object.hasOwn(kv, 'pr')) patch.ppnRegime = kv.pr;
  if (Object.hasOwn(kv, 'bm')) patch.mfnBmRatePct = kv.bm;
  if (Object.hasOwn(kv, 'pp')) patch.pibPphCategory = kv.pp;
  if (Object.hasOwn(kv, 'np')) patch.hasNpwp = kv.np;

  const norm = normalizeStateRuntime(patch);
  if (!norm.ok || validateCrossField(norm.state)) return { status: 'invalid', state: null };
  return { status: 'ok', state: norm.state };
}

function parseScenarioHash(rawHash) {
  const res = parseScenarioHashStatus(rawHash);
  return res.status === 'ok' ? res.state : null;
}

const api = {
  LAW_META,
  VALID_DECLARATION_MODES,
  VALID_CATEGORIES,
  VALID_INSURANCE_MODES,
  VALID_PPN_REGIMES,
  VALID_BOOL_FLAGS,
  VALID_PIB_PPH_CATEGORIES,
  DEFAULT_STATE,
  SCENARIO_PRESETS,
  getJakartaTodayIso,
  isLawReviewDue,
  isValidCalendarIsoDate,
  formatCentsForInput,
  formatBpsForInput,
  fmtIdr,
  fmtIdrSen,
  fmtUsdCents,
  fmtBpsPct,
  parseUsdCentsStrict,
  parseIntStrict,
  parseRateBpsStrict,
  encodeScenarioHash,
  parseScenarioHash,
  parseScenarioHashStatus,
  evaluateRuntimeWithDrafts,
  computeIdImportParcel
};

if (typeof module !== 'undefined') module.exports = api;
return api;
})();
