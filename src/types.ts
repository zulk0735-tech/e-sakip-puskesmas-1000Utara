export type PeriodeType = 'TW1' | 'TW2' | 'TW3' | 'TW4' | 'Tahunan';

export type StatusUploadType = 'belum_upload' | 'sudah_upload';

export type KategoriProgram = 
  | 'UKM Esensial'
  | 'UKM Pengembangan'
  | 'UKP & Farmasi'
  | 'Tata Usaha & Manajemen'
  | 'Mutu & Keselamatan'
  | 'Program Prioritas Nasional';

export interface BuktiDukung {
  id: string;
  namaFile: string;
  tipeFile?: string;
  ukuranFile?: string;
  dataUrl?: string; // base64 or object url
  linkDrive?: string;
  tanggalUpload: string; // ISO string
  catatan?: string;
  analisisHambatan?: string;
  rencanaTindakLanjut?: string;
}

export interface Indikator {
  id: string;
  pjId: string;
  kodeIndikator: string;
  sasaranStrategis: string;
  namaIndikator: string;
  target: number;
  satuan: string; // '%', 'Dokumen', 'Kasus', 'Orang', 'Laporan', dll
  realisasi?: number;
  periode: PeriodeType;
  kategori: KategoriProgram;
  statusUpload: StatusUploadType;
  buktiDukung?: BuktiDukung;
  diverifikasiKapus?: boolean;
  catatanKapus?: string;
  tanggalVerifikasi?: string;
}

export interface PenanggungJawab {
  id: string;
  nama: string;
  nip?: string;
  jabatan: string;
  unitKerja: string;
  kategori: KategoriProgram;
  kontak?: string;
  avatarColor?: string;
  urutan: number;
}

export interface PuskesmasInfo {
  namaPuskesmas: string;
  alamat: string;
  kepalaPuskesmas: string;
  nipKapus: string;
  tahunAnggaran: number;
  periodeAktif: PeriodeType;
}

export interface SakipSummary {
  totalIndikator: number;
  totalSudahUpload: number;
  totalBelumUpload: number;
  persentaseUpload: number;
  totalPj: number;
  pjLengkap: number;
  pjBelumLengkap: number;
  rataRataCapaianKinerja: number;
}
