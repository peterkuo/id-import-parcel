# LAW-SPEC — `id-import-parcel` (`Indonesia` `2026`)

> **Truth-First Constitution (R274 r3 #3431 生效)**：
> 1. **沒有經過查核的真實知識規格，不開發。**（寫任何 `descriptor.json`、`calc.js`、`app.js` 或 Oracle 之前，必須先完成本文件並通過 R0 獨立雙核。）
> 2. **沒有確認真實依據的變動，不修改既有計算規則。**（凡例行巡檢或外界回報異動，必先走「變更核實閘門」確認是否為已生效修法；只要確認本文件不合現況，即使舊自動化測試全綠，App 也必須連動修改。）
> 3. **Oracle 必須獨立推導自一次官方法源**，禁止從 `descriptor.json` 或程式執行結果反推標準答案。

---

## 1. Metadata & Effective Window

- **App Slug**: `id-import-parcel`
- **Primary Model / Region**: `M10` (L2) · `ID` (`timeZone`: `Asia/Jakarta`)
- **Active Law Window**: `2026-01-01` to `2026-12-31` (`reviewDue`: `2026-12-31`)
  - *Single-Year Statutory Reference (`2026`)*: Evaluates Indonesian cross-border consignment (*Barang Kiriman*) and formal import (*PIB / PIBK*) customs duties (*Bea Masuk*), Import VAT (*PPN Impor*), and Import Income Tax (*PPh Pasal 22 Impor*) for calendar year `2026` (the statutory rules below remain in force beyond `2026-12-31` until amended). Governed by **PMK No. 96 Tahun 2023** (eff. `2023-10-17`) as amended by **PMK No. 111 Tahun 2023** (eff. `2023-10-17`) and **PMK No. 4 Tahun 2025** (eff. `2025-03-05`), **PMK No. 131 Tahun 2024** (PPN 12% / DPP Nilai Lain 11/12, eff. `2025-01-01`), **PMK No. 51 Tahun 2025** (formal import PPh Pasal 22, eff. `2025-08-01`), **PMK No. 190/PMK.04/2022** (jo. **PMK No. 81 Tahun 2026**, eff. `2026-12-17`) & **PER-2/BC/2023 Lampiran II** (exact tax-base & rounding order), **PER-25/BC/2023** jo. **PER-7/BC/2025** (CN operational rules), **PMK No. 144/PMK.04/2022 Pasal 9** (deemed `0.5%` CFR insurance), **PMK No. 15/PMK.03/2023** (non-motor-vehicle PPnBM schedule), **PMK No. 5/PMK.010/2020** (eff. `2020-01-10`, PPN-exempt books), and **UU PPh Pasal 22 ayat (3)** jo. **PMK No. 81 Tahun 2024** (+100% non-NPWP surcharge where NIK/NPWP is absent).
- **R0 Status**: `R0-VERIFIED` · Checked At: `2026-12-30`
- **Rule pin**:
  - `id-barang-kiriman-2026` (`v2026.01.01`, in-force `2026-01-01`–`2026-12-31`, `PMK 96/2023` jo. `PMK 111/2023` jo. `PMK 4/2025`, `PMK 131/2024`, `PMK 51/2025`, `PMK 190/PMK.04/2022` jo. `PMK 81/2026`, `PER-2/BC/2023`, `PER-25/BC/2023` jo. `PER-7/BC/2025`, `PMK 144/PMK.04/2022`, `PMK 15/PMK.03/2023`, `PMK 5/PMK.010/2020`, `UU PPh Pasal 22(3)` jo. `PMK 81/2024`):
    - **Declaration Regime (`declarationMode`)**: Auto-routed by `FOB` (`≤ $3.00` De Minimis CN; `$3.00 < FOB ≤ $1,500.00` Consignment Note CN; `> $1,500.00` Formal Import PIB/PIBK), OR explicitly forced to Formal Import (`declarationMode = 'pib'`) when a business/individual voluntarily files PIB/PIBK (e.g., to claim FTA preferential duty rates or corporate tax credits even when `FOB ≤ $1,500`).
    - **Tier 1 — De Minimis CN (`FOB ≤ USD $3.00` per recipient per consignment, `PMK 96/2023 Pasal 29 ayat (2)` jo. `PMK 4/2025`)**: `Bea Masuk` **`dibebaskan`** (`0%`, exempt for all categories); **PPN STILL APPLIES** from `USD $0.01` (`11%` effective for non-luxury, `12%` for statutory `PMK 15/2023` PPnBM goods; `dibebaskan` `0%` only for `PMK 5/2020` qualifying books); `PPh Pasal 22` **`dikecualikan`** (`0%`).
    - **Tier 2 — Consignment Note / CN (`USD $3.00 < FOB ≤ USD $1,500.00`, `PMK 96/2023` jo. `PMK 4/2025 Pasal 29 ayat (2)–(4a)`, eff. `2025-03-05`)**:
      - **General Goods**: Flat **`7.5%` Bea Masuk** + **PPN** + `PPh Pasal 22` **`dikecualikan`** (`0%`) + `BMT` (anti-dumping, safeguard, retaliatory, countervailing) **`dikecualikan`**.
      - **Simplified 3-Tier Special Commodities (`PMK 4/2025 Pasal 29(4a)`, `BMT` `dikecualikan`)**:
        - **`0%` Bea Masuk + `PPh dikecualikan` (`0%`)**: Books & specified printed matter (`HS 4901–4904`); `PPN dibebaskan` (`0%`) ONLY if qualifying *buku pelajaran umum / kitab suci / buku pelajaran agama* (`PMK 5/2020`), otherwise standard PPN.
        - **`15%` Bea Masuk + `5%` PPh**: Cosmetics (`HS 3303–3307`), Iron & Steel (`HS 73`), Watches (`HS 9101–9102`).
        - **`25%` Bea Masuk + `5%` PPh**: Bags/Luggage (`HS 4202`), Textiles/Apparel (`HS 61–63`), Footwear/Shoes (`HS 64`), Non-motorized Bicycles (`HS 8712`) & specified non-CKD electric bikes/scooters (`HS 8711.60.92–95, 99`).
      - *Transparent Estimator Assumptions (documented in UI & Law Spec)*: (a) `PMK 4/2025 Pasal 29(4a)` sets `5%` PPh without distinguishing NPWP/non-NPWP in its text, though it does not expressly exclude `UU PPh Pasal 22(3)`; the calculator models flat `5%` for CN (and notes that validated NIK counts as NPWP); (b) `PER-25/BC/2023 Pasal 25(2)` mandates ceiling to IDR 1,000 for CN `Bea Masuk` and refers PDRI to tax law (`ayat (3)`); the calculator applies `PER-2/BC/2023` rounding parity to CN estimates and transparently discloses this assumption.
    - **Tier 3 — Formal Import PIB / PIBK (`FOB > USD $1,500.00`, or voluntary `declarationMode = 'pib'`)**:
      - **Bea Masuk**: User-entered applicable tariff (`MFN` or `FTA` preferential rate per HS Code; `0%` for books).
      - **PPh Pasal 22 Impor (`PMK No. 51 Tahun 2025 Pasal 3 ayat (1) huruf a`, eff. `2025-08-01`)**:
        - `schedule_a_10`: **`10%`** (Schedule A specified goods, with or without API).
        - `specified_7_5`: **`7.5%`** (other specified goods, with or without API).
        - `non_api_7_5`: **`7.5%`** (general goods without API — typical individual PIBK).
        - `api_general_2_5`: **`2.5%`** (general goods with API).
        - `api_agri_0_5`: **`0.5%`** (soybeans, wheat, wheat flour with API).
        - `gold_bar_0_25`: **`0.25%`** (gold bars, with or without API).
        - `exempt_0`: **`0%`** (statutorily exempt / `SKB` / exempt books).
        - **Non-NPWP Surcharge (`UU PPh Pasal 22 ayat (3)` jo. `PMK 81/2024`)**: **`× 2`** (+100%) when importer has neither NPWP nor validated NIK (`hasNpwp === false`).
    - **2026 Import PPN (`UU HPP` + `PMK 131/2024`, eff. `2025-01-01`; `PP No. 49 Tahun 2022` PPN exemptions)**:
      - Explicit `ppnRegime` control (decoupled from PPh category):
        - `standard_11`: `12% × DPP Nilai Lain (11/12 × Nilai Impor)` = **effective `11%`** (default for standard non-luxury imports, including wheat/flour not exempt under `PP 49/2022`).
        - `luxury_12_ppnbm`: Full **`12%`** on `Nilai Impor` (strictly for statutory `PMK 15/2023` PPnBM luxury goods — e.g., private yachts, airships/balloons, private firearms — allowed ONLY for `category === 'general'`; rejected for non-PPnBM categories such as watches, bags, footwear, textiles, cosmetics, bicycles, iron/steel, and books).
        - `exempt_pp49_2022`: **`0%` PPN (`dibebaskan`)** under **PP No. 49 Tahun 2022** / **PMK No. 5/PMK.010/2020** (e.g., certified `≥99.99%` investment gold bars, qualifying strategic staple soybeans, and qualifying general textbooks/holy books/religious textbooks).
    - **Formal Import Exemption for Qualifying Books (`books_exempt`)**: When `category === 'books_exempt'` in formal import (`FOB > $1,500` or voluntary `declarationMode = 'pib'`), statutory exemption applies across all three levies (`BM = 0%`, `PPN = 0%`, `PPh = 0%` per `PMK 4/2025`, `PMK 5/PMK.010/2020`, and `PMK 51/2025 Pasal 4`).
    - **Customs Insurance Valuation (`PMK 144/PMK.04/2022 Pasal 9`)**: Supports `insuranceMode = 'actual_documented'` (actual/included insurance in USD, including `$0` when seller-borne or documented) and `insuranceMode = 'deemed_0_5pct_cfr'` (`0.5% × (FOB + Freight)` statutory deemed customs insurance when uninsured/undocumented — included in CIF tax base, excluded from cash landed cost).
    - **Exact Statutory Tax-Base & Rounding Order (`PER-2/BC/2023 Lampiran II` + `PMK 190/PMK.04/2022` jo. `PMK 81/2026`)**:
      1. `rawBm` (exact unrounded `CIF × bmRate`) is kept separate from `payableBmIdr = ceilTo1000(rawBm)`.
      2. **`Nilai Impor` = `CIF + rawBm`** (using **UNROUNDED** `rawBm`, NOT `payableBmIdr`!).
      3. `PPN` = `floorTo1(Nilai Impor × ppnEffectiveRate)`.
      4. `DPP PPh` = `floorTo1000(Nilai Impor)`, then `PPh` = `floorTo1(DPP PPh × pphRate)`.
  - **Scope Exclusions**: *PPnBM* (Luxury Goods Sales Tax) rates, *Cukai* (excise on tobacco/alcohol/e-cigarettes), *BMT* (BMTP/BMAD/retaliatory/countervailing duties on formal PIB `> $1,500`, which would otherwise enter `Nilai Impor`), *Lartas* / BPOM / SNI / IMEI registration, letters/postcards/documents exemptions, Hajj pilgrim consignments (`≤ $1,500`, max 2×/season under `PMK 4/2025`), international competition prizes/trophies (`PMK 4/2025`), courier handling/warehouse/brokerage fees, and live weekly *Kurs Pajak Kemenkeu* FX feeds.
  - **Input Validation**: Refuse calculation and retract outputs on negative/non-numeric amounts, `fobUsd <= 0`, `kursPajakIdr <= 0`, out-of-range rates (`mfnBmRatePct < 0 || mfnBmRatePct > 200`), `insuranceUsd > 0` when `insuranceMode === 'deemed_0_5pct_cfr'`, or invalid calendar dates (`YYYY-MM-DD`).
- **Review**: Independently audited against Indonesian primary legislation (`peraturan.bpk.go.id`, `jdih.kemenkeu.go.id`, `beacukai.go.id`, `pajak.go.id`) + Codex R0 dual-audit (`01a2c7fa-ff25-7423-a125-85b648345422`). All P0/P1/P2 findings resolved.

---

## 2. Official Primary Sources（一次官方法源）

| # | Authority / Statute / Gazette | Effective Window | Status | Official URL |
|---|---|---|---|---|
| S1 | Kementerian Keuangan RI (`peraturan.bpk.go.id`) — **PMK No. 96 Tahun 2023** (*Ketentuan Kepabeanan, Cukai, dan Pajak atas Impor dan Ekspor Barang Kiriman*; Pasal 28–29) | `2023-10-17` – `2026-12-31` | `in-force` (as amended) | https://peraturan.bpk.go.id/Details/269778/pmk-no-96-tahun-2023 |
| S2 | Kementerian Keuangan RI (`peraturan.bpk.go.id`) — **PMK No. 111 Tahun 2023** (*Perubahan atas PMK No. 96 Tahun 2023*; eff. `2023-10-17`, aligning PMK 96/2023 effective date) | `2023-10-17` – `2026-12-31` | `in-force` (as amended) | https://peraturan.bpk.go.id/Details/271163/pmk-no-111-tahun-2023 |
| S3 | Kementerian Keuangan RI (`peraturan.bpk.go.id`) — **PMK No. 4 Tahun 2025** (*Perubahan Kedua atas PMK No. 96 Tahun 2023*; eff. `2025-03-05`: Pasal 29(2)–(4a) simplified `0%`/`15%`/`25%` BM + `5%` PPh CN tiers, BMT `dikecualikan`, HS `8711.60.92–95, 99` non-CKD e-bikes) | `2025-03-05` – `2026-12-31` | `in-force` | https://peraturan.bpk.go.id/Details/313252/pmk-no-4-tahun-2025 |
| S4 | Kementerian Keuangan RI (`peraturan.bpk.go.id`) — **PMK No. 131 Tahun 2024** (*Perlakuan PPN atas Impor BKP...*; eff. `2025-01-01`: `12% × 11/12 = 11%` effective non-luxury; full `12%` statutory PPnBM luxury) | `2025-01-01` – `2026-12-31` | `in-force` | https://peraturan.bpk.go.id/Details/311485/pmk-no-131-tahun-2024 |
| S5 | Kementerian Keuangan RI (`jdih.kemenkeu.go.id`) — **PMK No. 51 Tahun 2025** (*Pemungutan PPh Pasal 22*; eff. `2025-08-01`: Pasal 3(1)(a) formal import rates `10%`, `7.5%`, `2.5%`, `0.5%`, `0.25%`) & **UU PPh Pasal 22 ayat (3)** (https://www.pajak.go.id/sites/default/files/2019-07/UU%2036%202008.pdf#page=29) | `2025-08-01` – `2026-12-31` | `in-force` | https://jdih.kemenkeu.go.id/api/download/2b4a88f1-0b7e-430c-aba7-b44dd401765d/2025pmkeuangan051.pdf |
| S6 | Kementerian Keuangan RI (`peraturan.bpk.go.id` / `jdih.kemenkeu.go.id`) — **PMK No. 190/PMK.04/2022** (jo. **PMK No. 81 Tahun 2026**, eff. `2026-12-17`, https://jdih.kemenkeu.go.id/dok/pmk-81-tahun-2026) & **PER-2/BC/2023 Lampiran II** (pp. 48–49: unrounded `rawBM` in `Nilai Impor`, `ceil1000(BM)`, `floor1(PPN)`, `floor1000(DPP PPh)`, https://jdih.kemenkeu.go.id/api/download/8d677116-7f1d-453e-98f5-e1a43c774dd3/PER-2_BC_2023.pdf#page=48) | `2023-01-14` – `2026-12-31` | `in-force` | https://peraturan.bpk.go.id/Details/234015/pmk-no-190pmk042022 |
| S7 | Direktorat Jenderal Bea dan Cukai (`jdih.kemenkeu.go.id`) — **PER-25/BC/2023** (Pasal 25(2)–(3) CN rounding) jo. **PER-7/BC/2025** (https://jdih.kemenkeu.go.id/api/download/3a9c76ab-fa9a-40a7-91fc-4d22fb6273f0/PER-7_BC_2025.pdf) & **PMK No. 144/PMK.04/2022 Pasal 9** (deemed `0.5%` CFR insurance, https://www.jdih.kemenkeu.go.id/api/download/dc898419-85c0-4fe3-a2e8-c3770c034e16/144~PMK.04~2022.pdf#page=8) | `2023-10-17` – `2026-12-31` | `in-force` | https://www.jdih.kemenkeu.go.id/api/download/ff9b3d8b-17ea-4c89-a6a3-11bd1337a4d8/PER-25_BC_2023.pdf |
| S8 | Kementerian Keuangan RI (`peraturan.bpk.go.id` / `pajak.go.id`) — **PP No. 49 Tahun 2022** (PPN exemptions for certified `≥99.99%` gold bars, qualifying strategic staple soybeans, qualifying books: https://www.pajak.go.id/index.php/en/node/98964 & https://pajak.go.id/id/siaran-pers/pemerintah-pertahankan-kemudahan-ppn-sepenuhnya), **PMK No. 5/PMK.010/2020** (eff. `2020-01-10`), **PMK No. 81 Tahun 2024** (Coretax, https://peraturan.bpk.go.id/Details/306614/pmk-no-81-tahun-2024), & **PMK No. 15/PMK.03/2023** (non-motor-vehicle PPnBM schedule, https://www.pajak.go.id/sites/default/files/Lampiran%20PMK15PMK032023.pdf) | `2020-01-10` – `2026-12-31` | `in-force` | https://peraturan.bpk.go.id/Details/136716/pmk-no-5pmk0102020 |
| S9 | Direktorat Jenderal Bea dan Cukai (`beacukai.go.id`) — Official *Barang Kiriman* FAQ (`faq-impor-barang-kiriman`) & PIB FAQ (https://beacukai.go.id/faq-impor-untuk-dipakai) | `2026-01-01` – `2026-12-31` | `in-force` | https://beacukai.go.id/faq-impor-barang-kiriman |

---

## 3. Statutory Parameters, Tables & Calculation Semantics

### 3.1 Parameters & Thresholds (`2026`)

| Tier / Category | Condition | Bea Masuk (`BM`) | Import PPN (`2026`) | PPh Pasal 22 Impor | Statutory Basis |
|---|---|---|---|---|---|
| **Tier 1: De Minimis CN** | `auto` & `FOB ≤ $3.00` | **`0%`** (`dibebaskan`) | **`11%` eff.** (`12%` PPnBM; `0%` `PMK 5/2020` books) | **`0%`** (`dikecualikan`) | S1, S3, S4, S8 |
| **Tier 2: General Goods CN** | `auto` & `$3.00 < FOB ≤ $1,500.00` | **`7.5%`** flat | **`11%` eff.** (`12%` PPnBM) | **`0%`** (`dikecualikan`) | S1, S3, S4 |
| **Tier 2: Books CN (`HS 4901–4904`)** | `auto` & `$3.00 < FOB ≤ $1,500.00` | **`0%`** | **`0%`** (`dibebaskan` if `PMK 5/2020`; else `11%` eff.) | **`0%`** (`dikecualikan`) | S3, S4, S8 |
| **Tier 2: Cosmetics (`3303–3307`), Iron/Steel (`73`), Watches (`9101–9102`)** | `auto` & `$3.00 < FOB ≤ $1,500.00` | **`15%`** flat | **`11%` eff.** (`12%` PPnBM) | **`5%`** *(CN flat estimator)* | S3, S4 |
| **Tier 2: Bags (`4202`), Textiles (`61–63`), Footwear (`64`), Bicycles (`8712`) & Non-CKD E-Bikes (`8711.60.92–95, 99`)** | `auto` & `$3.00 < FOB ≤ $1,500.00` | **`25%`** flat | **`11%` eff.** (`12%` PPnBM) | **`5%`** *(CN flat estimator)* | S3, S4 |
| **Tier 3: Formal Import PIB / PIBK** | `FOB > $1,500.00` OR `declarationMode = 'pib'` | **MFN / FTA rate** (`0%` books) | **`11%` eff.** (`12%` PPnBM; `0%` `PMK 5/2020` books) | **`PMK 51/2025`**: `10%`, `7.5%`, `2.5%`, `0.5%`, `0.25%`, or `0%` (`× 2` if no NPWP/NIK) | S1, S4, S5, S6, S8 |

### 3.2 Formula, Calculation Order & Exact BigInt Rational Arithmetic

All USD inputs are exact `BigInt` integer cents (`$1.00 = 100n`), `kursPajakIdr` is exact `BigInt` integer IDR/USD (`> 0n`), and tax rates are exact `BigInt` basis points (`1% = 100n`, `0.25% = 25n`, `0.5% = 50n`, `2.5% = 250n`, `7.5% = 750n`; zero IEEE-754 floats).

1. **Customs Value (`Nilai Pabean` / CIF) & Deemed Insurance (`PMK 144/2022 Pasal 9`)**:
   - `cfrUsdCents = fobUsdCents + freightUsdCents`.
   - Common exact rational denominator `CIF_DEN = 20000n` (`100n` USD cents × `200n` for exact `0.5%` CFR):
     - If `insuranceMode === 'deemed_0_5pct_cfr'` (requires `insuranceUsdCents === 0n`):
       - `cifNum = cfrUsdCents * 201n * kursPajakIdr` (`CIF = CFR × 1.005`), `deemedInsuranceIdr = (cfrUsdCents * kursPajakIdr) / 20000n`.
       - `cashOutlayBaseIdr = (cfrUsdCents * kursPajakIdr) / 100n` (deemed insurance excluded from cash landed cost).
     - Else (`insuranceMode === 'actual_documented'`):
       - `cifNum = (cfrUsdCents + insuranceUsdCents) * 200n * kursPajakIdr`, `deemedInsuranceIdr = 0n`.
       - `cashOutlayBaseIdr = cifNum / CIF_DEN`.
   - `cifIdr = cifNum / CIF_DEN` (integer IDR display; exact rational `cifNum / CIF_DEN` carried forward without premature truncation).
2. **Import Duty (`Bea Masuk`) — Separate Unrounded `rawBm` vs Payable `payableBmIdr` (`PER-2/BC/2023 Lampiran II`)**:
   - `RAW_DEN = CIF_DEN * 10000n` (`200,000,000n`).
   - `rawBmNum = cifNum * bmRateBps` (exact unrounded `rawBm = rawBmNum / RAW_DEN` IDR; `rawBmSen = (rawBmNum * 100n) / RAW_DEN`).
   - **Payable Bea Masuk** (ceiling to nearest `Rp 1,000`):
     - If `bmRateBps === 0n` or `cifNum === 0n`: `payableBmIdr = 0n`.
     - Else: `STEP = RAW_DEN * 1000n` → `payableBmIdr = ((rawBmNum + STEP - 1n) / STEP) * 1000n`.
3. **Import Value (`Nilai Impor`) — Uses UNROUNDED `rawBm` (`PER-2/BC/2023 Lampiran II`)**:
   - `nilaiImporNum = cifNum * (10000n + bmRateBps)` over `RAW_DEN` (`= CIF + rawBm` with zero intermediate rounding loss!).
   - `nilaiImporIdr = nilaiImporNum / RAW_DEN` (integer IDR floor); `nilaiImporSen = (nilaiImporNum * 100n) / RAW_DEN`.
4. **Import VAT (`PPN Impor`) — `PMK 131/2024` + `PP 49/2022` + Floor to `Rp 1` (`PER-2/BC/2023`)**:
   - If `category === 'books_exempt'` OR `ppnRegime === 'exempt_pp49_2022'`: `dppPpnIdr = 0n`, `ppnIdr = 0n`, `ppnEffectiveRatePct = 0`.
   - Else if `ppnRegime === 'luxury_12_ppnbm'` (validated: ONLY allowed when `category === 'general'`): `dppPpnIdr = nilaiImporIdr`, `ppnIdr = (nilaiImporNum * 12n) / (RAW_DEN * 100n)`, `ppnEffectiveRatePct = 12`.
   - Else (`standard_11`): `dppPpnIdr = (nilaiImporNum * 11n) / (RAW_DEN * 12n)`, `ppnIdr = (nilaiImporNum * 11n) / (RAW_DEN * 100n)`, `ppnEffectiveRatePct = 11`.
5. **Import Income Tax (`PPh Pasal 22 Impor`) — DPP Floor to `Rp 1,000` + Floor to `Rp 1` (`PER-2/BC/2023`)**:
   - If `pphRateBps === 0n`: `dppPphIdr = 0n`, `pphIdr = 0n`.
   - Else: `dppPphIdr = (nilaiImporIdr / 1000n) * 1000n`, `pphIdr = (dppPphIdr * pphRateBps) / 10000n`.
6. **Totals**:
   - `totalTaxesIdr = payableBmIdr + ppnIdr + pphIdr`.
   - `totalLandedCostIdr = cashOutlayBaseIdr + totalTaxesIdr`.

### 3.3 Eligibility, Exceptions & Exclusions

- **FOB vs CIF & Voluntary Formal Declaration**: `$3.00` and `$1,500.00` thresholds use FOB; `declarationMode = 'pib'` allows voluntary formal PIB/PIBK calculation even when `FOB ≤ $1,500` (e.g., FTA preferential rate or corporate API).
- **NIK = NPWP**: Under DJP/Coretax (`PMK 81/2024`), a validated 16-digit Indonesian NIK functions as an active NPWP (`hasNpwp = true`).
- **Exclusions**: *PPnBM*, *Cukai*, *BMT* (BMTP/BMAD on formal PIB), *Lartas*/BPOM/SNI/IMEI, letters/postcards/documents, Hajj & international prize reliefs (`PMK 4/2025`), courier handling fees, and live FX feeds.

---

## 4. Independent Ground-Truth Spot Checks（11 筆獨立手算測試案例，含官方 PER-2/BC/2023 算例）

> Derived directly from Section 2–3 primary statutory text BEFORE coding (Case 11 reproduces official `PER-2/BC/2023 Lampiran II` Barang A; Cases 1–10 are independent hand-derived test cases):

1. **Case 1 (Tier 1 De Minimis: `FOB = $2.50 ≤ $3.00`, Freight `$1.50`, Actual Insurance `$0.00`, General Goods, Kurs `Rp 16,000`)**: `BM = 0%` (`dibebaskan`), `PPN = 11% eff.`, `PPh = 0%` (`dikecualikan`). `CIF = Rp 64,000`; `rawBM = Rp 0`, `payableBM = Rp 0`; `Nilai Impor = Rp 64,000`; `PPN = Rp 7,040`; `PPh = Rp 0` → `Total Pungutan = Rp 7,040`, `Total Landed Cost = Rp 71,040`.
2. **Case 2 (Tier 1 Exact `$3.00` Boundary — Cosmetics: `FOB = $3.00`, Freight `$0.00`, Actual Insurance `$0.00`, Kurs `Rp 16,000`)**: `FOB ≤ $3.00` → `BM = 0%`, `PPN = 11% eff.`, `PPh = 0%`. `CIF = Rp 48,000`; `PPN = Rp 5,280` → `Total Pungutan = Rp 5,280`, `Total Landed Cost = Rp 53,280`.
3. **Case 3 (Tier 2 General Goods CN — Unrounded `rawBM` in `Nilai Impor` + `ceil1000(BM)`: `FOB = $3.01`, Freight `$1.00`, Actual Insurance `$0.00`, Kurs `Rp 16,000`)**: `BM = 7.5%`, `PPN = 11% eff.`, `PPh = 0%`. `CIF = Rp 64,160`; `rawBM = Rp 4,812.00`, `payableBM = Rp 5,000`; `Nilai Impor = 64,160 + 4,812 = Rp 68,972`; `PPN = floor(68,972 × 11 / 100 = 7,586.92) = Rp 7,586` → `Total Pungutan = Rp 12,586`, `Total Landed Cost = Rp 76,746`.
4. **Case 4 (Tier 2 General Goods CN Typical Parcel: `FOB = $100.00`, Freight `$20.00`, Actual Insurance `$5.00`, Kurs `Rp 16,000`)**: `CIF = Rp 2,000,000`; `rawBM = Rp 150,000`, `payableBM = Rp 150,000`; `Nilai Impor = Rp 2,150,000`; `PPN = Rp 236,500`; `PPh = Rp 0` → `Total Pungutan = Rp 386,500`, `Total Landed Cost = Rp 2,386,500`.
5. **Case 5 (Tier 2 `PMK 4/2025` Simplified 15% CN — Cosmetics, Unrounded `rawBM`, Non-Round Kurs `Rp 16,250`: `FOB = $80.00`, Freight `$15.00`, Actual Insurance `$0.00`)**: `BM = 15%`, `PPN = 11% eff.`, `PPh = 5%`. `CIF = Rp 1,543,750`; `rawBM = Rp 231,562.50`, `payableBM = Rp 232,000`; `Nilai Impor = 1,543,750 + 231,562.50 = Rp 1,775,312.50`; `PPN = floor(1,775,312.50 × 11 / 100 = 195,284.375) = Rp 195,284`; `DPP PPh = Rp 1,775,000` → `PPh = Rp 88,750` → `Total Pungutan = Rp 516,034`, `Total Landed Cost = Rp 2,059,784`.
6. **Case 6 (Tier 2 `PMK 4/2025` Simplified 25% CN — Footwear/Bags/Textiles/Bicycles: `FOB = $200.00`, Freight `$30.00`, Actual Insurance `$2.00`, Kurs `Rp 16,000`)**: `CIF = Rp 3,712,000`; `rawBM = Rp 928,000`, `payableBM = Rp 928,000`; `Nilai Impor = Rp 4,640,000`; `PPN = Rp 510,400`; `DPP PPh = Rp 4,640,000` → `PPh = Rp 232,000` → `Total Pungutan = Rp 1,670,400`, `Total Landed Cost = Rp 5,382,400`.
7. **Case 7 (Tier 2 Books CN — `PMK 5/2020` Qualifying PPN-Exempt Book: `FOB = $60.00`, Freight `$10.00`, Actual Insurance `$0.00`, Kurs `Rp 16,000`)**: `BM = 0%`, `PPN = 0%` (`dibebaskan`), `PPh = 0%` (`dikecualikan`). `CIF = Rp 1,120,000` → `Total Pungutan = Rp 0`, `Total Landed Cost = Rp 1,120,000`.
8. **Case 8 (Tier 2 Upper CN Boundary `$1,500.00` — Luxury Watch `HS 9101` NOT on `PMK 15/2023` PPnBM List → Standard `11%` Effective PPN: `FOB = $1,500.00`, Freight `$100.00`, Actual Insurance `$10.00`, Kurs `Rp 16,000`)**: `CIF = Rp 25,760,000`; `payableBM = Rp 3,864,000`; `Nilai Impor = Rp 29,624,000`; `PPN (11% eff.) = Rp 3,258,640`; `PPh (5%) = Rp 1,481,200` → `Total Pungutan = Rp 8,603,840`, `Total Landed Cost = Rp 34,363,840`.
9. **Case 9 (Tier 3 Formal Import PIB/PIBK `FOB > $1,500.00` — `PMK 51/2025` Non-API `7.5%` Without NPWP `× 2 = 15%`: `FOB = $2,000.00`, Freight `$150.00`, Actual Insurance `$25.00`, MFN `BM = 10%`, Kurs `Rp 16,000`)**: `CIF = Rp 34,800,000`; `payableBM = Rp 3,480,000`; `Nilai Impor = Rp 38,280,000`; `PPN (11% eff.) = Rp 4,210,800`; `PPh (15%) = Rp 5,742,000` → `Total Pungutan = Rp 13,432,800`, `Total Landed Cost = Rp 48,232,800`.
10. **Case 10 (Tier 3 Formal Import PIB — Statutory `PMK 15/2023` PPnBM Luxury Item `12%` PPN + `PMK 144/2022 Pasal 9` Deemed `0.5%` CFR Insurance + `PMK 51/2025` Schedule A `10%` PPh: `FOB = $2,500.00`, Freight `$200.00`, `insuranceMode = 'deemed_0_5pct_cfr'`, MFN `BM = 10%`, `hasNpwp = true`, Kurs `Rp 16,000`)**: `CFR = $2,700.00` (`Rp 43,200,000` cash base), deemed insurance = `$13.50` (`Rp 216,000`), `CIF = Rp 43,416,000`; `rawBM = Rp 4,341,600`, `payableBM = Rp 4,342,000`; `Nilai Impor = 43,416,000 + 4,341,600 = Rp 47,757,600`; `PPN (12% full) = Rp 5,730,912`; `DPP PPh = Rp 47,757,000` → `PPh (10%) = Rp 4,775,700` → `Total Pungutan = Rp 14,848,612` *(excl. PPnBM)*, `Total Cash Landed Cost = 43,200,000 + 14,848,612 = Rp 58,048,612`.
11. **Case 11 (Official `PER-2/BC/2023 Lampiran II` Barang A — Formal PIB Unrounded BM Verification: `declarationMode = 'pib'`, `FOB = $224.00`, Freight `$0.00`, Actual Insurance `$0.00`, Kurs `Rp 15,464`, MFN `BM = 5%`, `PMK 51/2025` API General `2.5%` PPh, `hasNpwp = true`, Non-Luxury `11%` PPN)**: `CIF = Rp 3,463,936`; `rawBM = Rp 173,196.80`, `payableBM = Rp 174,000`; `Nilai Impor = Rp 3,637,132.80`; `PPN = floor(3,637,132.80 × 11 / 100) = Rp 400,084`; `DPP PPh = Rp 3,637,000` → `PPh = floor(3,637,000 × 2.5 / 100) = Rp 90,925` → `Total Pungutan = Rp 665,009`, `Total Landed Cost = Rp 4,128,945`.
12. **Case 12 (Tier 3 Formal Import PIB — Certified `≥99.99%` Gold Bars `PP 49/2022` PPN Exemption + `PMK 51/2025` `0.25%` PPh: `FOB = $2,000.00`, Freight `$0.00`, Actual Insurance `$0.00`, MFN `BM = 0%`, `ppnRegime = 'exempt_pp49_2022'`, `pibPphCategory = 'gold_bar_0_25'`, `hasNpwp = true`, Kurs `Rp 16,000`)**: `CIF = Rp 32,000,000`; `payableBM = Rp 0`; `PPN = Rp 0` (`dibebaskan` under `PP 49/2022`); `DPP PPh = Rp 32,000,000` → `PPh (0.25%) = Rp 80,000` → `Total Pungutan = Rp 80,000`, `Total Landed Cost = Rp 32,080,000`.

---

## 5. Uncertainties & Open Questions

- None.

---

## 6. Change Verification Gate Log（既有 App 變更核實紀錄）

| Date | Reported Change | Classification | Primary Evidence | Action Taken |
|---|---|---|---|---|
| `2026-12-30` | Codex R1 statutory fix (`PP 49/2022` PPN exemption + formal `books_exempt` 0% + impossible PPnBM category guard): added explicit `ppnRegime` (`standard_11` / `luxury_12_ppnbm` / `exempt_pp49_2022`) with official DJP `PP 49/2022` URLs, corrected Case 26 gold bars to `0% PPN` (`Total Rp 80,000`), enforced `0%` BM/PPN/PPh for `books_exempt` in formal PIB, and restricted `luxury_12_ppnbm` to `general` category only | `verified-enacted-in-force` | S3, S4, S5, S8 | Updated `docs/LAW-SPEC.md`, `descriptor.json`, `calc-descriptor.js`, `calc.js`, and `tools/oracles/index.json`; retained `R0-VERIFIED` |
