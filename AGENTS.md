# AGENTS — `id-import-parcel`

- Single source of truth: `tools/calculator-kit/descriptor.json` == `calc-descriptor.js`, mirrored through `calc.js` (pure `BigInt` integer/rational math; zero floats).
- Law specification: `docs/LAW-SPEC.md` (`R0-VERIFIED`). Never modify statutory rates or rounding rules without running the Change Verification Gate first.
- Rebuild `offline.html` via `node tools/offline.mjs` whenever `index.html`, `style.css`, or any `.js` asset changes.
