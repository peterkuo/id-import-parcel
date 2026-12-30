'use strict';
// Auto-generated calculator-kit descriptor payload for classic script & CommonJS adapters.
(function (root) {
  const descriptor = Object.freeze({
  "schemaVersion": "1.0.0",
  "id": "id-import-parcel",
  "revision": "1.1.0",
  "mode": "production",
  "templates": [
    "A",
    "B",
    "D",
    "F"
  ],
  "crossPeriodPolicy": "eventDate",
  "LAW_META": {
    "region": "ID",
    "jurisdiction": "Indonesia",
    "taxYear": 2026,
    "effectiveFrom": "2026-01-01",
    "effectiveTo": "2026-12-31",
    "reviewDue": "2026-12-31",
    "authority": "Kementerian Keuangan RI / DJBC / DJP — PMK No. 96/2023 jo. PMK No. 111/2023 jo. PMK No. 4/2025 (Barang Kiriman), PMK No. 131/2024 & PP No. 49/2022 (PPN 12% × 11/12 & exemptions), PMK No. 51/2025 (PPh Pasal 22 Impor), PER-2/BC/2023 Lampiran II & PMK No. 190/2022 jo. PMK No. 81/2026",
    "officialUrl": "https://beacukai.go.id/faq-impor-barang-kiriman",
    "checkedAt": "2026-12-30",
    "timeZone": "Asia/Jakarta",
    "sources": [
      "peraturan.bpk.go.id — PMK No. 96 Tahun 2023 (eff. 2023-10-17) jo. PMK No. 111 Tahun 2023 (eff. 2023-10-17) jo. PMK No. 4 Tahun 2025 (eff. 2025-03-05): USD 3 de minimis (BM dibebaskan, PPN tetap dipungut, PPh dikecualikan), USD 3–1,500 CN 7.5% general & simplified 0%/15%/25% BM + 5% PPh tiers, BMT dikecualikan.",
      "peraturan.bpk.go.id & pajak.go.id — PMK No. 131 Tahun 2024 (eff. 2025-01-01): 12% PPN × DPP Nilai Lain (11/12) = effective 11% for non-luxury imports; full 12% for statutory PMK 15/2023 PPnBM luxury goods; PP No. 49 Tahun 2022 & PMK No. 5/PMK.010/2020 (eff. 2020-01-10) for 0% PPN exemptions (certified ≥99.99% gold bars, qualifying staple soybeans, qualifying books).",
      "jdih.kemenkeu.go.id — PMK No. 51 Tahun 2025 (eff. 2025-08-01) formal import PPh Pasal 22 (10%/7.5%/2.5%/0.5%/0.25% & Pasal 4 book exemptions) + UU PPh Pasal 22(3) jo. PMK 81/2024 (+100% non-NPWP surcharge); PER-2/BC/2023 Lampiran II & PMK 190/2022 jo. PMK 81/2026 (unrounded rawBM in Nilai Impor, ceil1000 BM, floor1 PPN, floor1000 PPh DPP); PMK 144/2022 Pasal 9 (0.5% CFR deemed insurance)."
    ],
    "exclusions": [
      "Excludes PPnBM (Luxury Goods Sales Tax) rates, Cukai (excise on tobacco/alcohol/e-cigarettes), and BMT (BMTP/BMAD/retaliatory/countervailing duties on formal PIB > $1,500).",
      "Excludes Lartas import licensing, BPOM, SNI, IMEI registration, letters/postcards/documents exemptions, Hajj consignments, international prize reliefs, and courier handling/brokerage fees.",
      "Weekly Kurs Pajak Kemenkeu is user-entered (no live FX API); always verify against the current weekly KMK rate on kemenkeu.go.id."
    ],
    "assumptions": [
      "All calculations use exact BigInt integer/rational arithmetic (zero IEEE-754 floats) with unrounded rawBM retained in Nilai Impor per PER-2/BC/2023 Lampiran II.",
      "Transparent estimator assumption: PER-2/BC/2023 rounding parity (ceil1000 BM, floor1 PPN, floor1000 PPh DPP) and flat 5% CN PPh (without non-NPWP surcharge) are applied to CN estimates; validated Indonesian NIK counts as NPWP.",
      "Under PMK 144/2022 Pasal 9 deemed insurance (0.5% × CFR), the deemed uplift enters the CIF customs tax base but is excluded from actual cash landed cost."
    ]
  },
  "privacy": {
    "storage": "optIn",
    "share": "none",
    "shareFields": [],
    "allowSensitiveShare": false
  },
  "ruleSets": [
    {
      "id": "id-barang-kiriman-2026",
      "from": "2026-01-01",
      "toExclusive": "2027-01-01",
      "paramsRef": "id2026"
    }
  ],
  "format": {
    "currency": "USD",
    "moneyDigits": 2,
    "decimal": ".",
    "group": ",",
    "date": "YYYY-MM-DD",
    "rounding": "FLOOR"
  },
  "inputs": [
    {
      "id": "declarationMode",
      "type": "enum",
      "options": [
        "auto",
        "pib"
      ],
      "default": "auto",
      "privacy": "private",
      "required": true
    },
    {
      "id": "category",
      "type": "enum",
      "options": [
        "general",
        "books_exempt",
        "books_taxable",
        "cosmetics",
        "iron_steel",
        "watches",
        "bags",
        "textiles",
        "footwear",
        "bicycles"
      ],
      "default": "general",
      "privacy": "private",
      "required": true
    },
    {
      "id": "fobUsd",
      "type": "money",
      "min": "1",
      "max": "100000000",
      "default": "100.00",
      "allowGrouping": false,
      "privacy": "private",
      "required": true
    },
    {
      "id": "freightUsd",
      "type": "money",
      "min": "0",
      "max": "50000000",
      "default": "20.00",
      "allowGrouping": false,
      "privacy": "private",
      "required": true
    },
    {
      "id": "insuranceMode",
      "type": "enum",
      "options": [
        "actual_documented",
        "deemed_0_5pct_cfr"
      ],
      "default": "actual_documented",
      "privacy": "private",
      "required": true
    },
    {
      "id": "insuranceUsd",
      "type": "money",
      "min": "0",
      "max": "50000000",
      "default": "5.00",
      "allowGrouping": false,
      "privacy": "private",
      "required": true
    },
    {
      "id": "kursPajakIdr",
      "type": "integer",
      "min": "1000",
      "max": "100000",
      "default": "16000",
      "allowGrouping": false,
      "privacy": "private",
      "required": true
    },
    {
      "id": "ppnRegime",
      "type": "enum",
      "options": [
        "standard_11",
        "luxury_12_ppnbm",
        "exempt_pp49_2022"
      ],
      "default": "standard_11",
      "privacy": "private",
      "required": true
    },
    {
      "id": "mfnBmRatePct",
      "type": "decimal",
      "scale": 2,
      "min": "0",
      "max": "20000",
      "default": "10.00",
      "allowGrouping": false,
      "privacy": "private",
      "required": true
    },
    {
      "id": "pibPphCategory",
      "type": "enum",
      "options": [
        "non_api_7_5",
        "api_general_2_5",
        "specified_7_5",
        "schedule_a_10",
        "api_agri_0_5",
        "gold_bar_0_25",
        "exempt_0"
      ],
      "default": "non_api_7_5",
      "privacy": "private",
      "required": true
    },
    {
      "id": "hasNpwp",
      "type": "enum",
      "options": [
        "1",
        "0"
      ],
      "default": "1",
      "privacy": "private",
      "required": true
    }
  ],
  "presets": [
    {
      "id": "cnGeneral",
      "kind": "official",
      "values": {
        "declarationMode": "auto",
        "category": "general",
        "fobUsd": "100.00",
        "freightUsd": "20.00",
        "insuranceMode": "actual_documented",
        "insuranceUsd": "5.00",
        "kursPajakIdr": "16000",
        "ppnRegime": "standard_11",
        "mfnBmRatePct": "10.00",
        "pibPphCategory": "non_api_7_5",
        "hasNpwp": "1"
      }
    },
    {
      "id": "cnFashion25",
      "kind": "official",
      "values": {
        "declarationMode": "auto",
        "category": "footwear",
        "fobUsd": "200.00",
        "freightUsd": "30.00",
        "insuranceMode": "actual_documented",
        "insuranceUsd": "2.00",
        "kursPajakIdr": "16000",
        "ppnRegime": "standard_11",
        "mfnBmRatePct": "10.00",
        "pibPphCategory": "non_api_7_5",
        "hasNpwp": "1"
      }
    },
    {
      "id": "deMinimis",
      "kind": "official",
      "values": {
        "declarationMode": "auto",
        "category": "general",
        "fobUsd": "2.50",
        "freightUsd": "1.50",
        "insuranceMode": "actual_documented",
        "insuranceUsd": "0.00",
        "kursPajakIdr": "16000",
        "ppnRegime": "standard_11",
        "mfnBmRatePct": "10.00",
        "pibPphCategory": "non_api_7_5",
        "hasNpwp": "1"
      }
    },
    {
      "id": "pibFormal",
      "kind": "official",
      "values": {
        "declarationMode": "auto",
        "category": "general",
        "fobUsd": "2000.00",
        "freightUsd": "150.00",
        "insuranceMode": "actual_documented",
        "insuranceUsd": "25.00",
        "kursPajakIdr": "16000",
        "ppnRegime": "standard_11",
        "mfnBmRatePct": "10.00",
        "pibPphCategory": "non_api_7_5",
        "hasNpwp": "0"
      }
    }
  ],
  "params": {
    "id2026": {
      "deMinimisMaxFobCents": "300",
      "cnMaxFobCents": "150000",
      "cnCategoryRates": {
        "general": {
          "bmBps": "750",
          "pphBps": "0"
        },
        "books_exempt": {
          "bmBps": "0",
          "pphBps": "0"
        },
        "books_taxable": {
          "bmBps": "0",
          "pphBps": "0"
        },
        "cosmetics": {
          "bmBps": "1500",
          "pphBps": "500"
        },
        "iron_steel": {
          "bmBps": "1500",
          "pphBps": "500"
        },
        "watches": {
          "bmBps": "1500",
          "pphBps": "500"
        },
        "bags": {
          "bmBps": "2500",
          "pphBps": "500"
        },
        "textiles": {
          "bmBps": "2500",
          "pphBps": "500"
        },
        "footwear": {
          "bmBps": "2500",
          "pphBps": "500"
        },
        "bicycles": {
          "bmBps": "2500",
          "pphBps": "500"
        }
      },
      "pibPphBaseBps": {
        "non_api_7_5": "750",
        "api_general_2_5": "250",
        "specified_7_5": "750",
        "schedule_a_10": "1000",
        "api_agri_0_5": "50",
        "gold_bar_0_25": "25",
        "exempt_0": "0"
      }
    }
  },
  "nodes": [
    {
      "id": "zero",
      "op": "const",
      "value": {
        "int": "0"
      }
    },
    {
      "id": "one",
      "op": "const",
      "value": {
        "int": "1"
      }
    },
    {
      "id": "two",
      "op": "const",
      "value": {
        "int": "2"
      }
    },
    {
      "id": "three",
      "op": "const",
      "value": {
        "int": "3"
      }
    },
    {
      "id": "eleven",
      "op": "const",
      "value": {
        "int": "11"
      }
    },
    {
      "id": "twelve",
      "op": "const",
      "value": {
        "int": "12"
      }
    },
    {
      "id": "hundred",
      "op": "const",
      "value": {
        "int": "100"
      }
    },
    {
      "id": "twoHundred",
      "op": "const",
      "value": {
        "int": "200"
      }
    },
    {
      "id": "twoHundredOne",
      "op": "const",
      "value": {
        "int": "201"
      }
    },
    {
      "id": "thousand",
      "op": "const",
      "value": {
        "int": "1000"
      }
    },
    {
      "id": "tenThousand",
      "op": "const",
      "value": {
        "int": "10000"
      }
    },
    {
      "id": "cifDen",
      "op": "const",
      "value": {
        "int": "20000"
      }
    },
    {
      "id": "rawDen",
      "op": "const",
      "value": {
        "int": "200000000"
      }
    },
    {
      "id": "bmCeilStep",
      "op": "const",
      "value": {
        "int": "200000000000"
      }
    },
    {
      "id": "ppnDen100",
      "op": "const",
      "value": {
        "int": "20000000000"
      }
    },
    {
      "id": "ppnDen12",
      "op": "const",
      "value": {
        "int": "2400000000"
      }
    },
    {
      "id": "isDeemedIns",
      "op": "logic.eq",
      "args": [
        "$in.insuranceMode",
        "deemed_0_5pct_cfr"
      ]
    },
    {
      "id": "insIsZero",
      "op": "logic.eq",
      "args": [
        "$in.insuranceUsd",
        "$n.zero"
      ]
    },
    {
      "id": "notDeemedIns",
      "op": "logic.not",
      "args": [
        "$n.isDeemedIns"
      ]
    },
    {
      "id": "guardInsOkBool",
      "op": "logic.or",
      "args": [
        "$n.notDeemedIns",
        "$n.insIsZero"
      ]
    },
    {
      "id": "guardInsOkNum",
      "op": "logic.if",
      "args": [
        "$n.guardInsOkBool",
        "$n.one",
        "$n.zero"
      ]
    },
    {
      "id": "guardDeemedInsurance",
      "op": "round.clamp",
      "args": [
        "$n.guardInsOkNum"
      ],
      "hardMin": "1",
      "hardMax": "1",
      "errorField": "insuranceUsd"
    },
    {
      "id": "isGeneralCategory",
      "op": "logic.eq",
      "args": [
        "$in.category",
        "general"
      ]
    },
    {
      "id": "isBooksExempt",
      "op": "logic.eq",
      "args": [
        "$in.category",
        "books_exempt"
      ]
    },
    {
      "id": "isLuxury",
      "op": "logic.eq",
      "args": [
        "$in.ppnRegime",
        "luxury_12_ppnbm"
      ]
    },
    {
      "id": "isPpnExemptRegime",
      "op": "logic.eq",
      "args": [
        "$in.ppnRegime",
        "exempt_pp49_2022"
      ]
    },
    {
      "id": "isPpnExempt",
      "op": "logic.or",
      "args": [
        "$n.isBooksExempt",
        "$n.isPpnExemptRegime"
      ]
    },
    {
      "id": "notLuxury",
      "op": "logic.not",
      "args": [
        "$n.isLuxury"
      ]
    },
    {
      "id": "guardPpnbmCatBool",
      "op": "logic.or",
      "args": [
        "$n.notLuxury",
        "$n.isGeneralCategory"
      ]
    },
    {
      "id": "guardPpnbmCatNum",
      "op": "logic.if",
      "args": [
        "$n.guardPpnbmCatBool",
        "$n.one",
        "$n.zero"
      ]
    },
    {
      "id": "guardPpnbmCategory",
      "op": "round.clamp",
      "args": [
        "$n.guardPpnbmCatNum"
      ],
      "hardMin": "1",
      "hardMax": "1",
      "errorField": "ppnRegime"
    },
    {
      "id": "cfrUsdCents",
      "op": "math.add",
      "args": [
        "$in.fobUsd",
        "$in.freightUsd"
      ],
      "requires": [
        "$n.guardDeemedInsurance",
        "$n.guardPpnbmCategory"
      ]
    },
    {
      "id": "actualCifUsdCents",
      "op": "math.add",
      "args": [
        "$n.cfrUsdCents",
        "$in.insuranceUsd"
      ]
    },
    {
      "id": "deemedCifUsdCents",
      "op": "math.mulDivRound",
      "args": [
        "$n.cfrUsdCents",
        "$n.twoHundredOne",
        "$n.twoHundred"
      ],
      "rounding": "FLOOR"
    },
    {
      "id": "cifUsdCents",
      "op": "logic.if",
      "args": [
        "$n.isDeemedIns",
        "$n.deemedCifUsdCents",
        "$n.actualCifUsdCents"
      ]
    },
    {
      "id": "cfrIdrNum100",
      "op": "math.mul",
      "args": [
        "$n.cfrUsdCents",
        "$in.kursPajakIdr"
      ]
    },
    {
      "id": "actualCifNum",
      "op": "math.mul",
      "args": [
        "$n.actualCifUsdCents",
        "$n.twoHundred"
      ]
    },
    {
      "id": "actualCifIdrNum",
      "op": "math.mul",
      "args": [
        "$n.actualCifNum",
        "$in.kursPajakIdr"
      ]
    },
    {
      "id": "deemedCifIdrNum",
      "op": "math.mul",
      "args": [
        "$n.cfrIdrNum100",
        "$n.twoHundredOne"
      ]
    },
    {
      "id": "cifNum",
      "op": "logic.if",
      "args": [
        "$n.isDeemedIns",
        "$n.deemedCifIdrNum",
        "$n.actualCifIdrNum"
      ]
    },
    {
      "id": "cifIdr",
      "op": "math.divRound",
      "args": [
        "$n.cifNum",
        "$n.cifDen"
      ],
      "rounding": "FLOOR"
    },
    {
      "id": "deemedInsIdrCalc",
      "op": "math.divRound",
      "args": [
        "$n.cfrIdrNum100",
        "$n.cifDen"
      ],
      "rounding": "FLOOR"
    },
    {
      "id": "deemedInsuranceIdr",
      "op": "logic.if",
      "args": [
        "$n.isDeemedIns",
        "$n.deemedInsIdrCalc",
        "$n.zero"
      ]
    },
    {
      "id": "cfrCashIdr",
      "op": "math.divRound",
      "args": [
        "$n.cfrIdrNum100",
        "$n.hundred"
      ],
      "rounding": "FLOOR"
    },
    {
      "id": "cashOutlayBaseIdr",
      "op": "logic.if",
      "args": [
        "$n.isDeemedIns",
        "$n.cfrCashIdr",
        "$n.cifIdr"
      ]
    },
    {
      "id": "isForcedPib",
      "op": "logic.eq",
      "args": [
        "$in.declarationMode",
        "pib"
      ]
    },
    {
      "id": "isFobOverCnMax",
      "op": "logic.gt",
      "args": [
        "$in.fobUsd",
        "$p.cnMaxFobCents"
      ]
    },
    {
      "id": "isPibTier",
      "op": "logic.or",
      "args": [
        "$n.isForcedPib",
        "$n.isFobOverCnMax"
      ]
    },
    {
      "id": "isFobDeMinimis",
      "op": "logic.lte",
      "args": [
        "$in.fobUsd",
        "$p.deMinimisMaxFobCents"
      ]
    },
    {
      "id": "notPibTier",
      "op": "logic.not",
      "args": [
        "$n.isPibTier"
      ]
    },
    {
      "id": "isDeMinimisTier",
      "op": "logic.and",
      "args": [
        "$n.notPibTier",
        "$n.isFobDeMinimis"
      ]
    },
    {
      "id": "tierCodeNonPib",
      "op": "logic.if",
      "args": [
        "$n.isDeMinimisTier",
        "$n.one",
        "$n.two"
      ],
      "requires": [
        "$n.guardDeemedInsurance",
        "$n.guardPpnbmCategory"
      ]
    },
    {
      "id": "tierCodeResolved",
      "op": "logic.if",
      "args": [
        "$n.isPibTier",
        "$n.three",
        "$n.tierCodeNonPib"
      ]
    },
    {
      "id": "cnBmBps",
      "op": "lookup.exact",
      "args": [
        "$p.cnCategoryRates",
        "$in.category"
      ],
      "field": "bmBps"
    },
    {
      "id": "cnPphBps",
      "op": "lookup.exact",
      "args": [
        "$p.cnCategoryRates",
        "$in.category"
      ],
      "field": "pphBps"
    },
    {
      "id": "nonPibBmBps",
      "op": "logic.if",
      "args": [
        "$n.isDeMinimisTier",
        "$n.zero",
        "$n.cnBmBps"
      ]
    },
    {
      "id": "pibBmBps",
      "op": "logic.if",
      "args": [
        "$n.isBooksExempt",
        "$n.zero",
        "$in.mfnBmRatePct"
      ]
    },
    {
      "id": "bmRateBpsRaw",
      "op": "logic.if",
      "args": [
        "$n.isPibTier",
        "$n.pibBmBps",
        "$n.nonPibBmBps"
      ]
    },
    {
      "id": "bmRateBps",
      "op": "math.add",
      "args": [
        "$n.bmRateBpsRaw",
        "$n.zero"
      ]
    },
    {
      "id": "pibPphBaseLookup",
      "op": "lookup.exact",
      "args": [
        "$p.pibPphBaseBps",
        "$in.pibPphCategory"
      ]
    },
    {
      "id": "hasNpwpBool",
      "op": "logic.eq",
      "args": [
        "$in.hasNpwp",
        "1"
      ]
    },
    {
      "id": "pibPphDoubled",
      "op": "math.mul",
      "args": [
        "$n.pibPphBaseLookup",
        "$n.two"
      ]
    },
    {
      "id": "pibPphNonExemptBps",
      "op": "logic.if",
      "args": [
        "$n.hasNpwpBool",
        "$n.pibPphBaseLookup",
        "$n.pibPphDoubled"
      ]
    },
    {
      "id": "pibPphBps",
      "op": "logic.if",
      "args": [
        "$n.isBooksExempt",
        "$n.zero",
        "$n.pibPphNonExemptBps"
      ]
    },
    {
      "id": "nonPibPphBps",
      "op": "logic.if",
      "args": [
        "$n.isDeMinimisTier",
        "$n.zero",
        "$n.cnPphBps"
      ]
    },
    {
      "id": "pphRateBpsRaw",
      "op": "logic.if",
      "args": [
        "$n.isPibTier",
        "$n.pibPphBps",
        "$n.nonPibPphBps"
      ]
    },
    {
      "id": "pphRateBps",
      "op": "math.add",
      "args": [
        "$n.pphRateBpsRaw",
        "$n.zero"
      ]
    },
    {
      "id": "rawBmNum",
      "op": "math.mul",
      "args": [
        "$n.cifNum",
        "$n.bmRateBps"
      ]
    },
    {
      "id": "rawBmSen",
      "op": "math.mulDivRound",
      "args": [
        "$n.rawBmNum",
        "$n.hundred",
        "$n.rawDen"
      ],
      "rounding": "FLOOR"
    },
    {
      "id": "payableBmThousands",
      "op": "math.divRound",
      "args": [
        "$n.rawBmNum",
        "$n.bmCeilStep"
      ],
      "rounding": "CEIL"
    },
    {
      "id": "payableBmIdr",
      "op": "math.mul",
      "args": [
        "$n.payableBmThousands",
        "$n.thousand"
      ]
    },
    {
      "id": "tenThousandPlusBm",
      "op": "math.add",
      "args": [
        "$n.tenThousand",
        "$n.bmRateBps"
      ]
    },
    {
      "id": "nilaiImporNum",
      "op": "math.mul",
      "args": [
        "$n.cifNum",
        "$n.tenThousandPlusBm"
      ]
    },
    {
      "id": "nilaiImporSen",
      "op": "math.mulDivRound",
      "args": [
        "$n.nilaiImporNum",
        "$n.hundred",
        "$n.rawDen"
      ],
      "rounding": "FLOOR"
    },
    {
      "id": "nilaiImporIdr",
      "op": "math.divRound",
      "args": [
        "$n.nilaiImporNum",
        "$n.rawDen"
      ],
      "rounding": "FLOOR"
    },
    {
      "id": "ppnRateNonExempt",
      "op": "logic.if",
      "args": [
        "$n.isLuxury",
        "$n.twelve",
        "$n.eleven"
      ]
    },
    {
      "id": "ppnEffectiveRatePct",
      "op": "logic.if",
      "args": [
        "$n.isPpnExempt",
        "$n.zero",
        "$n.ppnRateNonExempt"
      ],
      "requires": [
        "$n.guardDeemedInsurance",
        "$n.guardPpnbmCategory"
      ]
    },
    {
      "id": "dppPpnNilaiLain",
      "op": "math.mulDivRound",
      "args": [
        "$n.nilaiImporNum",
        "$n.eleven",
        "$n.ppnDen12"
      ],
      "rounding": "FLOOR"
    },
    {
      "id": "dppPpnNonExempt",
      "op": "logic.if",
      "args": [
        "$n.isLuxury",
        "$n.nilaiImporIdr",
        "$n.dppPpnNilaiLain"
      ]
    },
    {
      "id": "dppPpnIdr",
      "op": "logic.if",
      "args": [
        "$n.isPpnExempt",
        "$n.zero",
        "$n.dppPpnNonExempt"
      ]
    },
    {
      "id": "ppnLuxuryIdr",
      "op": "math.mulDivRound",
      "args": [
        "$n.nilaiImporNum",
        "$n.twelve",
        "$n.ppnDen100"
      ],
      "rounding": "FLOOR"
    },
    {
      "id": "ppnStandardIdr",
      "op": "math.mulDivRound",
      "args": [
        "$n.nilaiImporNum",
        "$n.eleven",
        "$n.ppnDen100"
      ],
      "rounding": "FLOOR"
    },
    {
      "id": "ppnNonExemptIdr",
      "op": "logic.if",
      "args": [
        "$n.isLuxury",
        "$n.ppnLuxuryIdr",
        "$n.ppnStandardIdr"
      ]
    },
    {
      "id": "ppnIdr",
      "op": "logic.if",
      "args": [
        "$n.isPpnExempt",
        "$n.zero",
        "$n.ppnNonExemptIdr"
      ]
    },
    {
      "id": "pphIsZero",
      "op": "logic.eq",
      "args": [
        "$n.pphRateBps",
        "$n.zero"
      ]
    },
    {
      "id": "niThousandsFloor",
      "op": "math.divRound",
      "args": [
        "$n.nilaiImporIdr",
        "$n.thousand"
      ],
      "rounding": "FLOOR"
    },
    {
      "id": "dppPphFloored",
      "op": "math.mul",
      "args": [
        "$n.niThousandsFloor",
        "$n.thousand"
      ]
    },
    {
      "id": "dppPphIdr",
      "op": "logic.if",
      "args": [
        "$n.pphIsZero",
        "$n.zero",
        "$n.dppPphFloored"
      ]
    },
    {
      "id": "pphIdr",
      "op": "math.mulDivRound",
      "args": [
        "$n.dppPphIdr",
        "$n.pphRateBps",
        "$n.tenThousand"
      ],
      "rounding": "FLOOR"
    },
    {
      "id": "bmPlusPpnIdr",
      "op": "math.add",
      "args": [
        "$n.payableBmIdr",
        "$n.ppnIdr"
      ]
    },
    {
      "id": "totalTaxesIdr",
      "op": "math.add",
      "args": [
        "$n.bmPlusPpnIdr",
        "$n.pphIdr"
      ]
    },
    {
      "id": "totalLandedCostIdr",
      "op": "math.add",
      "args": [
        "$n.cashOutlayBaseIdr",
        "$n.totalTaxesIdr"
      ]
    }
  ],
  "outputs": [
    {
      "id": "tierCode",
      "ref": "$n.tierCodeResolved",
      "type": "integer",
      "role": "secondary"
    },
    {
      "id": "cifUsdCents",
      "ref": "$n.cifUsdCents",
      "type": "integer",
      "role": "secondary"
    },
    {
      "id": "deemedInsuranceIdr",
      "ref": "$n.deemedInsuranceIdr",
      "type": "integer",
      "role": "secondary"
    },
    {
      "id": "cifIdr",
      "ref": "$n.cifIdr",
      "type": "integer",
      "role": "secondary"
    },
    {
      "id": "cashOutlayBaseIdr",
      "ref": "$n.cashOutlayBaseIdr",
      "type": "integer",
      "role": "secondary"
    },
    {
      "id": "bmRateBps",
      "ref": "$n.bmRateBps",
      "type": "integer",
      "role": "secondary"
    },
    {
      "id": "rawBmSen",
      "ref": "$n.rawBmSen",
      "type": "integer",
      "role": "secondary"
    },
    {
      "id": "payableBmIdr",
      "ref": "$n.payableBmIdr",
      "type": "integer",
      "role": "secondary"
    },
    {
      "id": "nilaiImporSen",
      "ref": "$n.nilaiImporSen",
      "type": "integer",
      "role": "secondary"
    },
    {
      "id": "nilaiImporIdr",
      "ref": "$n.nilaiImporIdr",
      "type": "integer",
      "role": "secondary"
    },
    {
      "id": "ppnEffectiveRatePct",
      "ref": "$n.ppnEffectiveRatePct",
      "type": "integer",
      "role": "secondary"
    },
    {
      "id": "dppPpnIdr",
      "ref": "$n.dppPpnIdr",
      "type": "integer",
      "role": "secondary"
    },
    {
      "id": "ppnIdr",
      "ref": "$n.ppnIdr",
      "type": "integer",
      "role": "secondary"
    },
    {
      "id": "pphRateBps",
      "ref": "$n.pphRateBps",
      "type": "integer",
      "role": "secondary"
    },
    {
      "id": "dppPphIdr",
      "ref": "$n.dppPphIdr",
      "type": "integer",
      "role": "secondary"
    },
    {
      "id": "pphIdr",
      "ref": "$n.pphIdr",
      "type": "integer",
      "role": "secondary"
    },
    {
      "id": "totalTaxesIdr",
      "ref": "$n.totalTaxesIdr",
      "type": "integer",
      "role": "primary"
    },
    {
      "id": "totalLandedCostIdr",
      "ref": "$n.totalLandedCostIdr",
      "type": "integer",
      "role": "secondary"
    }
  ],
  "layout": {
    "blocks": [
      {
        "type": "header"
      },
      {
        "type": "quickInputs"
      },
      {
        "type": "kpi",
        "refs": [
          "totalTaxesIdr",
          "payableBmIdr",
          "ppnIdr",
          "pphIdr"
        ]
      },
      {
        "type": "compare"
      },
      {
        "type": "breakdown"
      },
      {
        "type": "actions"
      },
      {
        "type": "sources"
      }
    ],
    "mobileTabs": [
      "result",
      "input",
      "detail"
    ]
  },
  "oracles": {
    "manifest": "tools/oracles/index.json",
    "required": [
      "per2-bc-2023-barang-a",
      "case-01-de-minimis-2-50",
      "case-02-de-minimis-exact-3-00-cosmetics",
      "case-03-cn-3-01-unrounded-bm",
      "case-04-cn-general-100",
      "case-05-cn-cosmetics-15pct-kurs-16250",
      "case-06-cn-footwear-25pct",
      "case-07-cn-books-exempt",
      "case-08-cn-upper-1500-watch-11pct-ppn",
      "case-09-pib-2000-non-api-no-npwp",
      "case-10-pib-ppnbm-12pct-deemed-ins",
      "case-12-de-minimis-0-01-min-fob",
      "case-13-de-minimis-books-exempt",
      "case-14-cn-books-taxable-non-pmk5",
      "case-15-cn-iron-steel-15pct",
      "case-16-cn-bags-25pct",
      "case-17-cn-textiles-25pct",
      "case-18-cn-bicycles-25pct",
      "case-19-cn-deemed-0-5pct-insurance",
      "case-20-pib-1500-01-boundary",
      "case-21-pib-pmk51-api-general-2-5",
      "case-22-pib-pmk51-api-general-no-npwp-5pct",
      "case-23-pib-pmk51-specified-7-5",
      "case-24-pib-pmk51-schedule-a-10-no-npwp-20",
      "case-25-pib-pmk51-api-agri-0-5",
      "case-26-pib-pmk51-gold-bar-0-25",
      "case-27-pib-pmk51-gold-bar-no-npwp-0-5",
      "case-28-pib-pmk51-exempt-0",
      "case-29-voluntary-pib-fta-0pct-under-1500",
      "case-30-cn-luxury-ppnbm-12pct",
      "case-31-non-round-kurs-16789-ceil-bm",
      "case-32-window-start-2026-01-01",
      "case-33-window-end-2026-12-31",
      "case-34-pib-books-exempt-full-zero",
      "case-35-pib-soybeans-pp49-exempt-ppn"
    ]
  },
  "acceptance": {
    "capabilities": [
      "amount",
      "boundary",
      "field"
    ],
    "print": true,
    "offline": true
  }
});
  if (typeof module !== 'undefined' && module.exports) {
    module.exports = descriptor;
  } else {
    root.CalculatorDescriptor = descriptor;
  }
})(typeof globalThis !== 'undefined' ? globalThis : (typeof self !== 'undefined' ? self : this));
