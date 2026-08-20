import { PenanggungJawab, Indikator, PuskesmasInfo } from '../types';

export const defaultPuskesmasInfo: PuskesmasInfo = {
  namaPuskesmas: 'Puskesmas Kepulauan Seribu Utara',
  alamat: 'Jl. Bahari No. 1, Kelurahan Pulau Panggang, Kepulauan Seribu Utara',
  kepalaPuskesmas: 'dr. H. Ahmad Fauzi, M.K.M.',
  nipKapus: '19790415 200604 1 008',
  tahunAnggaran: 2026,
  periodeAktif: 'TW2'
};

export const defaultPenanggungJawab: PenanggungJawab[] = [
  {
    id: 'pj-promkes',
    nama: 'Ns. Siti Rahmawati, S.Kep',
    nip: '19850212 201001 2 015',
    jabatan: 'PJ Promosi Kesehatan (Promkes)',
    unitKerja: 'Poli Promkes & UKM',
    kategori: 'UKM Esensial',
    kontak: '0812-3456-7890',
    avatarColor: 'from-emerald-500 to-teal-700',
    urutan: 1
  },
  {
    id: 'pj-kesling',
    nama: 'Bambang Sudarsono, S.Tr.Kes',
    nip: '19880719 201202 1 004',
    jabatan: 'PJ Kesehatan Lingkungan (Kesling)',
    unitKerja: 'Sanitasi & Kesling',
    kategori: 'UKM Esensial',
    kontak: '0813-8899-1122',
    avatarColor: 'from-cyan-500 to-blue-700',
    urutan: 2
  },
  {
    id: 'pj-kia-kb',
    nama: 'Bdn. Dewi Lestari, S.Tr.Keb',
    nip: '19900324 201403 2 007',
    jabatan: 'PJ Kesehatan Ibu & Anak / KB (KIA-KB)',
    unitKerja: 'Ruang KIA / KB & Bersalin',
    kategori: 'UKM Esensial',
    kontak: '0812-9988-7766',
    avatarColor: 'from-pink-500 to-rose-700',
    urutan: 3
  },
  {
    id: 'pj-gizi',
    nama: 'Fitri Handayani, S.Gz',
    nip: '19921105 201601 2 009',
    jabatan: 'PJ Pelayanan Gizi & Penanggulangan Stunting',
    unitKerja: 'Poli Gizi & Konseling',
    kategori: 'Program Prioritas Nasional',
    kontak: '0857-1234-5678',
    avatarColor: 'from-amber-500 to-orange-700',
    urutan: 4
  },
  {
    id: 'pj-p2p',
    nama: 'dr. Rizky Kurniawan',
    nip: '19860930 201101 1 012',
    jabatan: 'PJ Pencegahan & Pengendalian Penyakit (P2P)',
    unitKerja: 'Unit Surveilans & P2P (TBC, DBD, Imunisasi)',
    kategori: 'UKM Esensial',
    kontak: '0811-2233-4455',
    avatarColor: 'from-indigo-500 to-violet-700',
    urutan: 5
  },
  {
    id: 'pj-ukp-klinis',
    nama: 'dr. Indah Permatasari',
    nip: '19890514 201502 2 018',
    jabatan: 'PJ Pelayanan Klinis (UKP) & Poli Umum',
    unitKerja: 'Ruang Pemeriksaan Umum & Lansia',
    kategori: 'UKP & Farmasi',
    kontak: '0821-4455-6677',
    avatarColor: 'from-blue-600 to-indigo-800',
    urutan: 6
  },
  {
    id: 'pj-farmasi',
    nama: 'apt. Hendra Wijaya, S.Farm',
    nip: '19910408 201701 1 003',
    jabatan: 'PJ Farmasi & Pengelolaan Obat',
    unitKerja: 'Instalasi Farmasi & Gudang Obat',
    kategori: 'UKP & Farmasi',
    kontak: '0819-7766-5544',
    avatarColor: 'from-teal-500 to-emerald-800',
    urutan: 7
  },
  {
    id: 'pj-laboratorium',
    nama: 'Rian Pratama, A.Md.AK',
    nip: '19930816 201902 1 006',
    jabatan: 'PJ Laboratorium & Diagnostik',
    unitKerja: 'Laboratorium Puskesmas',
    kategori: 'UKP & Farmasi',
    kontak: '0878-3344-5566',
    avatarColor: 'from-sky-500 to-blue-800',
    urutan: 8
  },
  {
    id: 'pj-mutu',
    nama: 'drg. Maya Anggraini',
    nip: '19870120 201101 2 021',
    jabatan: 'PJ Mutu, Akreditasi & Keselamatan Pasien',
    unitKerja: 'Tim Mutu Puskesmas (PPI, K3, Manajemen Risiko)',
    kategori: 'Mutu & Keselamatan',
    kontak: '0813-1122-3344',
    avatarColor: 'from-purple-500 to-fuchsia-700',
    urutan: 9
  },
  {
    id: 'pj-tu-keuangan',
    nama: 'H. Suryadi, S.E., M.M.',
    nip: '19760810 200212 1 002',
    jabatan: 'Kepala Sub Bagian Tata Usaha & Keuangan',
    unitKerja: 'Subbag TU, Kepegawaian & Anggaran BLUD/BOK',
    kategori: 'Tata Usaha & Manajemen',
    kontak: '0812-7788-9900',
    avatarColor: 'from-slate-600 to-zinc-800',
    urutan: 10
  }
];

export const defaultIndikatorList: Indikator[] = [
  // 1. PJ Promosi Kesehatan (Promkes)
  {
    id: 'ind-promkes-01',
    pjId: 'pj-promkes',
    kodeIndikator: 'IND-PRM-01',
    sasaranStrategis: 'Meningkatnya Kemandirian Masyarakat Hidup Bersih dan Sehat',
    namaIndikator: 'Persentase Rumah Tangga Ber-Perilaku Hidup Bersih dan Sehat (PHBS)',
    target: 85,
    satuan: '%',
    realisasi: 87.5,
    periode: 'TW2',
    kategori: 'UKM Esensial',
    statusUpload: 'sudah_upload',
    buktiDukung: {
      id: 'buk-prm-1',
      namaFile: 'Laporan_Rekapitulasi_PHBS_RT_TW2_2026.pdf',
      tipeFile: 'application/pdf',
      ukuranFile: '2.4 MB',
      tanggalUpload: '2026-06-15T09:30:00Z',
      catatan: 'Survei PHBS mencakup 450 KK di wilayah binaan pulau permukiman.',
      analisisHambatan: 'Keterbatasan transportasi perahu saat cuaca gelombang tinggi di pulau terluar.',
      rencanaTindakLanjut: 'Optimalisasi kader Posyandu pulau setempat untuk validasi data mandiri.'
    }
  },
  {
    id: 'ind-promkes-02',
    pjId: 'pj-promkes',
    kodeIndikator: 'IND-PRM-02',
    sasaranStrategis: 'Meningkatnya Peran Serta Masyarakat dalam Upaya Kesehatan Bersumberdaya Masyarakat (UKBM)',
    namaIndikator: 'Persentase Posyandu Aktif Strata Mandiri dan Purnama',
    target: 90,
    satuan: '%',
    realisasi: 92,
    periode: 'TW2',
    kategori: 'UKM Esensial',
    statusUpload: 'sudah_upload',
    buktiDukung: {
      id: 'buk-prm-2',
      namaFile: 'Dokumentasi_SK_Pembinaan_Posyandu_Purnama_TW2.pdf',
      tipeFile: 'application/pdf',
      ukuranFile: '1.8 MB',
      tanggalUpload: '2026-06-18T11:15:00Z',
      catatan: 'Sebanyak 18 dari 19 Posyandu telah aktif dan menyelenggarakan 5 langkah layanan.'
    }
  },
  {
    id: 'ind-promkes-03',
    pjId: 'pj-promkes',
    kodeIndikator: 'IND-PRM-03',
    sasaranStrategis: 'Penguatan Edukasi Kesehatan dan Kampanye Gerakan Masyarakat Hidup Sehat (GERMAS)',
    namaIndikator: 'Jumlah Kegiatan Penyuluhan Kelompok dan Aksi GERMAS di Wilayah Kerja',
    target: 12,
    satuan: 'Kegiatan',
    realisasi: undefined,
    periode: 'TW2',
    kategori: 'UKM Esensial',
    statusUpload: 'belum_upload'
  },

  // 2. PJ Kesehatan Lingkungan (Kesling)
  {
    id: 'ind-kesling-01',
    pjId: 'pj-kesling',
    kodeIndikator: 'IND-KSL-01',
    sasaranStrategis: 'Meningkatnya Kualitas Lingkungan Sehat Bebas Risiko Penyakit',
    namaIndikator: 'Persentase Sarana Air Minum yang Diperiksa dan Memenuhi Syarat Kesehatan',
    target: 95,
    satuan: '%',
    realisasi: 96.2,
    periode: 'TW2',
    kategori: 'UKM Esensial',
    statusUpload: 'sudah_upload',
    buktiDukung: {
      id: 'buk-ksl-1',
      namaFile: 'Hasil_Uji_Lab_Inspeksi_Kesehatan_Lingkungan_Air_TW2.pdf',
      tipeFile: 'application/pdf',
      ukuranFile: '3.1 MB',
      tanggalUpload: '2026-06-20T14:20:00Z',
      catatan: 'Pengambilan sampel depot air minum dan sumur gali di 3 kelurahan.'
    }
  },
  {
    id: 'ind-kesling-02',
    pjId: 'pj-kesling',
    kodeIndikator: 'IND-KSL-02',
    sasaranStrategis: 'Terwujudnya Wilayah Sanitasi Total Berbasis Masyarakat (STBM)',
    namaIndikator: 'Persentase Kelurahan / Desa Stop Buang Air Besar Sembarangan (Open Defecation Free / ODF)',
    target: 100,
    satuan: '%',
    realisasi: undefined,
    periode: 'TW2',
    kategori: 'UKM Esensial',
    statusUpload: 'belum_upload'
  },
  {
    id: 'ind-kesling-03',
    pjId: 'pj-kesling',
    kodeIndikator: 'IND-KSL-03',
    sasaranStrategis: 'Pengawasan Tempat Pengolahan Pangan (TPP) & Tempat Fasilitas Umum (TFU)',
    namaIndikator: 'Persentase TPP dan TFU yang Memenuhi Standar Laik Higiene Sanitasi',
    target: 80,
    satuan: '%',
    realisasi: undefined,
    periode: 'TW2',
    kategori: 'UKM Esensial',
    statusUpload: 'belum_upload'
  },

  // 3. PJ KIA - KB
  {
    id: 'ind-kia-01',
    pjId: 'pj-kia-kb',
    kodeIndikator: 'IND-KIA-01',
    sasaranStrategis: 'Menurunkan Angka Kematian Ibu (AKI) dan Menjamin Pelayanan Antenatal Care',
    namaIndikator: 'Cakupan Kunjungan Antenatal Care Ibu Hamil Sesuai Standar (K6)',
    target: 90,
    satuan: '%',
    realisasi: 93.4,
    periode: 'TW2',
    kategori: 'UKM Esensial',
    statusUpload: 'sudah_upload',
    buktiDukung: {
      id: 'buk-kia-1',
      namaFile: 'Laporan_Kohort_Ibu_Hamil_K6_dan_USG_TW2.xlsx',
      tipeFile: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
      ukuranFile: '1.2 MB',
      tanggalUpload: '2026-06-22T08:45:00Z',
      catatan: 'Pemeriksaan USG oleh dokter terlatih telah berjalan 100% pada trimester 1 dan 3.'
    }
  },
  {
    id: 'ind-kia-02',
    pjId: 'pj-kia-kb',
    kodeIndikator: 'IND-KIA-02',
    sasaranStrategis: 'Pencegahan Komplikasi Persalinan dan Pelayanan Nifas Berkualitas',
    namaIndikator: 'Persentase Persalinan di Fasilitas Pelayanan Kesehatan (PFaskes)',
    target: 100,
    satuan: '%',
    realisasi: 100,
    periode: 'TW2',
    kategori: 'UKM Esensial',
    statusUpload: 'sudah_upload',
    buktiDukung: {
      id: 'buk-kia-2',
      namaFile: 'Rekap_Persalinan_Faskes_dan_Kunjungan_Nifas_KF4.pdf',
      tipeFile: 'application/pdf',
      ukuranFile: '2.0 MB',
      tanggalUpload: '2026-06-23T10:10:00Z',
      catatan: 'Nol persalinan di dukun bayi, seluruh bumil bersalin di Puskesmas/RSUD.'
    }
  },
  {
    id: 'ind-kia-03',
    pjId: 'pj-kia-kb',
    kodeIndikator: 'IND-KIA-03',
    sasaranStrategis: 'Peningkatan Pelayanan KB Pasca Persalinan Modern',
    namaIndikator: 'Cakupan Peserta KB Aktif Modern (Modern Contraceptive Prevalence Rate)',
    target: 75,
    satuan: '%',
    realisasi: undefined,
    periode: 'TW2',
    kategori: 'UKM Esensial',
    statusUpload: 'belum_upload'
  },

  // 4. PJ Gizi & Penanggulangan Stunting
  {
    id: 'ind-gizi-01',
    pjId: 'pj-gizi',
    kodeIndikator: 'IND-GZ-01',
    sasaranStrategis: 'Percepatan Penurunan Prevalensi Balita Stunting dan Wasting',
    namaIndikator: 'Persentase Balita Stunting (Pendek dan Sangat Pendek) di Wilayah Puskesmas',
    target: 10,
    satuan: '% (Maksimal)',
    realisasi: 7.8,
    periode: 'TW2',
    kategori: 'Program Prioritas Nasional',
    statusUpload: 'sudah_upload',
    buktiDukung: {
      id: 'buk-gz-1',
      namaFile: 'Data_ePPGBM_Pengukuran_Antropometri_Serentak_Juni2026.pdf',
      tipeFile: 'application/pdf',
      ukuranFile: '4.5 MB',
      tanggalUpload: '2026-06-25T13:00:00Z',
      catatan: 'Validasi pengukuran antropometri 100% menggunakan stadiometer terstandar.',
      analisisHambatan: 'Terdapat 12 balita dengan pola asuh kurang tepat akibat orang tua bekerja sebagai nelayan.',
      rencanaTindakLanjut: 'Pemberian PMT Lokal Berbahan Pangan Ikan Laut selama 90 hari dan konseling intensif.'
    }
  },
  {
    id: 'ind-gizi-02',
    pjId: 'pj-gizi',
    kodeIndikator: 'IND-GZ-02',
    sasaranStrategis: 'Pemberian Makanan Tambahan (PMT) Pemulihan Berbasis Pangan Lokal',
    namaIndikator: 'Persentase Balita Kurang Gizi yang Mendapat PMT Lokal Sesuai Standar',
    target: 100,
    satuan: '%',
    realisasi: 100,
    periode: 'TW2',
    kategori: 'Program Prioritas Nasional',
    statusUpload: 'sudah_upload',
    buktiDukung: {
      id: 'buk-gz-2',
      namaFile: 'Laporan_Evaluasi_PMT_Lokal_Balita_Gizi_Kurang_TW2.pdf',
      tipeFile: 'application/pdf',
      ukuranFile: '3.2 MB',
      tanggalUpload: '2026-06-26T15:40:00Z',
      catatan: 'Seluruh sasaran 38 balita terdistribusi menu PMT lokal kudapan & makanan lengkap.'
    }
  },
  {
    id: 'ind-gizi-03',
    pjId: 'pj-gizi',
    kodeIndikator: 'IND-GZ-03',
    sasaranStrategis: 'Pencegahan Anemia pada Ibu Hamil dan Remaja Putri',
    namaIndikator: 'Cakupan Ibu Hamil Mendapat Tablet Tambah Darah (TTD) Minimal 90 Tablet',
    target: 92,
    satuan: '%',
    realisasi: undefined,
    periode: 'TW2',
    kategori: 'Program Prioritas Nasional',
    statusUpload: 'belum_upload'
  },

  // 5. PJ P2P (Pencegahan & Pengendalian Penyakit)
  {
    id: 'ind-p2p-01',
    pjId: 'pj-p2p',
    kodeIndikator: 'IND-P2P-01',
    sasaranStrategis: 'Eliminasi Tuberkulosis (TBC) dan Penemuan Kasus Terduga',
    namaIndikator: 'Cakupan Penemuan dan Pengobatan Kasus TBC (Treatment Coverage)',
    target: 90,
    satuan: '%',
    realisasi: undefined,
    periode: 'TW2',
    kategori: 'Program Prioritas Nasional',
    statusUpload: 'belum_upload'
  },
  {
    id: 'ind-p2p-02',
    pjId: 'pj-p2p',
    kodeIndikator: 'IND-P2P-02',
    sasaranStrategis: 'Pencapaian Imunisasi Dasar Lengkap (IDL) Bayi dan Universal Child Immunization',
    namaIndikator: 'Persentase Bayi Usia 0-11 Bulan yang Mendapatkan Imunisasi Dasar Lengkap (IDL)',
    target: 95,
    satuan: '%',
    realisasi: 96.5,
    periode: 'TW2',
    kategori: 'UKM Esensial',
    statusUpload: 'sudah_upload',
    buktiDukung: {
      id: 'buk-p2p-2',
      namaFile: 'Laporan_IDL_dan_Pelayanan_Imunisasi_Posyandu_TW2.pdf',
      tipeFile: 'application/pdf',
      ukuranFile: '2.7 MB',
      tanggalUpload: '2026-06-27T09:10:00Z',
      catatan: 'Cakupan antigen campak-rubella dan DPT-HB-Hib memenuhi target nasional.'
    }
  },
  {
    id: 'ind-p2p-03',
    pjId: 'pj-p2p',
    kodeIndikator: 'IND-P2P-03',
    sasaranStrategis: 'Pengendalian Penyakit Menular Vektor DBD dan Malaria',
    namaIndikator: 'Angka Bebas Jentik (ABJ) di Seluruh Tatanan Rumah dan Bangunan',
    target: 95,
    satuan: '%',
    realisasi: undefined,
    periode: 'TW2',
    kategori: 'UKM Esensial',
    statusUpload: 'belum_upload'
  },

  // 6. PJ Pelayanan Klinis (UKP)
  {
    id: 'ind-ukp-01',
    pjId: 'pj-ukp-klinis',
    kodeIndikator: 'IND-UKP-01',
    sasaranStrategis: 'Tercapainya Standar Pelayanan Minimal (SPM) Pelayanan Kesehatan Penderita Hipertensi',
    namaIndikator: 'Persentase Penderita Hipertensi yang Mendapatkan Pelayanan Kesehatan Standar',
    target: 100,
    satuan: '%',
    realisasi: 98.2,
    periode: 'TW2',
    kategori: 'UKP & Farmasi',
    statusUpload: 'sudah_upload',
    buktiDukung: {
      id: 'buk-ukp-1',
      namaFile: 'Rekapitulasi_Pelayanan_SPM_Hipertensi_dan_Diabetes_TW2.pdf',
      tipeFile: 'application/pdf',
      ukuranFile: '1.9 MB',
      tanggalUpload: '2026-06-28T11:00:00Z',
      catatan: 'Pelayanan terintegrasi dengan skrining PTM dan Posbindu di pulau.'
    }
  },
  {
    id: 'ind-ukp-02',
    pjId: 'pj-ukp-klinis',
    kodeIndikator: 'IND-UKP-02',
    sasaranStrategis: 'Peningkatan Kualitas Waktu Tunggu Pelayanan Pasien Rawat Jalan',
    namaIndikator: 'Persentase Pasien Rawat Jalan dengan Waktu Tunggu < 30 Menit',
    target: 85,
    satuan: '%',
    realisasi: undefined,
    periode: 'TW2',
    kategori: 'UKP & Farmasi',
    statusUpload: 'belum_upload'
  },
  {
    id: 'ind-ukp-03',
    pjId: 'pj-ukp-klinis',
    kodeIndikator: 'IND-UKP-03',
    sasaranStrategis: 'Kelengkapan Pengisian Rekam Medis Elektronik (RME) 1x24 Jam',
    namaIndikator: 'Kepatuhan Kelengkapan Pengisian Rekam Medis Elektronik (RME)',
    target: 100,
    satuan: '%',
    realisasi: 100,
    periode: 'TW2',
    kategori: 'UKP & Farmasi',
    statusUpload: 'sudah_upload',
    buktiDukung: {
      id: 'buk-ukp-3',
      namaFile: 'Audit_Kelengkapan_RME_SIMPUS_TW2_2026.pdf',
      tipeFile: 'application/pdf',
      ukuranFile: '1.5 MB',
      tanggalUpload: '2026-06-29T14:30:00Z',
      catatan: 'Sistem RME terintegrasi SatuSehat Kementerian Kesehatan.'
    }
  },

  // 7. PJ Farmasi
  {
    id: 'ind-far-01',
    pjId: 'pj-farmasi',
    kodeIndikator: 'IND-FAR-01',
    sasaranStrategis: 'Ketersediaan Obat Esensial dan Vaksin di Fasilitas Kesehatan',
    namaIndikator: 'Tingkat Ketersediaan Obat Esensial dan Vaksin Sesuai Formularium Nasional',
    target: 95,
    satuan: '%',
    realisasi: 98,
    periode: 'TW2',
    kategori: 'UKP & Farmasi',
    statusUpload: 'sudah_upload',
    buktiDukung: {
      id: 'buk-far-1',
      namaFile: 'Laporan_RKO_dan_Stok_Opname_Farmasi_TW2.xlsx',
      tipeFile: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
      ukuranFile: '890 KB',
      tanggalUpload: '2026-06-29T16:00:00Z',
      catatan: 'Tidak ada kekosongan obat vital dan buffer stok aman untuk 3 bulan ke depan.'
    }
  },
  {
    id: 'ind-far-02',
    pjId: 'pj-farmasi',
    kodeIndikator: 'IND-FAR-02',
    sasaranStrategis: 'Penggunaan Obat Rasional (POR) pada Kasus Infeksi Saluran Pernafasan Akut & Diare',
    namaIndikator: 'Persentase Peresepan Antibiotik Sesuai Pedoman Penggunaan Obat Rasional',
    target: 90,
    satuan: '%',
    realisasi: undefined,
    periode: 'TW2',
    kategori: 'UKP & Farmasi',
    statusUpload: 'belum_upload'
  },

  // 8. PJ Laboratorium
  {
    id: 'ind-lab-01',
    pjId: 'pj-laboratorium',
    kodeIndikator: 'IND-LAB-01',
    sasaranStrategis: 'Pemantauan Mutu Internal (PMI) dan Eksternal (PME) Laboratorium',
    namaIndikator: 'Kepatuhan Pelaksanaan Pemantauan Mutu Internal (PMI) Laboratorium Tiap Hari',
    target: 100,
    satuan: '%',
    realisasi: 100,
    periode: 'TW2',
    kategori: 'UKP & Farmasi',
    statusUpload: 'sudah_upload',
    buktiDukung: {
      id: 'buk-lab-1',
      namaFile: 'Logbook_Kalibrasi_dan_PMI_Hematology_Analyzer_TW2.pdf',
      tipeFile: 'application/pdf',
      ukuranFile: '2.1 MB',
      tanggalUpload: '2026-06-30T09:00:00Z',
      catatan: 'Kontrol harian reagen dan uji spesimen valid.'
    }
  },
  {
    id: 'ind-lab-02',
    pjId: 'pj-laboratorium',
    kodeIndikator: 'IND-LAB-02',
    sasaranStrategis: 'Penyampaian Hasil Kritis Laboratorium Tepat Waktu (< 15 Menit)',
    namaIndikator: 'Persentase Pelaporan Nilai Kritis Laboratorium Tepat Waktu',
    target: 100,
    satuan: '%',
    realisasi: undefined,
    periode: 'TW2',
    kategori: 'UKP & Farmasi',
    statusUpload: 'belum_upload'
  },

  // 9. PJ Mutu, Akreditasi & Keselamatan Pasien
  {
    id: 'ind-mutu-01',
    pjId: 'pj-mutu',
    kodeIndikator: 'IND-MTU-01',
    sasaranStrategis: 'Pencapaian Indikator Nasional Mutu (INM) Puskesmas Paripurna',
    namaIndikator: 'Kepatuhan Kebersihan Tangan (Hand Hygiene) Petugas Puskesmas',
    target: 85,
    satuan: '%',
    realisasi: 91.5,
    periode: 'TW2',
    kategori: 'Mutu & Keselamatan',
    statusUpload: 'sudah_upload',
    buktiDukung: {
      id: 'buk-mtu-1',
      namaFile: 'Audit_INM_Kepatuhan_Hand_Hygiene_dan_APD_TW2.pdf',
      tipeFile: 'application/pdf',
      ukuranFile: '3.4 MB',
      tanggalUpload: '2026-06-30T10:30:00Z',
      catatan: 'Hasil observasi audit berkala 6 langkah cuci tangan di 8 unit layanan.'
    }
  },
  {
    id: 'ind-mutu-02',
    pjId: 'pj-mutu',
    kodeIndikator: 'IND-MTU-02',
    sasaranStrategis: 'Pengukuran Indeks Kepuasan Masyarakat (IKM) Pelayanan Puskesmas',
    namaIndikator: 'Nilai Indeks Kepuasan Masyarakat (IKM) Terhadap Pelayanan Puskesmas',
    target: 88,
    satuan: 'Poin Indeks (0-100)',
    realisasi: 92.4,
    periode: 'TW2',
    kategori: 'Mutu & Keselamatan',
    statusUpload: 'sudah_upload',
    buktiDukung: {
      id: 'buk-mtu-2',
      namaFile: 'Laporan_Survei_IKM_KemenPANRB_Semester1_2026.pdf',
      tipeFile: 'application/pdf',
      ukuranFile: '4.8 MB',
      tanggalUpload: '2026-06-30T11:45:00Z',
      catatan: 'Kategori Mutu Pelayanan: A (Sangat Baik) dari total 320 responden.'
    }
  },
  {
    id: 'ind-mutu-03',
    pjId: 'pj-mutu',
    kodeIndikator: 'IND-MTU-03',
    sasaranStrategis: 'Pencegahan Insiden Keselamatan Pasien (IKP) dan Penerapan Manajemen Risiko',
    namaIndikator: 'Tingkat Pelaporan dan Penanganan Insiden Keselamatan Pasien 2x24 Jam',
    target: 100,
    satuan: '%',
    realisasi: undefined,
    periode: 'TW2',
    kategori: 'Mutu & Keselamatan',
    statusUpload: 'belum_upload'
  },

  // 10. PJ Tata Usaha & Keuangan
  {
    id: 'ind-tu-01',
    pjId: 'pj-tu-keuangan',
    kodeIndikator: 'IND-TU-01',
    sasaranStrategis: 'Efektivitas dan Akuntabilitas Penyerapan Anggaran BLUD dan BOK Puskesmas',
    namaIndikator: 'Persentase Penyerapan Realisasi Anggaran Sesuai Target RBA / RPK',
    target: 50,
    satuan: '%',
    realisasi: 52.3,
    periode: 'TW2',
    kategori: 'Tata Usaha & Manajemen',
    statusUpload: 'sudah_upload',
    buktiDukung: {
      id: 'buk-tu-1',
      namaFile: 'Laporan_Realisasi_Anggaran_LRA_BLUD_dan_BOK_TW2.pdf',
      tipeFile: 'application/pdf',
      ukuranFile: '5.2 MB',
      tanggalUpload: '2026-06-30T14:00:00Z',
      catatan: 'Penyerapan belanja pegawai, belanja barang/jasa, dan belanja modal sesuai jadwal target TW2.'
    }
  },
  {
    id: 'ind-tu-02',
    pjId: 'pj-tu-keuangan',
    kodeIndikator: 'IND-TU-02',
    sasaranStrategis: 'Ketertiban Pengelolaan Barang Milik Daerah (BMD) dan Kesiapan Sarpras ASPAK',
    namaIndikator: 'Persentase Pemenuhan Standar Sarana Prasarana dan Alat Kesehatan (ASPAK)',
    target: 85,
    satuan: '%',
    realisasi: undefined,
    periode: 'TW2',
    kategori: 'Tata Usaha & Manajemen',
    statusUpload: 'belum_upload'
  },
  {
    id: 'ind-tu-03',
    pjId: 'pj-tu-keuangan',
    kodeIndikator: 'IND-TU-03',
    sasaranStrategis: 'Ketepatan Waktu Penyusunan Laporan Akuntabilitas Kinerja Instansi Pemerintah (LAKIP)',
    namaIndikator: 'Ketepatan Waktu Pengiriman Dokumen e-SAKIP & Renja ke Dinas Kesehatan',
    target: 100,
    satuan: '%',
    realisasi: 100,
    periode: 'TW2',
    kategori: 'Tata Usaha & Manajemen',
    statusUpload: 'sudah_upload',
    buktiDukung: {
      id: 'buk-tu-3',
      namaFile: 'Tanda_Terima_Laporan_Kinerja_SAKIP_Dinkes_TW2.pdf',
      tipeFile: 'application/pdf',
      ukuranFile: '1.1 MB',
      tanggalUpload: '2026-06-30T15:30:00Z',
      catatan: 'Telah dikirimkan dan diverifikasi oleh Tim SAKIP Dinas Kesehatan.'
    }
  }
];
