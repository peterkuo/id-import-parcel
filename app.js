'use strict';

(() => {
const isNodeCjs = typeof module !== 'undefined' && typeof require === 'function';
const calcMod = isNodeCjs
  ? require('./calc.js')
  : (typeof IdImportParcelCalc !== 'undefined' ? IdImportParcelCalc : null);
const CK = isNodeCjs
  ? require('./calc-kit.js')
  : (typeof CalculatorKit !== 'undefined' ? CalculatorKit : null);

if (!calcMod || !CK) {
  throw new Error('IdImportParcelCalc (calc.js) and CalculatorKit (calc-kit.js) must be loaded before app.js');
}

const {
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
  parseScenarioHashStatus,
  evaluateRuntimeWithDrafts
} = calcMod;

if (typeof document !== 'undefined') {
  const el = id => document.getElementById(id);

  const CANONICAL_URL = 'https://peterkuo.github.io/id-import-parcel/';
  const OPTIN_KEY = 'id-import-parcel.storageOptIn';
  const OPTIN_GEN_KEY = 'id-import-parcel.storageOptInGen';
  const STORAGE_V2_KEY = 'id-import-parcel.state.v2';
  const STORAGE_V1_KEY = 'id-import-parcel.state.v1';
  const STORAGE_MIRROR_KEY = 'id-import-parcel.state.v2.mirror';
  const LANG_KEY = 'id-import-parcel.language';

  const DERIVED_OUTPUT_IDS = Object.freeze([
    'heroTotalOut', 'heroSubOut',
    'barCifVal', 'barBmVal', 'barPpnVal', 'barPphVal',
    'bmOut', 'bmSub', 'ppnOut', 'ppnSub', 'pphOut', 'pphSub', 'landedOut', 'landedSub',
    'rowCifOut', 'rowRawBmOut', 'rowNilaiImporOut', 'rowDppPpnOut', 'rowDppPphOut', 'rowDeemedInsOut',
    'traceRuleVal'
  ]);

  const FIELD_TO_DOM = Object.freeze({
    declarationMode: 'declarationModeIn',
    category: 'categoryIn',
    fobUsd: 'fobUsdIn',
    freightUsd: 'freightUsdIn',
    insuranceMode: 'insuranceModeIn',
    insuranceUsd: 'insuranceUsdIn',
    kursPajakIdr: 'kursPajakIdrIn',
    ppnRegime: 'ppnRegimeIn',
    mfnBmRatePct: 'mfnBmRatePctIn',
    pibPphCategory: 'pibPphCategoryIn',
    hasNpwp: 'hasNpwpIn'
  });

  // Strict V2 schema: enum + int ONLY (never unsupported 'string' or 'date')
  const stateSchema = CK.createStrictStateSchema({
    declarationMode: { type: 'enum', options: [...VALID_DECLARATION_MODES], default: DEFAULT_STATE.declarationMode },
    category: { type: 'enum', options: [...VALID_CATEGORIES], default: DEFAULT_STATE.category },
    fobUsdCents: { type: 'int', min: 1, max: 100000000, default: DEFAULT_STATE.fobUsdCents, v2String: true },
    freightUsdCents: { type: 'int', min: 0, max: 50000000, default: DEFAULT_STATE.freightUsdCents, v2String: true },
    insuranceMode: { type: 'enum', options: [...VALID_INSURANCE_MODES], default: DEFAULT_STATE.insuranceMode },
    insuranceUsdCents: { type: 'int', min: 0, max: 50000000, default: DEFAULT_STATE.insuranceUsdCents, v2String: true },
    kursPajakIdr: { type: 'int', min: 1000, max: 100000, default: DEFAULT_STATE.kursPajakIdr, v2String: true },
    ppnRegime: { type: 'enum', options: [...VALID_PPN_REGIMES], default: DEFAULT_STATE.ppnRegime },
    mfnBmRateBps: { type: 'int', min: 0, max: 20000, default: DEFAULT_STATE.mfnBmRateBps, v2String: true },
    pibPphCategory: { type: 'enum', options: [...VALID_PIB_PPH_CATEGORIES], default: DEFAULT_STATE.pibPphCategory },
    hasNpwp: { type: 'enum', options: [...VALID_BOOL_FLAGS], default: DEFAULT_STATE.hasNpwp }
  });

  // P1-03: Strict V2 validation BEFORE calling v2ToRuntime() so corrupt enums/ints are NEVER silently coerced to defaults.
  function validateV2StorageStrict(rawText) {
    if (typeof rawText !== 'string' || !rawText.trim()) return { ok: false, state: null };
    let parsed;
    try {
      parsed = JSON.parse(rawText);
    } catch {
      return { ok: false, state: null };
    }
    if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) return { ok: false, state: null };
    if (Object.keys(parsed).length === 0 || parsed.schemaVersion !== 2) return { ok: false, state: null };

    const reqKeys = Object.keys(DEFAULT_STATE);
    const parsedKeys = Object.keys(parsed).filter(k => k !== 'schemaVersion');
    if (parsedKeys.length !== reqKeys.length || !reqKeys.every(k => Object.hasOwn(parsed, k))) {
      return { ok: false, state: null };
    }

    if (typeof stateSchema.isValidV2 === 'function' && !stateSchema.isValidV2(parsed)) {
      return { ok: false, state: null };
    }

    // Explicit pre-coercion enum & integer string checks
    const enumChecks = [
      ['declarationMode', VALID_DECLARATION_MODES],
      ['category', VALID_CATEGORIES],
      ['insuranceMode', VALID_INSURANCE_MODES],
      ['ppnRegime', VALID_PPN_REGIMES],
      ['pibPphCategory', VALID_PIB_PPH_CATEGORIES],
      ['hasNpwp', VALID_BOOL_FLAGS]
    ];
    for (const [k, allowed] of enumChecks) {
      if (typeof parsed[k] !== 'string' || !allowed.includes(parsed[k])) {
        return { ok: false, state: null };
      }
    }

    const intChecks = [
      ['fobUsdCents', 1, 100000000],
      ['freightUsdCents', 0, 50000000],
      ['insuranceUsdCents', 0, 50000000],
      ['kursPajakIdr', 1000, 100000],
      ['mfnBmRateBps', 0, 20000]
    ];
    for (const [k, min, max] of intChecks) {
      const v = parsed[k];
      if (typeof v !== 'string' || !/^\d+$/.test(v)) return { ok: false, state: null };
      const num = Number(v);
      if (!Number.isSafeInteger(num) || num < min || num > max) return { ok: false, state: null };
    }

    let restored;
    try {
      restored = stateSchema.v2ToRuntime(parsed);
    } catch {
      return { ok: false, state: null };
    }
    if (!restored || typeof restored !== 'object') return { ok: false, state: null };
    const check = evaluateRuntimeWithDrafts(restored, {}, { evaluationDate: '2026-06-15' });
    if (!check.ok) return { ok: false, state: null };
    return { ok: true, state: restored };
  }

  let currentLang = typeof detectLanguage === 'function'
    ? detectLanguage(typeof navigator !== 'undefined' ? (navigator.languages || [navigator.language]) : ['id'])
    : 'id';
  let storageOptIn = false;
  let optInGen = null;
  // P1-04: Track baseline from boot even when NOT opted in; do NOT wipe on cross-tab revoke!
  let knownOptInGen = null;
  let lastKnownV2Known = false;
  let lastKnownV2Raw = null;
  let pendingClear = false;
  let clearedV2DuringPendingClear = null;
  let storageCorruptError = false;
  let corruptSeenGen = null;
  let corruptSeenRaw = null;
  let storageBannerMode = 'none';
  let shareIncludeScenario = false;
  let state = { ...DEFAULT_STATE };
  let drafts = {};
  let editingDomId = null;
  let activeHashError = null;
  let lastValidResult = null;
  let toastUndoSnapshot = null;
  let toastTimer = null;
  let rolloverTimer = null;
  let lastEvaluatedDate = null;
  let printDetailsState = null;

  function todayEvaluationDate() {
    return getJakartaTodayIso(new Date());
  }

  function t(key) {
    if (typeof window !== 'undefined' && typeof window.t === 'function') {
      return window.t(currentLang, key);
    }
    const dict = (typeof messages !== 'undefined' && (messages[currentLang] || messages.id)) || {};
    return Object.hasOwn(dict, key) ? dict[key] : '';
  }

  function applyLocaleTexts() {
    document.documentElement.lang = currentLang;
    for (const node of document.querySelectorAll('[data-text]')) {
      const k = node.getAttribute('data-text');
      if (k) node.textContent = t(k);
    }
    for (const node of document.querySelectorAll('[data-aria-label]')) {
      const k = node.getAttribute('data-aria-label');
      if (k) node.setAttribute('aria-label', t(k));
    }
    if (el('language')) el('language').value = currentLang;
    if (storageBannerMode !== 'none') updateStorageBanner(storageBannerMode);
  }

  function safeGetStorageItem(key) {
    try {
      return { ok: true, value: localStorage.getItem(key) };
    } catch {
      return { ok: false, value: null };
    }
  }

  function newGenToken() {
    if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
      return crypto.randomUUID();
    }
    if (typeof crypto !== 'undefined' && typeof crypto.getRandomValues === 'function') {
      const b = new Uint8Array(16);
      crypto.getRandomValues(b);
      b[6] = (b[6] & 0x0f) | 0x40;
      b[8] = (b[8] & 0x3f) | 0x80;
      const hex = [...b].map(x => x.toString(16).padStart(2, '0')).join('');
      return `${hex.slice(0, 8)}-${hex.slice(8, 12)}-${hex.slice(12, 16)}-${hex.slice(16, 20)}-${hex.slice(20)}`;
    }
    return '00000000-0000-4000-8000-000000000000';
  }

  function updateStorageBanner(mode) {
    storageBannerMode = mode;
    const banner = el('storageBanner');
    const txt = el('storageBannerText');
    const btn = el('recoverStorageBtn');
    if (!banner) return;
    if (mode === 'none') {
      banner.hidden = true;
      return;
    }
    if (mode === 'corrupt') {
      if (txt) txt.textContent = t('storageRecoveryMsg');
      if (btn) btn.textContent = t('storageRecoverBtn');
      banner.hidden = false;
    } else if (mode === 'conflict') {
      if (txt) txt.textContent = t('storageConflictMsg');
      if (btn) btn.textContent = t('storageDismissBtn');
      banner.hidden = false;
    }
  }

  // Fail-Fast clearAllAppStorage(): delete data keys FIRST; if ANY fails, return false immediately without deleting OPTIN_KEY or OPTIN_GEN_KEY!
  function clearAllAppStorage() {
    for (const k of [STORAGE_V2_KEY, STORAGE_V1_KEY, STORAGE_MIRROR_KEY, LANG_KEY]) {
      try {
        localStorage.removeItem(k);
      } catch {
        return false;
      }
    }
    for (const k of [OPTIN_KEY, OPTIN_GEN_KEY]) {
      try {
        localStorage.removeItem(k);
      } catch {
        return false;
      }
    }
    return true;
  }

  let historyStack = null;

  function syncUndoButtons() {
    if (!historyStack) return;
    if (el('undoStepBtn')) el('undoStepBtn').disabled = !historyStack.canUndo();
    if (el('redoStepBtn')) el('redoStepBtn').disabled = !historyStack.canRedo();
  }

  function clearAllHistory(cleanState = state) {
    toastUndoSnapshot = null;
    if (el('undoBtn')) el('undoBtn').hidden = true;
    if (historyStack) historyStack.clear({ state: { ...cleanState }, drafts: {} });
    syncUndoButtons();
  }

  // P1-04: Preserve knownOptInGen & lastKnownV2Known/lastKnownV2Raw baseline so subsequent re-opt-in or clear detects sibling-tab changes!
  function handleCrossTabRevoke() {
    storageOptIn = false;
    optInGen = null;
    pendingClear = false;
    clearedV2DuringPendingClear = null;
    if (el('saveLocalBtn')) el('saveLocalBtn').setAttribute('aria-pressed', 'false');
    clearAllHistory(state);
    updateStorageBanner('conflict');
  }

  function isStateValidForWrite() {
    return Boolean(lastValidResult && lastValidResult.ok && !activeHashError && !storageCorruptError && Object.keys(drafts).length === 0);
  }

  function hasSiblingStorageDiverged(liveGenVal, liveV2Val) {
    if (!lastKnownV2Known) return false;
    return liveGenVal !== knownOptInGen || liveV2Val !== lastKnownV2Raw;
  }

  function createGatedAdapter(ctrlGen) {
    return {
      writeV2(v2Obj) {
        if (!ctrlGen || pendingClear) return { ok: false, reason: 'blocked' };
        const liveOptRes = safeGetStorageItem(OPTIN_KEY);
        const liveGenRes = safeGetStorageItem(OPTIN_GEN_KEY);
        const liveV2Res = safeGetStorageItem(STORAGE_V2_KEY);
        if (!liveOptRes.ok || !liveGenRes.ok || !liveV2Res.ok) {
          return { ok: false, reason: 'storage-read-error' };
        }
        if (liveOptRes.value !== '1' || liveGenRes.value !== ctrlGen) {
          return { ok: false, reason: 'stale-gen' };
        }
        if (lastKnownV2Known && liveV2Res.value !== lastKnownV2Raw) {
          return { ok: false, reason: 'stale-v2-conflict' };
        }
        const prevStateRaw = liveV2Res.value;
        try {
          const serialized = JSON.stringify(v2Obj);
          localStorage.setItem(STORAGE_V2_KEY, serialized);
          lastKnownV2Known = true;
          lastKnownV2Raw = serialized;
          knownOptInGen = ctrlGen;
          return { ok: true, reason: null };
        } catch (err) {
          if (prevStateRaw !== null) {
            try { localStorage.setItem(STORAGE_V2_KEY, prevStateRaw); } catch {}
          }
          return { ok: false, reason: 'quota-error', err };
        }
      }
    };
  }

  function saveStateIfOptIn() {
    if (!storageOptIn || !optInGen || pendingClear || !isStateValidForWrite()) return true;
    const adapter = createGatedAdapter(optInGen);
    const res = adapter.writeV2(stateSchema.runtimeToV2(state));
    if (!res.ok && (res.reason === 'stale-gen' || res.reason === 'stale-v2-conflict')) {
      handleCrossTabRevoke();
      return false;
    }
    if (!res.ok) {
      storageOptIn = false;
      if (el('saveLocalBtn')) el('saveLocalBtn').setAttribute('aria-pressed', 'false');
      showToast(t('toastStorageError'));
      return false;
    }
    return true;
  }

  function rollbackStorageKeys(prevMap) {
    for (const [k, prevVal] of Object.entries(prevMap)) {
      try {
        if (prevVal === null) localStorage.removeItem(k);
        else localStorage.setItem(k, prevVal);
      } catch {}
    }
  }

  // P1-04: 2-phase commit for OPTIN_KEY with baseline conflict check + full 4-key rollback on mid-way failure!
  function enableStorageOptIn() {
    if (!isStateValidForWrite()) {
      showToast(t('toastStorageError'));
      return false;
    }
    const liveOpt = safeGetStorageItem(OPTIN_KEY);
    const liveGen = safeGetStorageItem(OPTIN_GEN_KEY);
    const liveV2 = safeGetStorageItem(STORAGE_V2_KEY);
    const liveLang = safeGetStorageItem(LANG_KEY);
    if (!liveOpt.ok || !liveGen.ok || !liveV2.ok || !liveLang.ok) {
      showToast(t('toastStorageError'));
      return false;
    }

    if (pendingClear) {
      if (liveV2.value !== clearedV2DuringPendingClear) {
        handleCrossTabRevoke();
        return false;
      }
      pendingClear = false;
      clearedV2DuringPendingClear = null;
    }

    // Refuse overwrite if another tab wrote newer data since our baseline!
    if (hasSiblingStorageDiverged(liveGen.value, liveV2.value)) {
      handleCrossTabRevoke();
      return false;
    }

    const nextGen = optInGen && liveOpt.value === '1' && liveGen.value === optInGen ? optInGen : newGenToken();
    const prevSnapshot = {
      [OPTIN_KEY]: liveOpt.value,
      [OPTIN_GEN_KEY]: liveGen.value,
      [STORAGE_V2_KEY]: liveV2.value,
      [LANG_KEY]: liveLang.value
    };
    const serialized = JSON.stringify(stateSchema.runtimeToV2(state));
    try {
      localStorage.setItem(OPTIN_GEN_KEY, nextGen);
      localStorage.setItem(STORAGE_V2_KEY, serialized);
      localStorage.setItem(LANG_KEY, currentLang);
      localStorage.setItem(OPTIN_KEY, '1');
    } catch {
      rollbackStorageKeys(prevSnapshot);
      showToast(t('toastStorageError'));
      return false;
    }
    storageOptIn = true;
    optInGen = nextGen;
    knownOptInGen = nextGen;
    lastKnownV2Known = true;
    lastKnownV2Raw = serialized;
    storageCorruptError = false;
    corruptSeenGen = null;
    corruptSeenRaw = null;
    updateStorageBanner('none');
    if (el('saveLocalBtn')) el('saveLocalBtn').setAttribute('aria-pressed', 'true');
    showToast(t('toastSavedOn'));
    return true;
  }

  // P1-04: Compare live OPTIN_GEN & STORAGE_V2_KEY against baseline even when unowned before clearing!
  function disableOrClearStorage({ isClearButton = false } = {}) {
    const liveOpt = safeGetStorageItem(OPTIN_KEY);
    const liveGen = safeGetStorageItem(OPTIN_GEN_KEY);
    const liveV2 = safeGetStorageItem(STORAGE_V2_KEY);
    if (!liveOpt.ok || !liveGen.ok || !liveV2.ok) {
      pendingClear = true;
      clearedV2DuringPendingClear = null;
      showToast(t('toastStorageError'));
      return false;
    }
    if (hasSiblingStorageDiverged(liveGen.value, liveV2.value)) {
      handleCrossTabRevoke();
      return false;
    }
    if (optInGen && liveOpt.value === '1' && liveGen.value !== optInGen) {
      handleCrossTabRevoke();
      return false;
    }
    pendingClear = true;
    clearedV2DuringPendingClear = liveV2.value;
    const cleared = clearAllAppStorage();
    if (!cleared) {
      storageOptIn = false;
      if (el('saveLocalBtn')) el('saveLocalBtn').setAttribute('aria-pressed', 'false');
      showToast(t('toastStorageError'));
      return false;
    }
    pendingClear = false;
    clearedV2DuringPendingClear = null;
    storageOptIn = false;
    optInGen = null;
    knownOptInGen = null;
    lastKnownV2Known = true;
    lastKnownV2Raw = null;
    storageCorruptError = false;
    corruptSeenGen = null;
    corruptSeenRaw = null;
    updateStorageBanner('none');
    if (el('saveLocalBtn')) el('saveLocalBtn').setAttribute('aria-pressed', 'false');
    showToast(t(isClearButton ? 'toastCleared' : 'toastSavedOff'));
    return true;
  }

  function showToast(msg, { allowUndo = false } = {}) {
    const toast = el('toast');
    const txt = el('toastText');
    const undoBtn = el('undoBtn');
    if (!toast || !txt) return;
    txt.textContent = msg;
    if (undoBtn) undoBtn.hidden = !allowUndo;
    toast.classList.add('show');
    if (typeof toast.showPopover === 'function') {
      try { if (!toast.matches(':popover-open')) toast.showPopover(); } catch {}
    }
    if (toastTimer) clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      toast.classList.remove('show');
      if (typeof toast.hidePopover === 'function') {
        try { if (toast.matches(':popover-open')) toast.hidePopover(); } catch {}
      }
      if (undoBtn) undoBtn.hidden = true;
      toastUndoSnapshot = null;
    }, allowUndo ? 6000 : 3200);
  }

  function clearStaleHashOnEdit() {
    if (typeof location !== 'undefined' && location.hash && typeof history !== 'undefined' && history.replaceState) {
      const clean = location.href.split('#')[0];
      try { history.replaceState(history.state, '', clean); } catch {}
    }
    activeHashError = null;
  }

  function syncControlsFromState() {
    if (el('categoryIn')) el('categoryIn').value = state.category;
    if (el('declarationModeIn')) el('declarationModeIn').value = state.declarationMode;
    if (el('insuranceModeIn')) el('insuranceModeIn').value = state.insuranceMode;
    if (el('pibPphCategoryIn')) el('pibPphCategoryIn').value = state.pibPphCategory;
    if (el('hasNpwpIn')) el('hasNpwpIn').value = state.hasNpwp;
    if (el('ppnRegimeIn')) el('ppnRegimeIn').value = state.ppnRegime;

    const mapDraftOrState = [
      ['fobUsdIn', 'fobUsd', formatCentsForInput(state.fobUsdCents)],
      ['freightUsdIn', 'freightUsd', formatCentsForInput(state.freightUsdCents)],
      ['insuranceUsdIn', 'insuranceUsd', formatCentsForInput(state.insuranceUsdCents)],
      ['kursPajakIdrIn', 'kursPajakIdr', String(state.kursPajakIdr)],
      ['mfnBmRatePctIn', 'mfnBmRatePct', formatBpsForInput(state.mfnBmRateBps)]
    ];
    for (const [domId, draftKey, fallback] of mapDraftOrState) {
      const node = el(domId);
      if (!node || domId === editingDomId) continue;
      node.value = Object.hasOwn(drafts, draftKey) ? drafts[draftKey] : fallback;
    }

    if (el('insuranceUsdIn')) {
      el('insuranceUsdIn').disabled = state.insuranceMode === 'deemed_0_5pct_cfr';
    }

    const presetMap = [
      ['presetCnGeneralBtn', SCENARIO_PRESETS.cnGeneral],
      ['presetCnFashionBtn', SCENARIO_PRESETS.cnFashion25],
      ['presetDeMinimisBtn', SCENARIO_PRESETS.deMinimis],
      ['presetPibFormalBtn', SCENARIO_PRESETS.pibFormal]
    ];
    for (const [btnId, preset] of presetMap) {
      const btn = el(btnId);
      if (!btn) continue;
      const match = Object.keys(drafts).length === 0 && Object.keys(DEFAULT_STATE).every(k => state[k] === preset[k]);
      btn.classList.toggle('is-active', match);
    }
  }

  function clearInvalidMarks() {
    for (const domId of Object.values(FIELD_TO_DOM)) {
      const node = el(domId);
      if (node) {
        node.classList.remove('is-invalid');
        node.removeAttribute('aria-invalid');
      }
    }
  }

  function retractOutputs(errMsg, errorField = null) {
    lastValidResult = null;
    clearInvalidMarks();
    if (errorField && FIELD_TO_DOM[errorField]) {
      const node = el(FIELD_TO_DOM[errorField]);
      if (node) {
        node.classList.add('is-invalid');
        node.setAttribute('aria-invalid', 'true');
      }
    }
    for (const id of DERIVED_OUTPUT_IDS) {
      const node = el(id);
      if (node) node.textContent = '—';
    }
    for (const barId of ['barCifFill', 'barBmFill', 'barPpnFill', 'barPphFill']) {
      const b = el(barId);
      if (b) b.style.width = '0%';
    }
    const pill = el('statusPill');
    if (pill) {
      pill.textContent = t('statusInvalid');
      pill.setAttribute('data-status', 'error');
    }
    if (el('validationMsg')) {
      el('validationMsg').textContent = errMsg;
      el('validationMsg').hidden = false;
    }
    if (el('inputValidationMsg')) {
      el('inputValidationMsg').textContent = errMsg;
      el('inputValidationMsg').hidden = false;
    }
    if (el('policyNotice')) el('policyNotice').hidden = true;
    for (const btnId of ['copySummaryBtn', 'exportCsvBtn', 'printBtn']) {
      if (el(btnId)) el(btnId).disabled = true;
    }
  }

  // P2-02: Dynamic Hero subtitle derived from actual result (never hardcodes 11% when 0% or 12% applies)
  function buildHeroSubtitle(res, lang) {
    const bmTxt = res.bmRateBps === 0
      ? (lang === 'id' ? 'BM 0% (dibebaskan)' : 'Duty 0% (exempt)')
      : `BM ${fmtBpsPct(res.bmRateBps, lang)}`;
    const ppnTxt = res.ppnEffectiveRatePct === 0
      ? (lang === 'id' ? 'PPN 0% (dibebaskan)' : 'PPN 0% (exempt)')
      : (res.ppnEffectiveRatePct === 12
        ? (lang === 'id' ? 'PPN 12% penuh (PPnBM)' : 'PPN 12% full (PPnBM)')
        : (lang === 'id' ? 'PPN 11% efektif' : 'PPN 11% eff.'));
    const pphTxt = res.pphRateBps === 0
      ? (lang === 'id' ? 'PPh 0% (dikecualikan)' : 'PPh 0% (excluded)')
      : `PPh ${fmtBpsPct(res.pphRateBps, lang)}`;
    return `${bmTxt} · ${ppnTxt} · ${pphTxt}`;
  }

  function render() {
    const evalDate = todayEvaluationDate();
    lastEvaluatedDate = evalDate;
    if (el('lawReview')) el('lawReview').hidden = !isLawReviewDue(new Date());

    syncControlsFromState();

    if (activeHashError) {
      retractOutputs(t('errHashInvalid'), null);
      return;
    }

    const res = evaluateRuntimeWithDrafts(state, drafts, { evaluationDate: evalDate });
    if (!res.ok) {
      let msg = t('errNegativeOrFormat');
      if (res.reason === 'deemed-insurance-requires-zero-actual') msg = t('errDeemedIns');
      else if (res.reason === 'luxury-ppnbm-requires-general-category') msg = t('errPpnbmCategory');
      else if (res.reason === 'out-of-window' || res.reason === 'no-active-ruleset') msg = t('errOutOfWindow');
      retractOutputs(msg, res.errorField);
      return;
    }

    lastValidResult = res;
    clearInvalidMarks();
    if (el('validationMsg')) el('validationMsg').hidden = true;
    if (el('inputValidationMsg')) el('inputValidationMsg').hidden = true;
    for (const btnId of ['copySummaryBtn', 'exportCsvBtn', 'printBtn']) {
      if (el(btnId)) el(btnId).disabled = false;
    }

    const lang = currentLang;
    const pill = el('statusPill');
    if (pill) {
      if (res.tierCode === 1) {
        pill.textContent = t('statusDeMinimis');
        pill.setAttribute('data-status', 'ok');
      } else if (res.tierCode === 2) {
        pill.textContent = t('statusCn');
        pill.setAttribute('data-status', 'info');
      } else {
        pill.textContent = t('statusPib');
        pill.setAttribute('data-status', 'warn');
      }
    }

    if (el('heroTotalOut')) el('heroTotalOut').textContent = fmtIdr(res.totalTaxesIdr, lang);
    if (el('heroSubOut')) el('heroSubOut').textContent = buildHeroSubtitle(res, lang);

    const maxBar = Math.max(res.cifIdr, res.payableBmIdr, res.ppnIdr, res.pphIdr, 1);
    const setBar = (fillId, valId, amount) => {
      if (el(fillId)) el(fillId).style.width = `${Math.round((amount / maxBar) * 100)}%`;
      if (el(valId)) el(valId).textContent = fmtIdr(amount, lang);
    };
    setBar('barCifFill', 'barCifVal', res.cifIdr);
    setBar('barBmFill', 'barBmVal', res.payableBmIdr);
    setBar('barPpnFill', 'barPpnVal', res.ppnIdr);
    setBar('barPphFill', 'barPphVal', res.pphIdr);

    if (el('bmOut')) el('bmOut').textContent = fmtIdr(res.payableBmIdr, lang);
    if (el('bmSub')) el('bmSub').textContent = `${fmtBpsPct(res.bmRateBps, lang)} · ${fmtIdrSen(res.rawBmSen, lang)}`;
    if (el('ppnOut')) el('ppnOut').textContent = fmtIdr(res.ppnIdr, lang);
    if (el('ppnSub')) {
      el('ppnSub').textContent = res.ppnEffectiveRatePct === 0
        ? (lang === 'id' ? '0% · dibebaskan (PP 49/2022 / PMK 5/2020)' : '0% · exempt (PP 49/2022 / PMK 5/2020)')
        : (res.ppnEffectiveRatePct === 12
          ? (lang === 'id' ? '12% penuh (objek PPnBM)' : '12% full (PPnBM item)')
          : (lang === 'id' ? '11% efektif (12% × 11/12)' : '11% eff. (12% × 11/12)'));
    }
    if (el('pphOut')) el('pphOut').textContent = fmtIdr(res.pphIdr, lang);
    if (el('pphSub')) {
      el('pphSub').textContent = res.pphRateBps === 0
        ? (lang === 'id' ? '0% · dikecualikan' : '0% · excluded')
        : `${fmtBpsPct(res.pphRateBps, lang)} · DPP ${fmtIdr(res.dppPphIdr, lang)}`;
    }
    if (el('landedOut')) el('landedOut').textContent = fmtIdr(res.totalLandedCostIdr, lang);
    if (el('landedSub')) el('landedSub').textContent = `CIF ${fmtUsdCents(res.cifUsdCents, lang)} + ${fmtIdr(res.totalTaxesIdr, lang)}`;

    if (el('rowCifOut')) el('rowCifOut').textContent = fmtIdr(res.cifIdr, lang);
    if (el('rowRawBmOut')) el('rowRawBmOut').textContent = fmtIdrSen(res.rawBmSen, lang);
    if (el('rowNilaiImporOut')) el('rowNilaiImporOut').textContent = fmtIdrSen(res.nilaiImporSen, lang);
    if (el('rowDppPpnOut')) el('rowDppPpnOut').textContent = fmtIdr(res.dppPpnIdr, lang);
    if (el('rowDppPphOut')) el('rowDppPphOut').textContent = fmtIdr(res.dppPphIdr, lang);
    if (el('rowDeemedInsOut')) el('rowDeemedInsOut').textContent = fmtIdr(res.deemedInsuranceIdr, lang);
    if (el('traceRuleVal')) el('traceRuleVal').textContent = res.ruleSetId;

    // P2-03: Show CN rounding/estimator note for ALL CN cases (tierCode === 2), not only pphRateBps > 0.
    const notice = el('policyNotice');
    if (notice) {
      const notes = [];
      if (res.tierCode === 2) notes.push(t('estimatorNoteCn'));
      if (state.insuranceMode === 'deemed_0_5pct_cfr') notes.push(t('estimatorNoteDeemed'));
      if (notes.length > 0) {
        notice.textContent = notes.join(' ');
        notice.hidden = false;
      } else {
        notice.hidden = true;
      }
    }
  }

  function commitMutation(nextState, nextDrafts = {}, { pushHistory = true } = {}) {
    clearStaleHashOnEdit();
    state = { ...nextState };
    drafts = { ...nextDrafts };
    render();
    if (pushHistory && historyStack && Object.keys(drafts).length === 0 && lastValidResult && lastValidResult.ok) {
      historyStack.push({ state: { ...state }, drafts: {} });
      syncUndoButtons();
    }
    saveStateIfOptIn();
  }

  function wireNumberInput(domId, draftKey, stateKey, parserFn) {
    const node = el(domId);
    if (!node) return;
    node.addEventListener('focus', () => { editingDomId = domId; });
    node.addEventListener('blur', () => {
      if (editingDomId === domId) editingDomId = null;
      syncControlsFromState();
    });
    node.addEventListener('input', () => {
      clearStaleHashOnEdit();
      const raw = node.value;
      const parsed = parserFn(raw);
      if (parsed.ok) {
        const nextDrafts = { ...drafts };
        delete nextDrafts[draftKey];
        const nextState = { ...state, [stateKey]: parsed.cents ?? parsed.value };
        commitMutation(nextState, nextDrafts);
      } else {
        drafts = { ...drafts, [draftKey]: raw };
        render();
      }
    });
  }

  wireNumberInput('fobUsdIn', 'fobUsd', 'fobUsdCents', raw => parseUsdCentsStrict(raw, 1, 100000000));
  wireNumberInput('freightUsdIn', 'freightUsd', 'freightUsdCents', raw => parseUsdCentsStrict(raw, 0, 50000000));
  wireNumberInput('insuranceUsdIn', 'insuranceUsd', 'insuranceUsdCents', raw => parseUsdCentsStrict(raw, 0, 50000000));
  wireNumberInput('kursPajakIdrIn', 'kursPajakIdr', 'kursPajakIdr', raw => parseIntStrict(raw, 1000, 100000));
  wireNumberInput('mfnBmRatePctIn', 'mfnBmRatePct', 'mfnBmRateBps', raw => parseRateBpsStrict(raw, 20000));

  function wireSelect(domId, stateKey, extraTransform = null) {
    const node = el(domId);
    if (!node) return;
    node.addEventListener('change', () => {
      let nextState = { ...state, [stateKey]: node.value };
      let nextDrafts = { ...drafts };
      if (extraTransform) {
        const tRes = extraTransform(nextState, nextDrafts);
        nextState = tRes.state;
        nextDrafts = tRes.drafts;
      }
      commitMutation(nextState, nextDrafts);
    });
  }

  wireSelect('categoryIn', 'category', (s, d) => {
    if (s.category !== 'general' && s.ppnRegime === 'luxury_12_ppnbm') {
      return { state: { ...s, ppnRegime: 'standard_11' }, drafts: d };
    }
    return { state: s, drafts: d };
  });
  wireSelect('declarationModeIn', 'declarationMode');
  wireSelect('insuranceModeIn', 'insuranceMode', (s, d) => {
    if (s.insuranceMode === 'deemed_0_5pct_cfr') {
      const nd = { ...d };
      delete nd.insuranceUsd;
      return { state: { ...s, insuranceUsdCents: 0 }, drafts: nd };
    }
    return { state: s, drafts: d };
  });
  wireSelect('pibPphCategoryIn', 'pibPphCategory');
  wireSelect('hasNpwpIn', 'hasNpwp');
  wireSelect('ppnRegimeIn', 'ppnRegime');

  const presetBtns = [
    ['presetCnGeneralBtn', SCENARIO_PRESETS.cnGeneral],
    ['presetCnFashionBtn', SCENARIO_PRESETS.cnFashion25],
    ['presetDeMinimisBtn', SCENARIO_PRESETS.deMinimis],
    ['presetPibFormalBtn', SCENARIO_PRESETS.pibFormal]
  ];
  for (const [btnId, preset] of presetBtns) {
    if (el(btnId)) {
      el(btnId).addEventListener('click', () => {
        editingDomId = null;
        commitMutation({ ...preset }, {});
      });
    }
  }

  if (el('resetBtn')) {
    el('resetBtn').addEventListener('click', () => {
      toastUndoSnapshot = { state: { ...state }, drafts: { ...drafts } };
      editingDomId = null;
      commitMutation({ ...DEFAULT_STATE }, {});
      showToast(t('toastReset'), { allowUndo: true });
    });
  }

  if (el('errorReset')) {
    el('errorReset').addEventListener('click', () => {
      if (el('errorBanner')) el('errorBanner').hidden = true;
      editingDomId = null;
      commitMutation({ ...DEFAULT_STATE }, {});
    });
  }

  if (el('undoBtn')) {
    el('undoBtn').addEventListener('click', () => {
      if (!toastUndoSnapshot) return;
      const snap = toastUndoSnapshot;
      toastUndoSnapshot = null;
      if (el('toast')) {
        el('toast').classList.remove('show');
        if (typeof el('toast').hidePopover === 'function') {
          try { if (el('toast').matches(':popover-open')) el('toast').hidePopover(); } catch {}
        }
      }
      editingDomId = null;
      commitMutation(snap.state, snap.drafts);
    });
  }

  if (el('undoStepBtn')) {
    el('undoStepBtn').addEventListener('click', () => {
      if (!historyStack || !historyStack.canUndo()) return;
      const prev = historyStack.undo();
      if (prev && prev.state) {
        editingDomId = null;
        clearStaleHashOnEdit();
        state = { ...prev.state };
        drafts = {};
        render();
        syncUndoButtons();
        saveStateIfOptIn();
      }
    });
  }

  if (el('redoStepBtn')) {
    el('redoStepBtn').addEventListener('click', () => {
      if (!historyStack || !historyStack.canRedo()) return;
      const next = historyStack.redo();
      if (next && next.state) {
        editingDomId = null;
        clearStaleHashOnEdit();
        state = { ...next.state };
        drafts = {};
        render();
        syncUndoButtons();
        saveStateIfOptIn();
      }
    });
  }

  // P2-04: Mobile tabs with full ARIA + roving tabindex + ArrowLeft / ArrowRight keyboard support
  const tabBtns = [...document.querySelectorAll('.tab-btn')];
  const grid = document.querySelector('.workbench-grid');
  function activateTab(tabName) {
    if (grid) grid.setAttribute('data-active-tab', tabName);
    for (const b of tabBtns) {
      const active = b.getAttribute('data-tab') === tabName;
      b.classList.toggle('is-active', active);
      b.setAttribute('aria-selected', active ? 'true' : 'false');
      b.setAttribute('tabindex', active ? '0' : '-1');
    }
  }
  tabBtns.forEach((b, idx) => {
    b.addEventListener('click', () => activateTab(b.getAttribute('data-tab')));
    b.addEventListener('keydown', e => {
      if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') {
        e.preventDefault();
        const nextIdx = (idx + (e.key === 'ArrowRight' ? 1 : -1) + tabBtns.length) % tabBtns.length;
        tabBtns[nextIdx].focus();
        activateTab(tabBtns[nextIdx].getAttribute('data-tab'));
      }
    });
  });

  function switchLanguage(nextLang) {
    if (nextLang !== 'id' && nextLang !== 'en') return;
    currentLang = nextLang;
    if (storageOptIn && optInGen && !pendingClear) {
      try { localStorage.setItem(LANG_KEY, currentLang); } catch {}
    }
    applyLocaleTexts();
    render();
  }

  if (el('langToggleBtn')) {
    el('langToggleBtn').addEventListener('click', () => switchLanguage(currentLang === 'id' ? 'en' : 'id'));
  }
  if (el('language')) {
    el('language').addEventListener('change', e => switchLanguage(e.target.value));
  }

  if (el('help') && el('helpDialog')) {
    el('help').addEventListener('click', () => {
      if (typeof el('helpDialog').showModal === 'function') el('helpDialog').showModal();
    });
  }
  if (el('closeHelpBtn') && el('helpDialog')) {
    el('closeHelpBtn').addEventListener('click', () => el('helpDialog').close());
  }

  if (el('saveLocalBtn')) {
    el('saveLocalBtn').addEventListener('click', () => {
      if (storageOptIn) disableOrClearStorage({ isClearButton: false });
      else enableStorageOptIn();
    });
  }
  if (el('clearLocalBtn')) {
    el('clearLocalBtn').addEventListener('click', () => disableOrClearStorage({ isClearButton: true }));
  }

  if (el('recoverStorageBtn')) {
    el('recoverStorageBtn').addEventListener('click', () => {
      if (storageBannerMode === 'conflict') {
        updateStorageBanner('none');
        return;
      }
      const liveGen = safeGetStorageItem(OPTIN_GEN_KEY);
      const liveV2 = safeGetStorageItem(STORAGE_V2_KEY);
      if (!liveGen.ok || !liveV2.ok) {
        showToast(t('toastStorageError'));
        return;
      }
      if (liveGen.value !== corruptSeenGen || liveV2.value !== corruptSeenRaw) {
        handleCrossTabRevoke();
        return;
      }
      if (!clearAllAppStorage()) {
        showToast(t('toastStorageError'));
        return;
      }
      storageOptIn = false;
      optInGen = null;
      knownOptInGen = null;
      lastKnownV2Known = true;
      lastKnownV2Raw = null;
      storageCorruptError = false;
      corruptSeenGen = null;
      corruptSeenRaw = null;
      updateStorageBanner('none');
      showToast(t('toastCleared'));
    });
  }

  if (el('shareIncludeScenarioBtn')) {
    el('shareIncludeScenarioBtn').addEventListener('click', () => {
      shareIncludeScenario = !shareIncludeScenario;
      el('shareIncludeScenarioBtn').setAttribute('aria-pressed', shareIncludeScenario ? 'true' : 'false');
    });
  }

  function buildShareUrl() {
    const base = (typeof location !== 'undefined' && location.protocol === 'file:')
      ? CANONICAL_URL
      : (typeof location !== 'undefined' ? location.href.split('#')[0] : CANONICAL_URL);
    if (!shareIncludeScenario || !lastValidResult || !lastValidResult.ok) return base;
    const h = encodeScenarioHash(state);
    return h ? `${base}${h}` : base;
  }

  async function performShare() {
    const url = buildShareUrl();
    if (typeof navigator !== 'undefined' && typeof navigator.share === 'function') {
      try {
        await navigator.share({ title: t('appTitle'), url });
        showToast(t('toastShared'));
        return;
      } catch (err) {
        if (err && err.name === 'AbortError') return;
      }
    }
    if (typeof navigator !== 'undefined' && navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
      try {
        await navigator.clipboard.writeText(url);
        showToast(t('toastShared'));
      } catch {}
    }
  }

  if (el('share')) el('share').addEventListener('click', performShare);
  if (el('shareBtn')) el('shareBtn').addEventListener('click', performShare);

  if (el('copySummaryBtn')) {
    el('copySummaryBtn').addEventListener('click', async () => {
      if (!lastValidResult || !lastValidResult.ok) return;
      const r = lastValidResult;
      const lines = [
        `${t('appTitle')} (${r.ruleSetId})`,
        `CIF: ${fmtUsdCents(r.cifUsdCents, currentLang)} (${fmtIdr(r.cifIdr, currentLang)})`,
        `Bea Masuk (${fmtBpsPct(r.bmRateBps, currentLang)}): ${fmtIdr(r.payableBmIdr, currentLang)} (raw ${fmtIdrSen(r.rawBmSen, currentLang)})`,
        `Nilai Impor: ${fmtIdrSen(r.nilaiImporSen, currentLang)}`,
        `PPN (${r.ppnEffectiveRatePct}%): ${fmtIdr(r.ppnIdr, currentLang)}`,
        `PPh 22 (${fmtBpsPct(r.pphRateBps, currentLang)}): ${fmtIdr(r.pphIdr, currentLang)}`,
        `${t('heroLabel')}: ${fmtIdr(r.totalTaxesIdr, currentLang)}`,
        `${t('kpiLandedLabel')}: ${fmtIdr(r.totalLandedCostIdr, currentLang)}`
      ];
      if (typeof navigator !== 'undefined' && navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
        try {
          await navigator.clipboard.writeText(lines.join('\n'));
          showToast(t('toastCopied'));
        } catch {}
      }
    });
  }

  if (el('exportCsvBtn')) {
    el('exportCsvBtn').addEventListener('click', () => {
      if (!lastValidResult || !lastValidResult.ok) return;
      const r = lastValidResult;
      const rows = [
        ['Field', 'Value'],
        ['Rule Set', r.ruleSetId],
        ['Evaluation Date', r.evaluationDate],
        ['Tier Code', String(r.tierCode)],
        ['CIF (IDR)', String(r.cifIdr)],
        ['Raw Bea Masuk (Sen)', String(r.rawBmSen)],
        ['Payable Bea Masuk (IDR)', String(r.payableBmIdr)],
        ['Nilai Impor (Sen)', String(r.nilaiImporSen)],
        ['PPN Rate (%)', String(r.ppnEffectiveRatePct)],
        ['DPP PPN (IDR)', String(r.dppPpnIdr)],
        ['PPN (IDR)', String(r.ppnIdr)],
        ['PPh Rate (bps)', String(r.pphRateBps)],
        ['DPP PPh (IDR)', String(r.dppPphIdr)],
        ['PPh 22 (IDR)', String(r.pphIdr)],
        ['Total Taxes (IDR)', String(r.totalTaxesIdr)],
        ['Total Landed Cost (IDR)', String(r.totalLandedCostIdr)]
      ];
      const csv = CK.serializeCsvWithBom(rows);
      if (typeof Blob !== 'undefined' && typeof URL !== 'undefined' && typeof URL.createObjectURL === 'function') {
        const blob = new Blob([csv], { type: 'text/csv;charset=utf-8' });
        const href = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = href;
        a.download = 'id-import-parcel-2026.csv';
        document.body.appendChild(a);
        a.click();
        a.remove();
        setTimeout(() => URL.revokeObjectURL(href), 1000);
      }
    });
  }

  if (el('printBtn')) {
    el('printBtn').addEventListener('click', () => {
      if (lastValidResult && lastValidResult.ok && typeof window !== 'undefined' && typeof window.print === 'function') {
        window.print();
      }
    });
  }

  if (typeof window !== 'undefined') {
    window.addEventListener('beforeprint', () => {
      const det = el('advancedDetails');
      if (det) {
        printDetailsState = det.open;
        det.open = true;
      }
    });
    window.addEventListener('afterprint', () => {
      const det = el('advancedDetails');
      if (det && printDetailsState !== null) {
        det.open = printDetailsState;
        printDetailsState = null;
      }
    });

    window.addEventListener('storage', e => {
      if (!e || ![OPTIN_KEY, OPTIN_GEN_KEY, STORAGE_V2_KEY].includes(e.key)) return;
      if (storageOptIn || optInGen) {
        handleCrossTabRevoke();
      }
    });

    // P2-01: Clearing an invalid hash back to empty "" calls render() and restores valid state + enabled print/export buttons!
    window.addEventListener('hashchange', () => {
      const hRes = parseScenarioHashStatus(location.hash);
      editingDomId = null;
      if (hRes.status === 'invalid') {
        drafts = {};
        activeHashError = 'invalid-hash';
        clearAllHistory(state);
        render();
        return;
      }
      activeHashError = null;
      if (hRes.status === 'ok' && hRes.state) {
        state = { ...hRes.state };
        drafts = {};
        clearAllHistory(state);
      }
      render();
    });

    function startRolloverTimer() {
      if (rolloverTimer) return;
      rolloverTimer = setInterval(() => {
        const nowDate = todayEvaluationDate();
        if (nowDate !== lastEvaluatedDate) render();
      }, 60000);
    }
    function stopRolloverTimer() {
      if (rolloverTimer) {
        clearInterval(rolloverTimer);
        rolloverTimer = null;
      }
    }
    window.addEventListener('pagehide', stopRolloverTimer);
    window.addEventListener('pageshow', () => {
      if (todayEvaluationDate() !== lastEvaluatedDate) render();
      startRolloverTimer();
    });
    startRolloverTimer();

    window.webAppCanReload = () => {
      if (pendingClear || activeHashError || Object.keys(drafts).length > 0) return false;
      if (!storageOptIn) {
        const dirty = Object.keys(DEFAULT_STATE).some(k => state[k] !== DEFAULT_STATE[k]);
        if (dirty) return false;
      }
      return true;
    };
  }

  function boot() {
    if (el('version') && typeof RELEASE !== 'undefined') el('version').textContent = RELEASE;

    const optRes = safeGetStorageItem(OPTIN_KEY);
    const genRes = safeGetStorageItem(OPTIN_GEN_KEY);
    const v2Res = safeGetStorageItem(STORAGE_V2_KEY);
    const langRes = safeGetStorageItem(LANG_KEY);

    // P1-04: Always record baseline snapshot at boot even when NOT opted in!
    if (genRes.ok && v2Res.ok) {
      knownOptInGen = genRes.value;
      lastKnownV2Known = true;
      lastKnownV2Raw = v2Res.value;
    }

    if (optRes.ok && optRes.value === '1') {
      if (v2Res.ok && v2Res.value !== null) {
        const validated = validateV2StorageStrict(v2Res.value);
        if (validated.ok) {
          state = { ...validated.state };
          storageOptIn = true;
          optInGen = genRes.ok && genRes.value ? genRes.value : newGenToken();
          knownOptInGen = optInGen;
          lastKnownV2Known = true;
          lastKnownV2Raw = v2Res.value;
          if (langRes.ok && (langRes.value === 'id' || langRes.value === 'en')) {
            currentLang = langRes.value;
          }
          if (el('saveLocalBtn')) el('saveLocalBtn').setAttribute('aria-pressed', 'true');
        } else {
          storageCorruptError = true;
          corruptSeenGen = genRes.ok ? genRes.value : null;
          corruptSeenRaw = v2Res.value;
          updateStorageBanner('corrupt');
        }
      } else {
        storageCorruptError = true;
        corruptSeenGen = genRes.ok ? genRes.value : null;
        corruptSeenRaw = v2Res.ok ? v2Res.value : null;
        updateStorageBanner('corrupt');
      }
    }

    const hRes = parseScenarioHashStatus(typeof location !== 'undefined' ? location.hash : '');
    if (hRes.status === 'invalid') {
      activeHashError = 'invalid-hash';
    } else if (hRes.status === 'ok' && hRes.state) {
      state = { ...hRes.state };
    }

    historyStack = CK.createHistoryStack({ limit: 50, initial: { state: { ...state }, drafts: {} } });
    applyLocaleTexts();
    render();
    syncUndoButtons();
  }

  boot();
}
})();

;(() => {
  const b = typeof document !== 'undefined' && document.getElementById('helpShareApp');
  if (!b || b.dataset.boundShareApp) return;
  b.dataset.boundShareApp = '1';
  b.addEventListener('click', async () => {
    const u = (location.protocol === 'http:' || location.protocol === 'https:') ? (location.origin + location.pathname) : location.href;
    const title = document.title || '';
    try {
      if (navigator.share) { await navigator.share({ title, url: u }); return; }
    } catch (e) { if (e && e.name === 'AbortError') return; }
    try { await navigator.clipboard.writeText(u); } catch { window.prompt('URL', u); }
  });
})();

/* taione-share-result-v1 */
;(function () {
  if (typeof document === 'undefined' || typeof window === 'undefined') return;
  function getFields() {
    var form = document.querySelector('main form') || document.querySelector('form') || document.querySelector('main') || document.body;
    if (!form) return [];
    var out = [];
    var nodes = form.querySelectorAll('input, select');
    for (var i = 0; i < nodes.length; i++) {
      var el = nodes[i];
      if (!el.id || el.id === 'langSelect' || el.id === 'manualCopyArea' || el.id === 'manualCopyInput') continue;
      if (el.type === 'hidden' || el.type === 'file' || el.type === 'button' || el.type === 'submit' || el.type === 'reset') continue;
      out.push(el);
    }
    return out;
  }
  function encodeState() {
    var fields = getFields();
    var obj = {};
    for (var i = 0; i < fields.length; i++) {
      var el = fields[i];
      if (el.type === 'checkbox') obj[el.id] = el.checked ? 1 : 0;
      else if (el.type === 'radio') { if (el.checked) obj[el.id] = 1; }
      else if (el.value !== '') obj[el.id] = el.value;
    }
    try { return encodeURIComponent(JSON.stringify(obj)); } catch (_) { return ''; }
  }
  function applyHashState() {
    var h = location.hash || '';
    if (h.indexOf('#s=') !== 0) return;
    var raw = h.slice(3);
    if (!raw || raw.length > 4096) return;
    var data;
    try { data = JSON.parse(decodeURIComponent(raw)); } catch (_) { return; }
    if (!data || typeof data !== 'object' || Array.isArray(data)) return;
    var fields = getFields();
    var changed = false;
    for (var i = 0; i < fields.length; i++) {
      var el = fields[i];
      if (!Object.prototype.hasOwnProperty.call(data, el.id)) continue;
      var val = data[el.id];
      if (el.type === 'checkbox') {
        el.checked = Boolean(val);
        el.dispatchEvent(new Event('change', { bubbles: true }));
        changed = true;
      } else if (el.type === 'radio') {
        if (val) { el.checked = true; el.dispatchEvent(new Event('change', { bubbles: true })); changed = true; }
      } else if (typeof val === 'string' || typeof val === 'number') {
        el.value = String(val);
        el.dispatchEvent(new Event(el.tagName === 'SELECT' ? 'change' : 'input', { bubbles: true }));
        changed = true;
      }
    }
    if (changed && typeof window.recalc === 'function') { try { window.recalc(); } catch (_) {} }
  }
  function buildSummary() {
    var lines = [document.title || 'TaiOne'];
    for (var i = 0; i < 4; i++) {
      var v = document.getElementById('kpi' + i + 'Val');
      if (!v) continue;
      var txt = (v.textContent || '').trim();
      if (!txt || txt === '—' || txt === '-') continue;
      var card = v.closest('.kpi, .kpi-card, .metric, div');
      var lblEl = card ? card.querySelector('.kpi-label, .label, dt, small, span') : null;
      var lbl = lblEl && lblEl !== v ? (lblEl.textContent || '').trim() : '';
      lines.push(lbl ? (lbl + ': ' + txt) : txt);
    }
    if (lines.length === 1) {
      var dts = document.querySelectorAll('main dt');
      for (var j = 0; j < Math.min(4, dts.length); j++) {
        var dd = dts[j].nextElementSibling;
        if (dd && dd.tagName === 'DD' && (dd.textContent || '').trim() && (dd.textContent || '').trim() !== '—') {
          lines.push((dts[j].textContent || '').trim() + ': ' + (dd.textContent || '').trim());
        }
      }
    }
    var isHttp = /^https?:$/.test(location.protocol);
    var url = '';
    if (isHttp) {
      var enc = encodeState();
      url = location.origin + location.pathname + (location.search || '') + (enc ? '#s=' + enc : '');
      lines.push(url);
    }
    return { title: document.title || 'TaiOne', text: lines.join('\n'), url: url };
  }
  function getMsg(key, fallback) {
    var lang = document.documentElement.lang || 'en';
    var M = (typeof messages === 'object' && messages) ? messages : (window.messages || null);
    if (M) {
      var d = M[lang] || M[lang.split('-')[0]] || M.en;
      if (d && d[key]) return d[key];
    }
    return fallback;
  }
  function initShareResult() {
    applyHashState();
    var btn = document.getElementById('shareResultBtn');
    if (!btn) return;
    var copyBtn = document.getElementById('copyBtn');
    if (copyBtn && typeof MutationObserver !== 'undefined') {
      btn.disabled = !!copyBtn.disabled;
      new MutationObserver(function () { btn.disabled = !!copyBtn.disabled; })
        .observe(copyBtn, { attributes: true, attributeFilter: ['disabled'] });
    }
    btn.addEventListener('click', function () {
      var payload = buildSummary();
      if (navigator.share) {
        var shareData = payload.url ? { title: payload.title, text: payload.text, url: payload.url } : { title: payload.title, text: payload.text };
        navigator.share(shareData).catch(function (err) {
          if (err && err.name === 'AbortError') return;
          fallbackCopy(payload.text, btn);
        });
        return;
      }
      fallbackCopy(payload.text, btn);
    });
  }
  function fallbackCopy(text, btn) {
    var orig = btn.textContent;
    var okMsg = getMsg('shareCopied', 'Copied');
    var showOk = function () {
      btn.textContent = okMsg;
      setTimeout(function () { btn.textContent = getMsg('shareResult', orig); }, 1800);
    };
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(showOk).catch(function () { showManual(text); });
    } else {
      showManual(text);
    }
  }
  function showManual(text) {
    var box = document.getElementById('manualCopyBox');
    var area = document.getElementById('manualCopyArea') || document.getElementById('manualCopyInput');
    if (box && area) {
      area.value = text;
      box.hidden = false;
      area.focus();
      area.select();
    }
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', function () { setTimeout(initShareResult, 0); });
  else setTimeout(initShareResult, 0);
})();
