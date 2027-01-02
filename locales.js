'use strict';

const messages = {
  id: {
    appTitle: 'Bea Masuk & Pajak Barang Kiriman',
    regionBadge: 'ID · 2026 PMK 4/2025 + PPN',
    langToggleLabel: 'EN',
    ariaLangToggle: 'Ganti bahasa ke Inggris',
    ariaUndo: 'Urungkan',
    ariaRedo: 'Ulangi',
    ariaShare: 'Bagikan tautan aplikasi',
    ariaHelp: 'Bantuan dan pengaturan',
    ariaMobileTabs: 'Bagian kalkulator',
    ariaPresets: 'Contoh skenario cepat',
    lawReviewText: 'Catatan: Tahun acuan 2026 telah mencapai tanggal tinjauan (31 Des 2026). Pastikan tarif PMK terbaru & Kurs Pajak mingguan di beacukai.go.id.',
    storageRecoveryMsg: 'Data tersimpan tidak dapat dibaca atau berasal dari versi baru. Nilai bawaan aktif.',
    storageRecoverBtn: 'Reset penyimpanan',
    storageConflictMsg: 'Tab lain mengubah penyimpanan lokal. Simpan otomatis dijeda untuk mencegah penimpaan.',
    storageDismissBtn: 'Tutup',
    errorRecovery: 'Terjadi kesalahan tak terduga. Reset input atau muat ulang halaman.',
    reset: 'Reset',
    tabResult: 'Hasil',
    tabInput: 'Input',
    tabDetail: 'Rincian',
    heroLabel: 'Total Pungutan Impor Estimasi (2026)',
    barCifLabel: 'Nilai CIF',
    barBmLabel: 'Bea Masuk',
    barPpnLabel: 'PPN Impor',
    barPphLabel: 'PPh Pasal 22',
    kpiBmLabel: 'Bea Masuk (Dibulatkan ↑ Rp 1.000)',
    kpiPpnLabel: 'PPN Impor (PMK 131/2024)',
    kpiPphLabel: 'PPh Pasal 22 Impor',
    kpiLandedLabel: 'Total Biaya Mendarat (Estimasi)',
    compareTitle: 'Rincian Nilai Pabean, Nilai Impor & Pembulatan',
    traceLabel: 'Aturan aktif',
    rowCifLabel: 'Nilai Pabean (CIF) dalam IDR',
    rowRawBmLabel: 'Bea Masuk Murni (Unrounded, masuk Nilai Impor)',
    rowNilaiImporLabel: 'Nilai Impor (CIF + BM Murni, PER-2/BC/2023)',
    rowDppPpnLabel: 'DPP PPN (Nilai Lain 11/12 atau Penuh)',
    rowDppPphLabel: 'DPP PPh Pasal 22 (Dibulatkan ↓ Rp 1.000)',
    rowDeemedInsLabel: 'Asuransi Taksiran 0,5% CFR (PMK 144/2022)',
    copySummary: 'Salin ringkasan',
    exportCsv: 'Ekspor CSV',
    printBtn: 'Cetak A4',
    shareBtn: 'Bagikan',
    shareIncludeLabel: 'Sertakan skenario',
    inputsTitle: 'Nilai Kiriman, Komoditas & Kurs Pajak 2026',
    presetCnGeneral: 'CN Umum $100',
    presetCnFashion: 'Sepatu/Tas 25%',
    presetDeMinimis: 'De Minimis ≤ $3',
    presetPibFormal: 'PIB > $1.500',
    fobLabel: 'Harga Barang FOB (USD)',
    freightLabel: 'Ongkos Kirim / Freight (USD)',
    insuranceModeLabel: 'Metode Asuransi Pabean',
    insModeActual: 'Aktual / Termasuk di Invoice (USD)',
    insModeDeemed: 'Taksiran 0,5% × CFR (PMK 144/2022 Ps. 9)',
    insuranceLabel: 'Asuransi Terdokumentasi (USD)',
    kursLabel: 'Kurs Pajak Kemenkeu (IDR / 1 USD)',
    categoryLabel: 'Kategori Komoditas (PMK 4/2025)',
    catGeneral: 'Barang Umum (CN: BM 7,5%, PPh 0%)',
    catBooksExempt: 'Buku Pelajaran / Kitab Suci — PMK 5/2020 (BM 0%, PPN 0%, PPh 0%)',
    catBooksTaxable: 'Buku / Cetakan Lain HS 4901–4904 (BM 0%, PPN 11%, PPh 0%)',
    catCosmetics: 'Kosmetik HS 3303–3307 (CN: BM 15%, PPh 5%)',
    catIronSteel: 'Besi & Baja Bab 73 (CN: BM 15%, PPh 5%)',
    catWatches: 'Jam Tangan HS 9101–9102 (CN: BM 15%, PPh 5%)',
    catBags: 'Tas & Koper HS 4202 (CN: BM 25%, PPh 5%)',
    catTextiles: 'Tekstil & Garmen Bab 61–63 (CN: BM 25%, PPh 5%)',
    catFootwear: 'Alas Kaki / Sepatu Bab 64 (CN: BM 25%, PPh 5%)',
    catBicycles: 'Sepeda HS 8712 & E-Bike Non-CKD 8711.60 (CN: BM 25%, PPh 5%)',
    advancedTitle: 'Opsi PIB/PIBK, PPN 12% PPnBM & NPWP',
    declarationModeLabel: 'Skema Pemberitahuan Pabean',
    declAuto: 'Otomatis sesuai FOB (≤$3 / CN / PIB)',
    declPib: 'Paksa Impor Formal (PIB / PIBK)',
    ppnRegimeLabel: 'Rezim PPN (PMK 131/2024 & PP 49/2022)',
    ppnStdOpt: 'Non-Mewah — PPN 11% efektif (12% × 11/12)',
    ppnLuxOpt: 'Barang Mewah PPnBM (PMK 15/2023) — PPN 12% penuh',
    ppnExemptOpt: 'Dibebaskan PPN 0% (PP 49/2022: emas ≥99,99%, kedelai, buku)',
    mfnBmLabel: 'Tarif BM MFN / FTA untuk PIB/PIBK (%)',
    pibPphLabel: 'Kategori PPh Pasal 22 PIB/PIBK (PMK 51/2025)',
    pphNonApi: 'Umum Non-API / PIBK Perorangan (7,5%)',
    pphApiGen: 'Umum dengan API (2,5%)',
    pphSpec75: 'Barang Tertentu Lainnya (7,5%)',
    pphSchedA10: 'Barang Tertentu Lampiran A (10%)',
    pphAgri05: 'Kedelai / Gandum / Tepung dengan API (0,5%)',
    pphGold025: 'Emas Batangan (0,25%)',
    pphExempt0: 'Dikecualikan / SKB PPh (0%)',
    npwpLabel: 'Kepemilikan NPWP / NIK Tervalidasi (untuk PIB)',
    npwpYes: 'Punya NPWP / NIK valid (tarif normal)',
    npwpNo: 'Tanpa NPWP / NIK (tarif PPh PIB × 2 / +100%)',
    helpTitle: 'Bantuan, Dasar Hukum & Penyimpanan',
    closeBtn: 'Tutup',
    languageLabel: 'Bahasa / Language',
    saveLocalBtn: 'Simpan di perangkat ini',
    clearLocalBtn: 'Hapus data tersimpan',
    localPrivacyNote: 'Privasi utama: seluruh perhitungan berjalan 100% di peramban. Penyimpanan lokal bersifat opsional (opt-in).',
    updateBtn: 'Periksa pembaruan',
    checking: 'Memeriksa pembaruan…',
    latest: 'Sudah versi terbaru.',
    updated: 'Pembaruan siap dipasang.',
    updateFailed: 'Gagal memeriksa pembaruan.',
    updates: 'Aplikasi terpasang mendukung pemeriksaan pembaruan offline.',
    browserUpdates: 'Versi peramban diperbarui otomatis saat daring.',
    offlineBtn: 'Unduh versi offline (.html)',
    downloadHelp: 'Satu berkas HTML mandiri (CSP SHA-256) yang bekerja tanpa internet.',
    fixedVersion: 'Salinan offline tetap — tidak memerlukan internet atau pembaruan otomatis.',
    sourcesTitle: 'Dasar Hukum Resmi & Batasan',
    sourcesBody: 'PMK 96/2023 jo. PMK 111/2023 jo. PMK 4/2025 (efektif 5 Mar 2025); PMK 131/2024 (PPN 12% × 11/12 = 11% efektif non-mewah); PMK 51/2025 (PPh 22 PIB); PER-2/BC/2023 Lampiran II (BM murni dalam Nilai Impor); PMK 144/2022 Ps. 9 (asuransi taksiran 0,5% CFR). Tidak mencakup PPnBM, Cukai, BMT pada PIB, Lartas/IMEI, maupun biaya kurir.',
    estimatorNoteCn: 'Asumsi estimator CN: pembulatan PER-2/BC/2023 & PPh CN 5% flat (NIK tervalidasi = NPWP). Bukan penetapan resmi SPPBMCP.',
    estimatorNoteDeemed: 'Asuransi taksiran 0,5% CFR (PMK 144/2022 Ps. 9) menambah dasar pajak CIF namun tidak dimasukkan ke biaya tunai mendarat.',
    statusDeMinimis: 'De Minimis CN (FOB ≤ $3)',
    statusCn: 'Consignment Note (CN)',
    statusPib: 'Impor Formal (PIB / PIBK)',
    statusInvalid: 'Input Tidak Valid',
    heroSubDeMinimis: 'BM dibebaskan (0%) · PPN tetap dipungut · PPh dikecualikan',
    heroSubCnGeneral: 'BM flat 7,5% · PPN 11% efektif · PPh & BMT dikecualikan',
    heroSubCnSpecial: 'Tarif khusus PMK 4/2025 · PPh CN 5% · BMT dikecualikan',
    heroSubCnBooks: 'Buku HS 4901–4904 · BM 0% · PPh dikecualikan',
    heroSubPib: 'Tarif MFN/FTA · PPh 22 PMK 51/2025',
    errNegativeOrFormat: 'Masukkan angka non-negatif yang valid (maks. 2 desimal, tanpa pemisah ribuan).',
    errDeemedIns: 'Saat memilih Asuransi Taksiran 0,5% CFR, kolom Asuransi Terdokumentasi harus 0.00.',
    errPpnbmCategory: 'PPN 12% PPnBM (PMK 15/2023) hanya berlaku untuk kategori Barang Umum (bukan jam tangan, tas, sepatu, tekstil, kosmetik, sepeda, atau buku).',
    errOutOfWindow: 'Tanggal evaluasi berada di luar masa berlaku aturan 2026 (2026-01-01 s.d. 2026-12-31).',
    errHashInvalid: 'Tautan skenario tidak valid atau rusak. Data tersimpan tetap aman; nilai aktif dipertahankan.',
    toastCopied: 'Ringkasan disalin ke papan klip.',
    toastShared: 'Tautan dibagikan / disalin.',
    toastReset: 'Input dikembalikan ke bawaan.',
    toastUndo: 'Urungkan',
    toastSavedOn: 'Penyimpanan lokal diaktifkan.',
    toastSavedOff: 'Penyimpanan lokal dimatikan.',
    toastCleared: 'Data tersimpan dihapus.',
    toastStorageError: 'Penyimpanan lokal tidak tersedia atau penuh.',
    author: "TaiOne terdengar seperti Taiwan. Jika Anda menyukai alat-alat kecil ini, semoga Anda juga makin menyukai Taiwan.",
    shareApp: "Bagikan aplikasi ini"
  },
  en: {
    appTitle: 'Indonesia Import Parcel Duty & Tax',
    regionBadge: 'ID · 2026 PMK 4/2025 + PPN',
    langToggleLabel: 'ID',
    ariaLangToggle: 'Switch language to Indonesian',
    ariaUndo: 'Undo',
    ariaRedo: 'Redo',
    ariaShare: 'Share app link',
    ariaHelp: 'Help and settings',
    ariaMobileTabs: 'Calculator sections',
    ariaPresets: 'Quick scenario presets',
    lawReviewText: 'Note: The 2026 statutory window has reached its review date (2026-12-31). Verify current PMK rates & weekly Kurs Pajak on beacukai.go.id.',
    storageRecoveryMsg: 'Saved data could not be read or came from a newer version. Default values are active.',
    storageRecoverBtn: 'Reset storage',
    storageConflictMsg: 'Another tab modified local storage. Auto-save is paused to prevent overwriting.',
    storageDismissBtn: 'Dismiss',
    errorRecovery: 'Unexpected error. Reset inputs or reload the page.',
    reset: 'Reset',
    tabResult: 'Result',
    tabInput: 'Inputs',
    tabDetail: 'Details',
    heroLabel: 'Estimated Total Import Taxes (2026)',
    barCifLabel: 'CIF Value',
    barBmLabel: 'Import Duty',
    barPpnLabel: 'Import PPN',
    barPphLabel: 'PPh Art. 22',
    kpiBmLabel: 'Bea Masuk (Rounded ↑ Rp 1,000)',
    kpiPpnLabel: 'Import PPN (PMK 131/2024)',
    kpiPphLabel: 'PPh Pasal 22 Impor',
    kpiLandedLabel: 'Est. Total Landed Cost',
    compareTitle: 'Customs Value (CIF), Nilai Impor & Rounding Breakdown',
    traceLabel: 'Active rule',
    rowCifLabel: 'Customs Value (CIF) in IDR',
    rowRawBmLabel: 'Unrounded Bea Masuk (enters Nilai Impor)',
    rowNilaiImporLabel: 'Nilai Impor (CIF + Unrounded BM, PER-2/BC/2023)',
    rowDppPpnLabel: 'PPN Tax Base (11/12 Nilai Lain or Full)',
    rowDppPphLabel: 'PPh Art. 22 Base (Floored ↓ Rp 1,000)',
    rowDeemedInsLabel: 'Deemed Insurance 0.5% CFR (PMK 144/2022)',
    copySummary: 'Copy summary',
    exportCsv: 'Export CSV',
    printBtn: 'Print A4',
    shareBtn: 'Share',
    shareIncludeLabel: 'Include scenario',
    inputsTitle: 'Parcel Value, Category & 2026 Kurs Pajak',
    presetCnGeneral: 'General CN $100',
    presetCnFashion: 'Shoes/Bags 25%',
    presetDeMinimis: 'De Minimis ≤ $3',
    presetPibFormal: 'PIB > $1,500',
    fobLabel: 'Goods Value FOB (USD)',
    freightLabel: 'Shipping / Freight (USD)',
    insuranceModeLabel: 'Customs Insurance Valuation',
    insModeActual: 'Actual / Included on Invoice (USD)',
    insModeDeemed: 'Deemed 0.5% × CFR (PMK 144/2022 Art. 9)',
    insuranceLabel: 'Documented Insurance (USD)',
    kursLabel: 'Kemenkeu Kurs Pajak (IDR / 1 USD)',
    categoryLabel: 'Commodity Category (PMK 4/2025)',
    catGeneral: 'General Goods (CN: 7.5% BM, 0% PPh)',
    catBooksExempt: 'Exempt Textbooks / Holy Books — PMK 5/2020 (0% BM, 0% PPN, 0% PPh)',
    catBooksTaxable: 'Other Books / Print HS 4901–4904 (0% BM, 11% PPN, 0% PPh)',
    catCosmetics: 'Cosmetics HS 3303–3307 (CN: 15% BM, 5% PPh)',
    catIronSteel: 'Iron & Steel Ch. 73 (CN: 15% BM, 5% PPh)',
    catWatches: 'Watches HS 9101–9102 (CN: 15% BM, 5% PPh)',
    catBags: 'Bags & Luggage HS 4202 (CN: 25% BM, 5% PPh)',
    catTextiles: 'Textiles & Apparel Ch. 61–63 (CN: 25% BM, 5% PPh)',
    catFootwear: 'Footwear / Shoes Ch. 64 (CN: 25% BM, 5% PPh)',
    catBicycles: 'Bicycles HS 8712 & Non-CKD E-Bikes 8711.60 (CN: 25% BM, 5% PPh)',
    advancedTitle: 'PIB/PIBK, 12% PPnBM Luxury & NPWP Options',
    declarationModeLabel: 'Customs Declaration Regime',
    declAuto: 'Auto by FOB (≤$3 / CN / PIB)',
    declPib: 'Force Formal Import (PIB / PIBK)',
    ppnRegimeLabel: 'PPN Regime (PMK 131/2024 & PP 49/2022)',
    ppnStdOpt: 'Non-Luxury — 11% effective PPN (12% × 11/12)',
    ppnLuxOpt: 'Statutory PPnBM Luxury (PMK 15/2023) — Full 12% PPN',
    ppnExemptOpt: 'PPN Exempt 0% (PP 49/2022: ≥99.99% gold bars, soybeans, books)',
    mfnBmLabel: 'Formal PIB/PIBK MFN or FTA Duty Rate (%)',
    pibPphLabel: 'PIB/PIBK PPh Art. 22 Category (PMK 51/2025)',
    pphNonApi: 'General Non-API / Individual PIBK (7.5%)',
    pphApiGen: 'General with API (2.5%)',
    pphSpec75: 'Other Specified Goods (7.5%)',
    pphSchedA10: 'Schedule A Specified Goods (10%)',
    pphAgri05: 'Soybeans / Wheat / Flour with API (0.5%)',
    pphGold025: 'Gold Bars (0.25%)',
    pphExempt0: 'Statutorily Exempt / SKB (0%)',
    npwpLabel: 'NPWP / Validated NIK Status (for PIB)',
    npwpYes: 'Has NPWP / validated NIK (standard rate)',
    npwpNo: 'No NPWP / NIK (PIB PPh rate × 2 / +100%)',
    helpTitle: 'Help, Official Sources & Storage',
    closeBtn: 'Close',
    languageLabel: 'Language / Bahasa',
    saveLocalBtn: 'Save on this device',
    clearLocalBtn: 'Clear saved data',
    localPrivacyNote: 'Privacy-first: all calculations run 100% locally in your browser. Local saving is strictly opt-in.',
    updateBtn: 'Check for updates',
    checking: 'Checking for updates…',
    latest: 'You are on the latest version.',
    updated: 'Update ready to apply.',
    updateFailed: 'Update check failed.',
    updates: 'Installed app supports offline update checks.',
    browserUpdates: 'Browser version updates automatically when online.',
    offlineBtn: 'Download offline copy (.html)',
    downloadHelp: 'Single self-contained HTML file (SHA-256 CSP) that runs without internet.',
    fixedVersion: 'Fixed offline copy — runs without internet or automatic updates.',
    sourcesTitle: 'Official Primary Sources & Scope',
    sourcesBody: 'PMK 96/2023 jo. PMK 111/2023 jo. PMK 4/2025 (eff. 2025-03-05); PMK 131/2024 (12% × 11/12 = 11% eff. non-luxury PPN); PMK 51/2025 (PIB PPh 22); PER-2/BC/2023 Lampiran II (unrounded BM in Nilai Impor); PMK 144/2022 Art. 9 (0.5% CFR deemed insurance). Excludes PPnBM, Cukai, PIB BMT, Lartas/IMEI, and courier fees.',
    estimatorNoteCn: 'CN estimator assumptions: PER-2/BC/2023 rounding parity & flat 5% CN PPh (validated NIK = NPWP). Not an official SPPBMCP assessment.',
    estimatorNoteDeemed: 'Deemed 0.5% CFR insurance (PMK 144/2022 Art. 9) enters CIF tax base only and is excluded from actual cash landed cost.',
    statusDeMinimis: 'De Minimis CN (FOB ≤ $3)',
    statusCn: 'Consignment Note (CN)',
    statusPib: 'Formal Import (PIB / PIBK)',
    statusInvalid: 'Invalid Input',
    heroSubDeMinimis: 'Duty exempt (0%) · PPN still levied · PPh excluded',
    heroSubCnGeneral: 'Flat 7.5% duty · 11% eff. PPN · PPh & BMT excluded',
    heroSubCnSpecial: 'PMK 4/2025 special rate · 5% CN PPh · BMT excluded',
    heroSubCnBooks: 'Books HS 4901–4904 · 0% duty · PPh excluded',
    heroSubPib: 'MFN/FTA duty · PMK 51/2025 PPh Art. 22',
    errNegativeOrFormat: 'Enter a valid non-negative number (max 2 decimals, no thousands separators).',
    errDeemedIns: 'When using Deemed 0.5% CFR Insurance, Documented Insurance must be 0.00.',
    errPpnbmCategory: 'Full 12% PPnBM Luxury PPN (PMK 15/2023) applies only to General Goods (not watches, bags, footwear, textiles, cosmetics, bicycles, or books).',
    errOutOfWindow: 'Evaluation date is outside the active 2026 statutory window (2026-01-01 to 2026-12-31).',
    errHashInvalid: 'Scenario link is invalid or corrupted. Saved data is preserved; active values kept.',
    toastCopied: 'Summary copied to clipboard.',
    toastShared: 'Link shared / copied.',
    toastReset: 'Inputs reset to defaults.',
    toastUndo: 'Undo',
    toastSavedOn: 'Local saving enabled.',
    toastSavedOff: 'Local saving disabled.',
    toastCleared: 'Saved data cleared.',
    toastStorageError: 'Local storage unavailable or full.',
    author: "TaiOne sounds like Taiwan. If these little tools make your day a bit easier, I hope they’ll bring Taiwan a little closer to your heart.",
    shareApp: "Share this app"
  }
};

function matchLanguage(code) {
  if (!code || typeof code !== 'string') return null;
  const lc = code.toLowerCase();
  if (lc === 'id' || lc.startsWith('id-') || lc === 'in' || lc.startsWith('in-')) return 'id';
  if (lc === 'en' || lc.startsWith('en-')) return 'en';
  return null;
}

function detectLanguage(list) {
  for (const item of list || []) {
    const m = matchLanguage(item);
    if (m) return m;
  }
  return 'id';
}

function t(lang, key) {
  const dict = messages[lang] || messages.id || {};
  return Object.hasOwn(dict, key) ? dict[key] : '';
}


/* taione-brand-footer */
;(function(){
  var _b = {"en":{"author":"TaiOne sounds like Taiwan. If these little tools make your day a bit easier, I hope they’ll bring Taiwan a little closer to your heart.","moreApps":"More apps by TaiOne ↗","feedback":"Report issue / suggestion / wish"},"zh-TW":{"author":"TaiOne，諧音「臺灣」。希望你喜歡這些小工具，也因此多喜歡臺灣一點。","moreApps":"查看 TaiOne 的其他應用程式 ↗","feedback":"回報問題／建議／敲碗"},"zh-CN":{"author":"TaiOne，谐音“台湾”。希望你喜欢这些小工具，也因此多喜欢台湾一点。","moreApps":"查看 TaiOne 的其他应用 ↗","feedback":"反馈问题／建议／许愿"},"ja":{"author":"TaiOne は「台湾」と響きが似ています。この小さなツールを気に入って、台湾のことも少し好きになってくれたらうれしいです。","moreApps":"TaiOne の他のアプリを見る ↗","feedback":"不具合報告・ご提案・リクエスト"},"ko":{"author":"TaiOne은 대만의 영어 이름인 Taiwan과 발음이 비슷해요. 이 작은 도구들이 마음에 드셨다면 대만도 조금 더 좋아해 주시면 좋겠어요.","moreApps":"TaiOne의 다른 앱 보기 ↗","feedback":"문제 신고 / 제안 / 새 앱 요청"},"es":{"author":"TaiOne suena a Taiwán. Si te gustan estas pequeñas herramientas, espero que también le tomes un poco más de cariño a Taiwán.","moreApps":"Más apps de TaiOne ↗","feedback":"Reportar problema / sugerencia / idea"},"pt":{"author":"TaiOne soa como Taiwan. Se você gostar destas pequenas ferramentas, espero que goste um pouquinho mais de Taiwan também.","moreApps":"Mais apps de TaiOne ↗","feedback":"Relatar problema / sugestão / ideia"},"fr":{"author":"TaiOne se prononce presque comme Taïwan. Si ces petits outils vous plaisent, j’espère qu’ils vous feront aimer Taïwan un peu plus.","moreApps":"Plus d’apps de TaiOne ↗","feedback":"Signaler un bug / suggestion / idée"},"de":{"author":"TaiOne klingt wie Taiwan. Wenn dir diese kleinen Helfer gefallen, hoffe ich, dass dir auch Taiwan ein wenig mehr ans Herz wächst.","moreApps":"Weitere Apps von TaiOne ↗","feedback":"Problem melden / Vorschlag / Wunsch"},"it":{"author":"TaiOne suona come Taiwan. Se questi piccoli strumenti ti piacciono, spero che ti facciano amare un po’ di più anche Taiwan.","moreApps":"Altre app di TaiOne ↗","feedback":"Segnala problema / suggerimento / idea"},"ru":{"author":"TaiOne созвучно слову «Тайвань». Надеюсь, если вам понравятся эти маленькие инструменты, Тайвань тоже станет вам чуточку ближе.","moreApps":"Другие приложения TaiOne ↗","feedback":"Сообщить о проблеме / идея / пожелание"},"tr":{"author":"TaiOne, Tayvan gibi okunuyor. Umarım bu küçük araçları beğenir ve Tayvan’ı da biraz daha seversiniz.","moreApps":"TaiOne’un diğer uygulamaları ↗","feedback":"Sorun bildir / öneri / yeni uygulama isteği"},"ar":{"author":"يُشبه نطق TaiOne اسم تايوان. إذا أعجبتك هذه الأدوات الصغيرة، فأتمنى أن تحبّ تايوان أكثر قليلًا أيضًا.","moreApps":"المزيد من تطبيقات TaiOne ↗","feedback":"الإبلاغ عن مشكلة / اقتراح / أمنية"},"hi":{"author":"TaiOne सुनने में ताइवान जैसा लगता है। उम्मीद है कि अगर आपको ये छोटे-छोटे टूल पसंद आएँ, तो ताइवान भी थोड़ा और प्यारा लगेगा।","moreApps":"TaiOne के अन्य ऐप ↗","feedback":"समस्या रिपोर्ट / सुझाव / नए ऐप का अनुरोध"},"bn":{"author":"TaiOne নামটি শুনতে তাইওয়ানের মতো। আশা করি এই ছোট ছোট টুলগুলো আপনার ভালো লাগলে তাইওয়ানকেও আরেকটু বেশি ভালো লাগবে।","moreApps":"TaiOne-এর অন্যান্য অ্যাপ ↗","feedback":"সমস্যা জানান / পরামর্শ / নতুন অ্যাপের অনুরোধ"},"id":{"author":"TaiOne terdengar seperti Taiwan. Jika Anda menyukai alat-alat kecil ini, semoga Anda juga makin menyukai Taiwan.","moreApps":"Aplikasi TaiOne lainnya ↗","feedback":"Laporkan masalah / saran / ide aplikasi"},"vi":{"author":"TaiOne nghe gần giống Taiwan, tên tiếng Anh của Đài Loan. Nếu bạn thích những công cụ nhỏ này, hy vọng bạn cũng sẽ yêu Đài Loan thêm một chút.","moreApps":"Ứng dụng khác của TaiOne ↗","feedback":"Báo lỗi / góp ý / đề xuất ứng dụng"},"th":{"author":"TaiOne ออกเสียงคล้ายกับคำว่าไต้หวัน ถ้าคุณชอบเครื่องมือเล็ก ๆ เหล่านี้ ก็หวังว่าคุณจะชอบไต้หวันมากขึ้นอีกนิดด้วย","moreApps":"แอปอื่น ๆ ของ TaiOne ↗","feedback":"แจ้งปัญหา / ข้อเสนอแนะ / ขอแอปใหม่"}};
  if (typeof messages === 'object' && messages) {
    for (var _k in messages) {
      if (!Object.prototype.hasOwnProperty.call(messages, _k)) continue;
      var _src = _b[_k] || _b[_k.split('-')[0]] || _b.en;
      var _o = messages[_k];
      if (!_o || typeof _o !== 'object') continue;
      var _add = {};
      if (!_o.author) _add.author = _src.author;
      if (!_o.moreApps) _add.moreApps = _src.moreApps;
      if (!_o.feedback) _add.feedback = _src.feedback;
      if (Object.keys(_add).length) {
        if (Object.isExtensible(_o)) Object.assign(_o, _add);
        else if (Object.isExtensible(messages)) messages[_k] = Object.freeze(Object.assign({}, _o, _add));
      }
    }
  }
})();


/* taione-share-result-i18n */
;(function(){
  var _sr = {"en":{"shareResult":"Share Result","shareCopied":"Result & link copied"},"zh-TW":{"shareResult":"分享結果","shareCopied":"已複製試算結果與連結"},"zh-HK":{"shareResult":"分享結果","shareCopied":"已複製試算結果與連結"},"zh-CN":{"shareResult":"分享结果","shareCopied":"已复制试算结果与链接"},"ja":{"shareResult":"結果を共有","shareCopied":"試算結果とリンクをコピーしました"},"ko":{"shareResult":"결과 공유","shareCopied":"계산 결과와 링크를 복사했습니다"},"de":{"shareResult":"Ergebnis teilen","shareCopied":"Ergebnis & Link kopiert"},"fr":{"shareResult":"Partager le résultat","shareCopied":"Résultat et lien copiés"},"es":{"shareResult":"Compartir resultado","shareCopied":"Resultado y enlace copiados"},"pt":{"shareResult":"Compartilhar resultado","shareCopied":"Resultado e link copiados"},"it":{"shareResult":"Condividi risultato","shareCopied":"Risultato e link copiati"},"nl":{"shareResult":"Resultaat delen","shareCopied":"Resultaat en link gekopieerd"},"sv":{"shareResult":"Dela resultat","shareCopied":"Resultat och länk kopierade"},"da":{"shareResult":"Del resultat","shareCopied":"Resultat og link kopieret"},"nb":{"shareResult":"Del resultat","shareCopied":"Resultat og lenke kopiert"},"no":{"shareResult":"Del resultat","shareCopied":"Resultat og lenke kopiert"},"pl":{"shareResult":"Udostępnij wynik","shareCopied":"Skopiowano wynik i link"},"ar":{"shareResult":"مشاركة النتيجة","shareCopied":"تم نسخ النتيجة والرابط"},"hi":{"shareResult":"परिणाम साझा करें","shareCopied":"परिणाम और लिंक कॉपी किए गए"},"id":{"shareResult":"Bagikan Hasil","shareCopied":"Hasil & tautan disalin"},"ms":{"shareResult":"Kongsi Hasil","shareCopied":"Hasil & pautan disalin"},"th":{"shareResult":"แชร์ผลลัพธ์","shareCopied":"คัดลอกผลลัพธ์และลิงก์แล้ว"},"vi":{"shareResult":"Chia sẻ kết quả","shareCopied":"Đã sao chép kết quả và liên kết"},"fil":{"shareResult":"Ibahagi ang Resulta","shareCopied":"Nakopya ang resulta at link"},"ru":{"shareResult":"Поделиться","shareCopied":"Результат и ссылка скопированы"},"tr":{"shareResult":"Sonucu Paylaş","shareCopied":"Sonuç ve bağlantı kopyalandı"},"bn":{"shareResult":"ফলাফল শেয়ার করুন","shareCopied":"ফলাফল ও লিঙ্ক কপি হয়েছে"}};
  if (typeof messages === 'object' && messages) {
    for (var _k in messages) {
      if (!Object.prototype.hasOwnProperty.call(messages, _k)) continue;
      var _src = _sr[_k] || _sr[_k.split('-')[0]] || _sr.en;
      var _o = messages[_k];
      if (!_o || typeof _o !== 'object') continue;
      var _add = {};
      if (!_o.shareResult) _add.shareResult = _src.shareResult;
      if (!_o.shareCopied) _add.shareCopied = _src.shareCopied;
      if (Object.keys(_add).length) {
        if (Object.isExtensible(_o)) Object.assign(_o, _add);
        else if (Object.isExtensible(messages)) messages[_k] = Object.freeze(Object.assign({}, _o, _add));
      }
    }
  }
})();
if (typeof module !== 'undefined') module.exports = { messages, matchLanguage, detectLanguage, t };
