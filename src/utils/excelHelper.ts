import * as XLSX from 'xlsx';
import { PenanggungJawab, Indikator, PuskesmasInfo, KategoriProgram, PeriodeType } from '../types';

export const exportSakipToExcel = (
  pjList: PenanggungJawab[],
  indikatorList: Indikator[],
  info: PuskesmasInfo
): void => {
  const wb = XLSX.utils.book_new();

  // 1. Sheet Ringkasan
  const totalIndikator = indikatorList.length;
  const sudahUpload = indikatorList.filter(i => i.statusUpload === 'sudah_upload').length;
  const belumUpload = totalIndikator - sudahUpload;
  const persenUpload = totalIndikator > 0 ? Math.round((sudahUpload / totalIndikator) * 100) : 0;

  const ringkasanData = [
    ['LAPORAN AKUNTABILITAS KINERJA INSTANSI PEMERINTAH (e-SAKIP)'],
    [info.namaPuskesmas.toUpperCase()],
    [`Alamat: ${info.alamat}`],
    [`Tahun Anggaran: ${info.tahunAnggaran} | Periode Aktif: ${info.periodeAktif}`],
    [`Kepala Puskesmas: ${info.kepalaPuskesmas} (NIP: ${info.nipKapus})`],
    [`Tanggal Export: ${new Date().toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' })}`],
    [],
    ['RINGKASAN PROGRES PELAPORAN e-SAKIP'],
    ['Parameter', 'Nilai'],
    ['Total Penanggung Jawab (PJ)', pjList.length],
    ['Total Indikator Kinerja', totalIndikator],
    ['Indikator Sudah Upload Bukti', sudahUpload],
    ['Indikator Belum Upload Bukti', belumUpload],
    ['Persentase Kelengkapan Bukti (%)', `${persenUpload}%`]
  ];

  const wsRingkasan = XLSX.utils.aoa_to_sheet(ringkasanData);
  XLSX.utils.book_append_sheet(wb, wsRingkasan, 'Ringkasan');

  // 2. Sheet Rekap Per PJ
  const rekapPjRows = [
    ['No', 'Nama Penanggung Jawab', 'NIP', 'Jabatan / Unit', 'Kategori Program', 'Total Indikator', 'Sudah Upload', 'Belum Upload', 'Progres (%)', 'Status']
  ];

  pjList.forEach((pj, idx) => {
    const pjIndikators = indikatorList.filter(i => i.pjId === pj.id);
    const uploaded = pjIndikators.filter(i => i.statusUpload === 'sudah_upload').length;
    const pending = pjIndikators.length - uploaded;
    const pct = pjIndikators.length > 0 ? Math.round((uploaded / pjIndikators.length) * 100) : 0;
    const statusText = pct === 100 ? 'Lengkap (100%)' : pct > 0 ? 'Sebagian' : 'Belum Mulai';

    rekapPjRows.push([
      (idx + 1).toString(),
      pj.nama,
      pj.nip || '-',
      pj.jabatan,
      pj.kategori,
      pjIndikators.length.toString(),
      uploaded.toString(),
      pending.toString(),
      `${pct}%`,
      statusText
    ]);
  });

  const wsRekapPj = XLSX.utils.aoa_to_sheet(rekapPjRows);
  XLSX.utils.book_append_sheet(wb, wsRekapPj, 'Rekap Progres PJ');

  // 3. Sheet Matriks Detail Indikator
  const detailRows = [
    [
      'No',
      'Kode Indikator',
      'Penanggung Jawab',
      'Kategori',
      'Sasaran Strategis',
      'Indikator Kinerja',
      'Periode',
      'Target',
      'Satuan',
      'Realisasi',
      'Capaian (%)',
      'Status Upload',
      'Nama File Bukti / Tautan',
      'Tanggal Upload',
      'Catatan / Keterangan PJ',
      'Analisis Hambatan',
      'Rencana Tindak Lanjut (RTL)'
    ]
  ];

  indikatorList.forEach((ind, idx) => {
    const pj = pjList.find(p => p.id === ind.pjId);
    let capaianPct = '-';
    if (typeof ind.realisasi === 'number' && ind.target > 0) {
      capaianPct = `${((ind.realisasi / ind.target) * 100).toFixed(1)}%`;
    }

    const fileOrLink = ind.buktiDukung?.namaFile || ind.buktiDukung?.linkDrive || '-';
    const tglUpload = ind.buktiDukung?.tanggalUpload 
      ? new Date(ind.buktiDukung.tanggalUpload).toLocaleDateString('id-ID') 
      : '-';

    detailRows.push([
      (idx + 1).toString(),
      ind.kodeIndikator,
      pj ? pj.nama : ind.pjId,
      ind.kategori,
      ind.sasaranStrategis,
      ind.namaIndikator,
      ind.periode,
      ind.target.toString(),
      ind.satuan,
      ind.realisasi !== undefined ? ind.realisasi.toString() : '-',
      capaianPct,
      ind.statusUpload === 'sudah_upload' ? 'Sudah Upload' : 'Belum Upload',
      fileOrLink,
      tglUpload,
      ind.buktiDukung?.catatan || '-',
      ind.buktiDukung?.analisisHambatan || '-',
      ind.buktiDukung?.rencanaTindakLanjut || '-'
    ]);
  });

  const wsDetail = XLSX.utils.aoa_to_sheet(detailRows);
  XLSX.utils.book_append_sheet(wb, wsDetail, 'Matriks Indikator SAKIP');

  // Trigger download
  const cleanPuskesmasName = info.namaPuskesmas.replace(/[^a-zA-Z0-9]/g, '_');
  const fileName = `Laporan_eSAKIP_${cleanPuskesmasName}_${info.periodeAktif}_${info.tahunAnggaran}.xlsx`;
  XLSX.writeFile(wb, fileName);
};

export const downloadExcelTemplate = (): void => {
  const wb = XLSX.utils.book_new();

  const templateRows = [
    [
      'Kode Indikator',
      'Nama Penanggung Jawab',
      'NIP PJ (Opsional)',
      'Jabatan / Unit PJ',
      'Kategori (UKM Esensial/UKM Pengembangan/UKP & Farmasi/Tata Usaha & Manajemen/Mutu & Keselamatan/Program Prioritas Nasional)',
      'Sasaran Strategis',
      'Nama Indikator Kinerja',
      'Target',
      'Satuan',
      'Periode (TW1/TW2/TW3/TW4/Tahunan)',
      'Realisasi (Opsional)',
      'Status Upload (belum_upload/sudah_upload)',
      'Nama File / Keterangan Bukti'
    ],
    [
      'IND-CONTOH-01',
      'Ns. Siti Rahmawati, S.Kep',
      '19850212 201001 2 015',
      'PJ Promosi Kesehatan',
      'UKM Esensial',
      'Meningkatnya Kemandirian Masyarakat Hidup Bersih dan Sehat',
      'Persentase Rumah Tangga Ber-Perilaku Hidup Bersih dan Sehat (PHBS)',
      '85',
      '%',
      'TW2',
      '87.5',
      'sudah_upload',
      'Laporan_Rekapitulasi_PHBS_RT_TW2.pdf'
    ],
    [
      'IND-CONTOH-02',
      'Bambang Sudarsono, S.Tr.Kes',
      '19880719 201202 1 004',
      'PJ Kesehatan Lingkungan',
      'UKM Esensial',
      'Meningkatnya Kualitas Lingkungan Sehat',
      'Persentase Sarana Air Minum Memenuhi Syarat',
      '95',
      '%',
      'TW2',
      '',
      'belum_upload',
      ''
    ]
  ];

  const ws = XLSX.utils.aoa_to_sheet(templateRows);
  XLSX.utils.book_append_sheet(wb, ws, 'Template Indikator SAKIP');
  XLSX.writeFile(wb, 'Template_Data_Indikator_eSAKIP_Puskesmas.xlsx');
};

export const parseExcelIndikator = async (
  file: File
): Promise<{ pjList: PenanggungJawab[]; indikatorList: Indikator[]; count: number }> => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();

    reader.onload = (e) => {
      try {
        const data = new Uint8Array(e.target?.result as ArrayBuffer);
        const workbook = XLSX.read(data, { type: 'array' });

        const firstSheetName = workbook.SheetNames[0];
        const worksheet = workbook.Sheets[firstSheetName];
        const rows: any[] = XLSX.utils.sheet_to_json(worksheet, { header: 1, defval: '' });

        if (!rows || rows.length < 2) {
          throw new Error('File Excel kosong atau tidak memiliki baris data!');
        }

        // Detect header index
        let headerRowIndex = 0;
        let headers: string[] = [];
        for (let i = 0; i < Math.min(rows.length, 10); i++) {
          const rowStr = rows[i].map((c: any) => String(c).toLowerCase().trim());
          if (
            rowStr.some((c: string) => c.includes('indikator') || c.includes('target') || c.includes('pj') || c.includes('kode'))
          ) {
            headerRowIndex = i;
            headers = rowStr;
            break;
          }
        }

        if (headers.length === 0) {
          headers = rows[0].map((c: any) => String(c).toLowerCase().trim());
        }

        // Map column indices
        const getIdx = (keys: string[]) => {
          return headers.findIndex(h => keys.some(k => h.includes(k)));
        };

        const idxKode = getIdx(['kode', 'id indikator', 'no indikator']);
        const idxPj = getIdx(['nama pj', 'penanggung jawab', 'pj', 'nama petugas']);
        const idxNip = getIdx(['nip']);
        const idxJabatan = getIdx(['jabatan', 'unit', 'ruang']);
        const idxKategori = getIdx(['kategori', 'program', 'bidang']);
        const idxSasaran = getIdx(['sasaran', 'tujuan']);
        const idxNamaIndikator = getIdx(['nama indikator', 'indikator kinerja', 'indikator', 'nama kegiatan']);
        const idxTarget = getIdx(['target', 'sasaran angka', 'target capaian']);
        const idxSatuan = getIdx(['satuan', 'unit satuan']);
        const idxPeriode = getIdx(['periode', 'triwulan', 'tw']);
        const idxRealisasi = getIdx(['realisasi', 'capaian angka']);
        const idxStatus = getIdx(['status', 'status upload', 'sudah upload']);
        const idxFile = getIdx(['bukti', 'file', 'keterangan bukti', 'dokumen']);

        const createdPjMap = new Map<string, PenanggungJawab>();
        const parsedIndikators: Indikator[] = [];

        const validCategories: KategoriProgram[] = [
          'UKM Esensial',
          'UKM Pengembangan',
          'UKP & Farmasi',
          'Tata Usaha & Manajemen',
          'Mutu & Keselamatan',
          'Program Prioritas Nasional'
        ];

        let itemCounter = 1;

        for (let r = headerRowIndex + 1; r < rows.length; r++) {
          const row = rows[r];
          if (!row || row.length === 0 || row.every((c: any) => !c || String(c).trim() === '')) {
            continue;
          }

          const rawNamaInd = idxNamaIndikator !== -1 ? String(row[idxNamaIndikator] || '').trim() : '';
          if (!rawNamaInd) continue;

          const rawPjName = idxPj !== -1 && row[idxPj] ? String(row[idxPj]).trim() : 'Penanggung Jawab Umum';
          const rawNip = idxNip !== -1 && row[idxNip] ? String(row[idxNip]).trim() : '';
          const rawJabatan = idxJabatan !== -1 && row[idxJabatan] ? String(row[idxJabatan]).trim() : 'PJ Program';
          
          let rawKategori: KategoriProgram = 'UKM Esensial';
          if (idxKategori !== -1 && row[idxKategori]) {
            const catStr = String(row[idxKategori]).trim();
            const matched = validCategories.find(c => c.toLowerCase() === catStr.toLowerCase());
            if (matched) rawKategori = matched;
          }

          // Generate or find PJ
          const pjKey = rawPjName.toLowerCase();
          if (!createdPjMap.has(pjKey)) {
            const colors = [
              'from-emerald-500 to-teal-700',
              'from-cyan-500 to-blue-700',
              'from-pink-500 to-rose-700',
              'from-amber-500 to-orange-700',
              'from-indigo-500 to-violet-700',
              'from-purple-500 to-fuchsia-700',
              'from-blue-600 to-indigo-800'
            ];
            const color = colors[createdPjMap.size % colors.length];
            const pjId = `pj-custom-${createdPjMap.size + 1}`;
            createdPjMap.set(pjKey, {
              id: pjId,
              nama: rawPjName,
              nip: rawNip,
              jabatan: rawJabatan,
              unitKerja: rawJabatan,
              kategori: rawKategori,
              avatarColor: color,
              urutan: createdPjMap.size + 1
            });
          }

          const pj = createdPjMap.get(pjKey)!;

          const kode = idxKode !== -1 && row[idxKode] ? String(row[idxKode]).trim() : `IND-${String(itemCounter).padStart(3, '0')}`;
          const sasaran = idxSasaran !== -1 && row[idxSasaran] ? String(row[idxSasaran]).trim() : 'Peningkatan Mutu Kinerja Layanan Kesehatan';
          
          const rawTarget = idxTarget !== -1 && row[idxTarget] ? parseFloat(String(row[idxTarget]).replace(/[^0-9.-]/g, '')) : 100;
          const target = isNaN(rawTarget) ? 100 : rawTarget;
          
          const satuan = idxSatuan !== -1 && row[idxSatuan] ? String(row[idxSatuan]).trim() : '%';
          
          let periode: PeriodeType = 'TW2';
          if (idxPeriode !== -1 && row[idxPeriode]) {
            const p = String(row[idxPeriode]).toUpperCase().trim();
            if (p.includes('TW1') || p === '1') periode = 'TW1';
            else if (p.includes('TW2') || p === '2') periode = 'TW2';
            else if (p.includes('TW3') || p === '3') periode = 'TW3';
            else if (p.includes('TW4') || p === '4') periode = 'TW4';
            else if (p.includes('TAHUN')) periode = 'Tahunan';
          }

          let realisasi: number | undefined = undefined;
          if (idxRealisasi !== -1 && row[idxRealisasi] !== undefined && String(row[idxRealisasi]).trim() !== '') {
            const num = parseFloat(String(row[idxRealisasi]).replace(/[^0-9.-]/g, ''));
            if (!isNaN(num)) realisasi = num;
          }

          let statusUpload: 'belum_upload' | 'sudah_upload' = 'belum_upload';
          if (idxStatus !== -1 && row[idxStatus]) {
            const st = String(row[idxStatus]).toLowerCase().trim();
            if (st.includes('sudah') || st.includes('upload') || st.includes('lengkap') || st === '1' || st === 'true') {
              statusUpload = 'sudah_upload';
            }
          }

          const fileName = idxFile !== -1 && row[idxFile] ? String(row[idxFile]).trim() : '';

          parsedIndikators.push({
            id: `ind-parsed-${Date.now()}-${itemCounter}`,
            pjId: pj.id,
            kodeIndikator: kode,
            sasaranStrategis: sasaran,
            namaIndikator: rawNamaInd,
            target,
            satuan,
            realisasi,
            periode,
            kategori: rawKategori,
            statusUpload,
            buktiDukung: statusUpload === 'sudah_upload' ? {
              id: `buk-parsed-${Date.now()}-${itemCounter}`,
              namaFile: fileName || `Bukti_Dukung_${kode}.pdf`,
              tanggalUpload: new Date().toISOString(),
              catatan: 'Data diimpor dari file Excel'
            } : undefined
          });

          itemCounter++;
        }

        if (parsedIndikators.length === 0) {
          throw new Error('Tidak ditemukan baris indikator valid pada file Excel.');
        }

        resolve({
          pjList: Array.from(createdPjMap.values()),
          indikatorList: parsedIndikators,
          count: parsedIndikators.length
        });
      } catch (err: any) {
        reject(new Error(err.message || 'Gagal membaca file Excel. Pastikan format sesuai.'));
      }
    };

    reader.onerror = () => reject(new Error('Gagal membaca file'));
    reader.readAsArrayBuffer(file);
  });
};

// ==================== KHUSUS DATA MASTER INDIKATOR ====================

/**
 * Export Daftar Master Indikator ke Excel (.xlsx)
 */
export const exportIndikatorListToExcel = (
  indikatorList: Indikator[],
  pjList: PenanggungJawab[],
  info: PuskesmasInfo,
  filterContext?: { search?: string; pjName?: string; kategori?: string; status?: string }
): void => {
  const wb = XLSX.utils.book_new();

  const totalIndikator = indikatorList.length;
  const sudahUpload = indikatorList.filter(i => i.statusUpload === 'sudah_upload').length;
  const belumUpload = totalIndikator - sudahUpload;
  const verified = indikatorList.filter(i => i.diverifikasiKapus).length;

  // Sheet 1: Master Indikator
  const rows = [
    ['MASTER DATA INDIKATOR KINERJA e-SAKIP'],
    [info.namaPuskesmas.toUpperCase()],
    [`Tahun Anggaran: ${info.tahunAnggaran} | Periode Aktif: ${info.periodeAktif} | Kepala Puskesmas: ${info.kepalaPuskesmas}`],
    [`Tanggal Ekspor: ${new Date().toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' })}`],
    filterContext && (filterContext.search || filterContext.pjName || filterContext.kategori || filterContext.status)
      ? [`Filter Diterapkan: ${[
          filterContext.search ? `Cari="${filterContext.search}"` : '',
          filterContext.pjName ? `PJ="${filterContext.pjName}"` : '',
          filterContext.kategori ? `Kategori="${filterContext.kategori}"` : '',
          filterContext.status ? `Status="${filterContext.status}"` : ''
        ].filter(Boolean).join(' | ')}`]
      : [],
    [],
    [
      'No',
      'Kode Indikator',
      'Nama Indikator Kinerja',
      'Sasaran Strategis',
      'Penanggung Jawab (PJ)',
      'NIP PJ',
      'Jabatan / Unit PJ',
      'Kategori Klaster',
      'Periode',
      'Target',
      'Satuan',
      'Realisasi',
      'Capaian (%)',
      'Status Upload',
      'Diverifikasi Kapus',
      'Bukti Dukung (File / Link)',
      'Tanggal Upload',
      'Catatan / Keterangan PJ',
      'Analisis Hambatan',
      'Rencana Tindak Lanjut'
    ]
  ].filter(r => r.length > 0);

  indikatorList.forEach((ind, idx) => {
    const pj = pjList.find(p => p.id === ind.pjId);
    let capaianPct = '-';
    if (typeof ind.realisasi === 'number' && ind.target > 0) {
      capaianPct = `${((ind.realisasi / ind.target) * 100).toFixed(1)}%`;
    }

    const fileOrLink = ind.buktiDukung?.namaFile || ind.buktiDukung?.linkDrive || '-';
    const tglUpload = ind.buktiDukung?.tanggalUpload
      ? new Date(ind.buktiDukung.tanggalUpload).toLocaleDateString('id-ID')
      : '-';

    rows.push([
      (idx + 1).toString(),
      ind.kodeIndikator,
      ind.namaIndikator,
      ind.sasaranStrategis,
      pj ? pj.nama : ind.pjId,
      pj?.nip || '-',
      pj?.jabatan || '-',
      ind.kategori,
      ind.periode,
      ind.target.toString(),
      ind.satuan,
      ind.realisasi !== undefined ? ind.realisasi.toString() : '-',
      capaianPct,
      ind.statusUpload === 'sudah_upload' ? 'Sudah Upload' : 'Belum Upload',
      ind.diverifikasiKapus ? 'Sudah Diverifikasi' : 'Belum Diverifikasi',
      fileOrLink,
      tglUpload,
      ind.buktiDukung?.catatan || '-',
      ind.buktiDukung?.analisisHambatan || '-',
      ind.buktiDukung?.rencanaTindakLanjut || '-'
    ]);
  });

  const ws = XLSX.utils.aoa_to_sheet(rows);
  XLSX.utils.book_append_sheet(wb, ws, 'Master Indikator');

  // Sheet 2: Ringkasan Status
  const summaryRows = [
    ['RINGKASAN STATISTIK MASTER INDIKATOR'],
    ['Parameter', 'Jumlah'],
    ['Total Indikator', totalIndikator],
    ['Sudah Upload Bukti', sudahUpload],
    ['Belum Upload Bukti', belumUpload],
    ['Persentase Upload', totalIndikator > 0 ? `${Math.round((sudahUpload / totalIndikator) * 100)}%` : '0%'],
    ['Diverifikasi Kepala Puskesmas', verified]
  ];
  const wsSummary = XLSX.utils.aoa_to_sheet(summaryRows);
  XLSX.utils.book_append_sheet(wb, wsSummary, 'Ringkasan');

  const cleanName = info.namaPuskesmas.replace(/[^a-zA-Z0-9]/g, '_');
  XLSX.writeFile(wb, `Master_Indikator_eSAKIP_${cleanName}_${info.periodeAktif}_${info.tahunAnggaran}.xlsx`);
};

/**
 * Unduh Format Template Excel untuk Master Indikator
 */
export const downloadIndikatorExcelTemplate = (): void => {
  const wb = XLSX.utils.book_new();

  const templateRows = [
    [
      'Kode Indikator (Wajib)',
      'Nama Indikator Kinerja (Wajib)',
      'Sasaran Strategis (Wajib)',
      'Nama Penanggung Jawab (PJ) (Wajib)',
      'Kategori Klaster (UKM Esensial/UKM Pengembangan/UKP & Farmasi/Tata Usaha & Manajemen/Mutu & Keselamatan/Program Prioritas Nasional)',
      'Target (Angka Wajib)',
      'Satuan (Wajib: %, Orang, Dokumen, Kasus, dll)',
      'Periode (TW1/TW2/TW3/TW4/Tahunan)',
      'Realisasi (Angka Opsional)',
      'Status Upload (belum_upload/sudah_upload)'
    ],
    [
      'IND-001',
      'Persentase Ibu Hamil Mendapatkan Pelayanan Antenatal Care (K4)',
      'Meningkatnya Akses dan Kualitas Pelayanan Kesehatan Ibu dan Anak',
      'dr. Maya Indrawati, Sp.A',
      'Program Prioritas Nasional',
      '100',
      '%',
      'TW2',
      '95',
      'belum_upload'
    ],
    [
      'IND-002',
      'Persentase Balita Ditimbang Berat Badannya (D/S)',
      'Meningkatnya Status Gizi Masyarakat dan Pencegahan Stunting',
      'Ns. Siti Rahmawati, S.Kep',
      'UKM Esensial',
      '90',
      '%',
      'TW2',
      '92.3',
      'sudah_upload'
    ],
    [
      'IND-003',
      'Persentase Sarana Air Minum yang Memenuhi Syarat Kualitas Air',
      'Meningkatnya Kualitas Kesehatan Lingkungan dan Sanitasi',
      'Bambang Sudarsono, S.Tr.Kes',
      'UKM Esensial',
      '85',
      '%',
      'TW2',
      '',
      'belum_upload'
    ],
    [
      'IND-004',
      'Kepuasan Pasien Rawat Jalan di Puskesmas',
      'Terwujudnya Pelayanan Kesehatan Primer yang Prima dan Bermutu',
      'drg. Hendra Pratama',
      'UKP & Farmasi',
      '88',
      '%',
      'TW2',
      '90.5',
      'sudah_upload'
    ]
  ];

  const ws = XLSX.utils.aoa_to_sheet(templateRows);
  XLSX.utils.book_append_sheet(wb, ws, 'Template Indikator SAKIP');
  XLSX.writeFile(wb, 'Template_Import_Master_Indikator_eSAKIP.xlsx');
};

/**
 * Parsing File Excel / CSV Berisi Data Master Indikator
 */
export const parseExcelIndikatorList = async (
  file: File,
  existingPjList: PenanggungJawab[]
): Promise<{
  indikatorList: Indikator[];
  newPjsFound: Partial<PenanggungJawab>[];
  total: number;
}> => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();

    reader.onload = (e) => {
      try {
        const data = new Uint8Array(e.target?.result as ArrayBuffer);
        const workbook = XLSX.read(data, { type: 'array' });

        const firstSheetName = workbook.SheetNames[0];
        const worksheet = workbook.Sheets[firstSheetName];
        const rows: any[] = XLSX.utils.sheet_to_json(worksheet, { header: 1, defval: '' });

        if (!rows || rows.length < 2) {
          throw new Error('Berkas Excel kosong atau tidak memiliki data.');
        }

        // Cari baris header
        let headerRowIndex = 0;
        let headers: string[] = [];

        for (let i = 0; i < Math.min(rows.length, 10); i++) {
          const rowStr = rows[i].map((c: any) => String(c).toLowerCase().trim());
          if (
            rowStr.some((c: string) => c.includes('indikator') || c.includes('kode') || c.includes('target') || c.includes('sasaran'))
          ) {
            headerRowIndex = i;
            headers = rowStr;
            break;
          }
        }

        if (headers.length === 0) {
          headers = rows[0].map((c: any) => String(c).toLowerCase().trim());
        }

        const getIdx = (keys: string[]) => {
          return headers.findIndex(h => keys.some(k => h.includes(k)));
        };

        const idxKode = getIdx(['kode', 'id indikator', 'no indikator', 'kode indikator']);
        const idxNama = getIdx(['nama indikator', 'indikator kinerja', 'indikator', 'nama kegiatan']);
        const idxSasaran = getIdx(['sasaran strategis', 'sasaran', 'tujuan']);
        const idxPj = getIdx(['nama pj', 'penanggung jawab', 'pj pengampu', 'pj', 'nama petugas']);
        const idxKategori = getIdx(['kategori', 'klaster', 'program', 'bidang']);
        const idxTarget = getIdx(['target', 'sasaran angka', 'target capaian']);
        const idxSatuan = getIdx(['satuan', 'unit']);
        const idxPeriode = getIdx(['periode', 'triwulan', 'tw']);
        const idxRealisasi = getIdx(['realisasi', 'capaian']);
        const idxStatus = getIdx(['status', 'status upload', 'sudah upload']);

        const validCategories: KategoriProgram[] = [
          'UKM Esensial',
          'UKM Pengembangan',
          'UKP & Farmasi',
          'Tata Usaha & Manajemen',
          'Mutu & Keselamatan',
          'Program Prioritas Nasional'
        ];

        const defaultColors = [
          '#4A6741',
          '#2E7D32',
          '#1565C0',
          '#6A1B9A',
          '#C2185B',
          '#D84315',
          '#00838F',
          '#4E342E'
        ];

        const newPjsMap = new Map<string, Partial<PenanggungJawab>>();
        const parsedIndikators: Indikator[] = [];

        let rowCount = 0;

        for (let r = headerRowIndex + 1; r < rows.length; r++) {
          const row = rows[r];
          if (!row || row.length === 0 || row.every((c: any) => !c || String(c).trim() === '')) {
            continue;
          }

          const rawNama = idxNama !== -1 && row[idxNama] ? String(row[idxNama]).trim() : '';
          if (!rawNama || rawNama.toLowerCase().includes('contoh') || rawNama.toLowerCase().includes('wajib')) {
            if (!rawNama) continue;
          }

          rowCount++;

          const rawKode = idxKode !== -1 && row[idxKode] ? String(row[idxKode]).trim() : `IND-${String(rowCount).padStart(3, '0')}`;
          const rawSasaran = idxSasaran !== -1 && row[idxSasaran] ? String(row[idxSasaran]).trim() : 'Peningkatan Mutu Kinerja Layanan Kesehatan';
          const rawPjName = idxPj !== -1 && row[idxPj] ? String(row[idxPj]).trim() : 'PJ Program';

          // Category determination
          let rawKategori: KategoriProgram = 'UKM Esensial';
          if (idxKategori !== -1 && row[idxKategori]) {
            const catStr = String(row[idxKategori]).trim();
            const matched = validCategories.find(c => c.toLowerCase() === catStr.toLowerCase());
            if (matched) {
              rawKategori = matched;
            } else {
              if (catStr.toLowerCase().includes('pengembangan')) rawKategori = 'UKM Pengembangan';
              else if (catStr.toLowerCase().includes('ukp') || catStr.toLowerCase().includes('farmasi')) rawKategori = 'UKP & Farmasi';
              else if (catStr.toLowerCase().includes('tata usaha') || catStr.toLowerCase().includes('tu') || catStr.toLowerCase().includes('manajemen')) rawKategori = 'Tata Usaha & Manajemen';
              else if (catStr.toLowerCase().includes('mutu')) rawKategori = 'Mutu & Keselamatan';
              else if (catStr.toLowerCase().includes('prioritas') || catStr.toLowerCase().includes('nasional')) rawKategori = 'Program Prioritas Nasional';
            }
          }

          // Find or create PJ match
          let matchedPjId = '';
          const foundExistingPj = existingPjList.find(p =>
            p.id.toLowerCase() === rawPjName.toLowerCase() ||
            p.nama.toLowerCase().trim() === rawPjName.toLowerCase().trim() ||
            p.nama.toLowerCase().includes(rawPjName.toLowerCase()) ||
            rawPjName.toLowerCase().includes(p.nama.toLowerCase())
          );

          if (foundExistingPj) {
            matchedPjId = foundExistingPj.id;
          } else {
            // Check if already in newPjsMap
            const pjKey = rawPjName.toLowerCase().trim();
            if (newPjsMap.has(pjKey)) {
              matchedPjId = newPjsMap.get(pjKey)!.id!;
            } else {
              const newId = `pj-auto-${Date.now()}-${newPjsMap.size + 1}`;
              const newPj: Partial<PenanggungJawab> = {
                id: newId,
                nama: rawPjName,
                jabatan: `PJ ${rawKategori}`,
                unitKerja: rawKategori,
                kategori: rawKategori,
                avatarColor: defaultColors[(existingPjList.length + newPjsMap.size) % defaultColors.length]
              };
              newPjsMap.set(pjKey, newPj);
              matchedPjId = newId;
            }
          }

          // Target
          const rawTarget = idxTarget !== -1 && row[idxTarget] ? parseFloat(String(row[idxTarget]).replace(/[^0-9.-]/g, '')) : 100;
          const target = isNaN(rawTarget) ? 100 : rawTarget;

          // Satuan
          const satuan = idxSatuan !== -1 && row[idxSatuan] ? String(row[idxSatuan]).trim() : '%';

          // Periode
          let periode: PeriodeType = 'TW2';
          if (idxPeriode !== -1 && row[idxPeriode]) {
            const p = String(row[idxPeriode]).toUpperCase().trim();
            if (p.includes('TW1') || p === '1') periode = 'TW1';
            else if (p.includes('TW2') || p === '2') periode = 'TW2';
            else if (p.includes('TW3') || p === '3') periode = 'TW3';
            else if (p.includes('TW4') || p === '4') periode = 'TW4';
            else if (p.includes('TAHUN')) periode = 'Tahunan';
          }

          // Realisasi
          let realisasi: number | undefined = undefined;
          if (idxRealisasi !== -1 && row[idxRealisasi] !== undefined && String(row[idxRealisasi]).trim() !== '') {
            const num = parseFloat(String(row[idxRealisasi]).replace(/[^0-9.-]/g, ''));
            if (!isNaN(num)) realisasi = num;
          }

          // Status Upload
          let statusUpload: 'belum_upload' | 'sudah_upload' = 'belum_upload';
          if (idxStatus !== -1 && row[idxStatus]) {
            const st = String(row[idxStatus]).toLowerCase().trim();
            if (st.includes('sudah') || st.includes('upload') || st.includes('lengkap') || st === '1' || st === 'true') {
              statusUpload = 'sudah_upload';
            }
          }

          parsedIndikators.push({
            id: `ind-imp-${Date.now()}-${rowCount}`,
            pjId: matchedPjId,
            kodeIndikator: rawKode,
            namaIndikator: rawNama,
            sasaranStrategis: rawSasaran,
            target,
            satuan,
            periode,
            realisasi,
            kategori: rawKategori,
            statusUpload,
            diverifikasiKapus: false,
            buktiDukung: statusUpload === 'sudah_upload' ? {
              id: `buk-imp-${Date.now()}-${rowCount}`,
              namaFile: `Bukti_Dukung_${rawKode}.pdf`,
              tanggalUpload: new Date().toISOString(),
              catatan: 'Diimpor dari file Excel'
            } : undefined
          });
        }

        if (parsedIndikators.length === 0) {
          throw new Error('Tidak ada data indikator valid yang dapat diproses dari berkas.');
        }

        resolve({
          indikatorList: parsedIndikators,
          newPjsFound: Array.from(newPjsMap.values()),
          total: parsedIndikators.length
        });
      } catch (err: any) {
        reject(new Error(err.message || 'Gagal memproses berkas Excel Indikator. Pastikan format sesuai template.'));
      }
    };

    reader.onerror = () => reject(new Error('Gagal membaca berkas'));
    reader.readAsArrayBuffer(file);
  });
};


/**
 * Export Daftar Penanggung Jawab (PJ) ke Excel (.xlsx)
 */
export const exportPjListToExcel = (
  pjList: PenanggungJawab[],
  indikatorList: Indikator[],
  info: PuskesmasInfo
): void => {
  const wb = XLSX.utils.book_new();

  // Sheet Data PJ
  const rows = [
    [`DAFTAR PENANGGUNG JAWAB (PJ) PROGRAM e-SAKIP`],
    [info.namaPuskesmas.toUpperCase()],
    [`Periode: ${info.periodeAktif} ${info.tahunAnggaran} | Kepala Puskesmas: ${info.kepalaPuskesmas}`],
    [`Tanggal Ekspor: ${new Date().toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' })}`],
    [],
    [
      'No',
      'ID PJ',
      'Nama Lengkap & Gelar',
      'NIP',
      'Jabatan / Program',
      'Unit Kerja',
      'Kategori Klaster',
      'No. WhatsApp / Kontak',
      'Total Indikator',
      'Sudah Upload',
      'Belum Upload',
      'Progres Kelengkapan (%)',
      'Status Kelengkapan'
    ]
  ];

  pjList.forEach((pj, idx) => {
    const pjInds = indikatorList.filter(i => i.pjId === pj.id);
    const uploaded = pjInds.filter(i => i.statusUpload === 'sudah_upload').length;
    const pending = pjInds.length - uploaded;
    const pct = pjInds.length > 0 ? Math.round((uploaded / pjInds.length) * 100) : 0;
    const statusText = pct === 100 ? 'Lengkap (100%)' : pct > 0 ? 'Sebagian' : 'Belum Mulai';

    rows.push([
      (idx + 1).toString(),
      pj.id,
      pj.nama,
      pj.nip || '-',
      pj.jabatan,
      pj.unitKerja,
      pj.kategori,
      pj.kontak || '-',
      pjInds.length.toString(),
      uploaded.toString(),
      pending.toString(),
      `${pct}%`,
      statusText
    ]);
  });

  const ws = XLSX.utils.aoa_to_sheet(rows);
  XLSX.utils.book_append_sheet(wb, ws, 'Daftar PJ Program');

  const cleanName = info.namaPuskesmas.replace(/[^a-zA-Z0-9]/g, '_');
  XLSX.writeFile(wb, `Data_PJ_Program_eSAKIP_${cleanName}_${info.tahunAnggaran}.xlsx`);
};

/**
 * Unduh Template Kosong Excel untuk Tambah / Impor Data PJ
 */
export const downloadPjExcelTemplate = (): void => {
  const wb = XLSX.utils.book_new();

  const templateRows = [
    [
      'Nama Lengkap & Gelar (Wajib)',
      'NIP (Opsional)',
      'Jabatan / Program (Wajib)',
      'Unit Kerja (Opsional)',
      'Kategori Klaster (UKM Esensial / UKM Pengembangan / UKP & Farmasi / Tata Usaha & Manajemen / Mutu & Keselamatan / Program Prioritas Nasional)',
      'No WhatsApp / Kontak (Opsional)'
    ],
    [
      'Ns. Siti Rahmawati, S.Kep',
      '19850212 201001 2 015',
      'PJ Promosi Kesehatan',
      'Poli Promkes & Pemberdayaan',
      'UKM Esensial',
      '0812-3456-7890'
    ],
    [
      'Bambang Sudarsono, S.Tr.Kes',
      '19880719 201202 1 004',
      'PJ Kesehatan Lingkungan',
      'Sanitasi & Lingkungan',
      'UKM Esensial',
      '0813-8899-1122'
    ],
    [
      'dr. Maya Indrawati, Sp.A',
      '19820415 200801 2 003',
      'PJ Program Imunisasi & Bayi',
      'Poli Anak & KIA',
      'Program Prioritas Nasional',
      '0815-5544-3322'
    ]
  ];

  const ws = XLSX.utils.aoa_to_sheet(templateRows);
  XLSX.utils.book_append_sheet(wb, ws, 'Template Data PJ');
  XLSX.writeFile(wb, 'Template_Import_Data_PJ_eSAKIP.xlsx');
};

/**
 * Parsing File Excel / CSV Berisi Data Penanggung Jawab (PJ)
 */
export const parseExcelPj = async (
  file: File
): Promise<{ pjList: Partial<PenanggungJawab>[]; total: number }> => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();

    reader.onload = (e) => {
      try {
        const data = new Uint8Array(e.target?.result as ArrayBuffer);
        const workbook = XLSX.read(data, { type: 'array' });

        const firstSheetName = workbook.SheetNames[0];
        const worksheet = workbook.Sheets[firstSheetName];
        const rows: any[] = XLSX.utils.sheet_to_json(worksheet, { header: 1, defval: '' });

        if (!rows || rows.length < 2) {
          throw new Error('Berkas Excel PJ kosong atau tidak memiliki baris data.');
        }

        // Cari baris header
        let headerRowIndex = 0;
        let headers: string[] = [];

        for (let i = 0; i < Math.min(rows.length, 10); i++) {
          const rowStr = rows[i].map((c: any) => String(c).toLowerCase().trim());
          if (
            rowStr.some((c: string) => c.includes('nama') || c.includes('jabatan') || c.includes('nip') || c.includes('pj') || c.includes('program'))
          ) {
            headerRowIndex = i;
            headers = rowStr;
            break;
          }
        }

        if (headers.length === 0) {
          headers = rows[0].map((c: any) => String(c).toLowerCase().trim());
        }

        const getIdx = (keys: string[]) => {
          return headers.findIndex(h => keys.some(k => h.includes(k)));
        };

        const idxId = getIdx(['id pj', 'id_pj', 'kode pj']);
        const idxNama = getIdx(['nama lengkap', 'nama pj', 'nama', 'penanggung jawab', 'nama petugas']);
        const idxNip = getIdx(['nip']);
        const idxJabatan = getIdx(['jabatan', 'program', 'tugas']);
        const idxUnit = getIdx(['unit kerja', 'unit', 'ruangan', 'ruang']);
        const idxKategori = getIdx(['kategori', 'klaster', 'bidang']);
        const idxKontak = getIdx(['kontak', 'whatsapp', 'wa', 'no hp', 'telepon', 'no telp']);

        const validCategories: KategoriProgram[] = [
          'UKM Esensial',
          'UKM Pengembangan',
          'UKP & Farmasi',
          'Tata Usaha & Manajemen',
          'Mutu & Keselamatan',
          'Program Prioritas Nasional'
        ];

        const defaultColors = [
          '#4A6741',
          '#2E7D32',
          '#1565C0',
          '#6A1B9A',
          '#C2185B',
          '#D84315',
          '#00838F',
          '#4E342E',
          '#37474F'
        ];

        const parsedPjs: Partial<PenanggungJawab>[] = [];

        for (let r = headerRowIndex + 1; r < rows.length; r++) {
          const row = rows[r];
          if (!row || row.length === 0 || row.every((c: any) => !c || String(c).trim() === '')) {
            continue;
          }

          const rawNama = idxNama !== -1 && row[idxNama] ? String(row[idxNama]).trim() : '';
          if (!rawNama || rawNama.toLowerCase().includes('contoh') || rawNama.toLowerCase().includes('wajib')) {
            // Check if it's the example row from template or instruction header
            if (!rawNama) continue;
          }

          const rawId = idxId !== -1 && row[idxId] ? String(row[idxId]).trim() : undefined;
          const rawNip = idxNip !== -1 && row[idxNip] ? String(row[idxNip]).trim() : undefined;
          const rawJabatan = idxJabatan !== -1 && row[idxJabatan] ? String(row[idxJabatan]).trim() : 'PJ Program';
          const rawUnit = idxUnit !== -1 && row[idxUnit] ? String(row[idxUnit]).trim() : rawJabatan;
          
          let rawKategori: KategoriProgram = 'UKM Esensial';
          if (idxKategori !== -1 && row[idxKategori]) {
            const catStr = String(row[idxKategori]).trim();
            const matched = validCategories.find(c => c.toLowerCase() === catStr.toLowerCase());
            if (matched) {
              rawKategori = matched;
            } else {
              // Fuzzy match
              if (catStr.toLowerCase().includes('pengembangan')) rawKategori = 'UKM Pengembangan';
              else if (catStr.toLowerCase().includes('ukp') || catStr.toLowerCase().includes('farmasi') || catStr.toLowerCase().includes('obat')) rawKategori = 'UKP & Farmasi';
              else if (catStr.toLowerCase().includes('tata usaha') || catStr.toLowerCase().includes('tu') || catStr.toLowerCase().includes('manajemen')) rawKategori = 'Tata Usaha & Manajemen';
              else if (catStr.toLowerCase().includes('mutu') || catStr.toLowerCase().includes('keselamatan')) rawKategori = 'Mutu & Keselamatan';
              else if (catStr.toLowerCase().includes('prioritas') || catStr.toLowerCase().includes('nasional')) rawKategori = 'Program Prioritas Nasional';
            }
          }

          const rawKontak = idxKontak !== -1 && row[idxKontak] ? String(row[idxKontak]).trim() : undefined;
          const color = defaultColors[parsedPjs.length % defaultColors.length];

          parsedPjs.push({
            id: rawId || `pj-import-${Date.now()}-${parsedPjs.length + 1}`,
            nama: rawNama,
            nip: rawNip === '-' ? undefined : rawNip,
            jabatan: rawJabatan,
            unitKerja: rawUnit,
            kategori: rawKategori,
            kontak: rawKontak === '-' ? undefined : rawKontak,
            avatarColor: color,
            urutan: parsedPjs.length + 1
          });
        }

        if (parsedPjs.length === 0) {
          throw new Error('Tidak ditemukan data Penanggung Jawab (PJ) yang valid pada berkas Excel.');
        }

        resolve({
          pjList: parsedPjs,
          total: parsedPjs.length
        });
      } catch (err: any) {
        reject(new Error(err.message || 'Gagal memproses berkas Excel PJ. Pastikan format sesuai.'));
      }
    };

    reader.onerror = () => reject(new Error('Gagal membaca berkas.'));
    reader.readAsArrayBuffer(file);
  });
};

