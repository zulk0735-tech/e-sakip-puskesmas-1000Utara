import React, { useState } from 'react';
import { 
  ShieldCheck, 
  Building2, 
  Users, 
  FileText, 
  FileCheck, 
  Database, 
  Plus, 
  Edit3, 
  Trash2, 
  Search, 
  Save, 
  RotateCcw, 
  Download, 
  Upload, 
  KeyRound, 
  Eye, 
  ExternalLink, 
  CheckCircle2, 
  AlertTriangle,
  FileSpreadsheet,
  Calendar,
  Lock,
  Unlock,
  Layers,
  ArrowRight,
  Filter
} from 'lucide-react';
import { PenanggungJawab, Indikator, PuskesmasInfo, KategoriProgram, PeriodeType } from '../types';
import { exportPjListToExcel, downloadPjExcelTemplate, exportIndikatorListToExcel, downloadIndikatorExcelTemplate } from '../utils/excelHelper';
import { PjImportModal } from './PjImportModal';
import { IndikatorImportModal } from './IndikatorImportModal';
import { VoiceInputButton } from './VoiceInputButton';

interface SuperadminViewProps {
  puskesmasInfo: PuskesmasInfo;
  onUpdatePuskesmasInfo: (info: PuskesmasInfo) => void;
  pjList: PenanggungJawab[];
  onAddPj: (pj: Partial<PenanggungJawab>) => void;
  onEditPj: (pj: Partial<PenanggungJawab>) => void;
  onDeletePj: (pjId: string) => void;
  onBatchImportPj?: (importedPjList: Partial<PenanggungJawab>[], mode: 'merge' | 'replace') => void;
  indikatorList: Indikator[];
  onAddIndikator: () => void;
  onEditIndikator: (ind: Indikator) => void;
  onDeleteIndikator: (indId: string) => void;
  onBatchImportIndikator?: (importedIndikators: Indikator[], newPjs: Partial<PenanggungJawab>[], mode: 'merge' | 'replace') => void;
  onResetIndikatorUpload: (indId: string) => void;
  onVerifyIndikator: (indId: string) => void;
  onOpenExcelModal: () => void;
  onResetAllData: () => void;
  onRestoreDatabase: (importedData: { pjList: PenanggungJawab[]; indikatorList: Indikator[]; info: PuskesmasInfo }) => void;
  onOpenPjModal: (pj?: PenanggungJawab | null) => void;
  onOpenIndikatorModal: (ind?: Indikator | null, pjId?: string) => void;
  onSwitchToPjView: (pj: PenanggungJawab) => void;
}

type SuperadminTab = 'profil' | 'pj' | 'indikator' | 'bukti' | 'database';

export const SuperadminView: React.FC<SuperadminViewProps> = ({
  puskesmasInfo,
  onUpdatePuskesmasInfo,
  pjList,
  onAddPj,
  onEditPj,
  onDeletePj,
  onBatchImportPj,
  indikatorList,
  onAddIndikator,
  onEditIndikator,
  onDeleteIndikator,
  onBatchImportIndikator,
  onResetIndikatorUpload,
  onVerifyIndikator,
  onOpenExcelModal,
  onResetAllData,
  onRestoreDatabase,
  onOpenPjModal,
  onOpenIndikatorModal,
  onSwitchToPjView,
}) => {
  const [activeTab, setActiveTab] = useState<SuperadminTab>('profil');
  const [isPjImportModalOpen, setIsPjImportModalOpen] = useState(false);
  const [isIndikatorImportModalOpen, setIsIndikatorImportModalOpen] = useState(false);

  // Profil Form State
  const [namaPuskesmas, setNamaPuskesmas] = useState(puskesmasInfo.namaPuskesmas);
  const [alamat, setAlamat] = useState(puskesmasInfo.alamat);
  const [kepalaPuskesmas, setKepalaPuskesmas] = useState(puskesmasInfo.kepalaPuskesmas);
  const [nipKapus, setNipKapus] = useState(puskesmasInfo.nipKapus);
  const [tahunAnggaran, setTahunAnggaran] = useState(String(puskesmasInfo.tahunAnggaran));
  const [periodeAktif, setPeriodeAktif] = useState<PeriodeType>(puskesmasInfo.periodeAktif);
  const [isSavedPuskesmas, setIsSavedPuskesmas] = useState(false);

  // Filters for PJ tab
  const [searchPj, setSearchPj] = useState('');

  // Filters for Indikator tab
  const [searchIndikator, setSearchIndikator] = useState('');
  const [filterPjId, setFilterPjId] = useState<string>('all');
  const [filterKategori, setFilterKategori] = useState<string>('all');
  const [filterStatus, setFilterStatus] = useState<'all' | 'sudah_upload' | 'belum_upload'>('all');

  // Filters for Bukti Dukung tab
  const [searchBukti, setSearchBukti] = useState('');

  // Save profile changes
  const handleSaveProfile = (e: React.FormEvent) => {
    e.preventDefault();
    onUpdatePuskesmasInfo({
      namaPuskesmas: namaPuskesmas.trim(),
      alamat: alamat.trim(),
      kepalaPuskesmas: kepalaPuskesmas.trim(),
      nipKapus: nipKapus.trim(),
      tahunAnggaran: parseInt(tahunAnggaran, 10) || 2026,
      periodeAktif
    });
    setIsSavedPuskesmas(true);
    setTimeout(() => setIsSavedPuskesmas(false), 3000);
  };

  // Export JSON Database Dump
  const handleExportJson = () => {
    const dataDump = {
      version: '1.0',
      exportedAt: new Date().toISOString(),
      puskesmasInfo,
      pjList,
      indikatorList
    };

    const blob = new Blob([JSON.stringify(dataDump, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `Backup-eSAKIP-${puskesmasInfo.namaPuskesmas.replace(/\s+/g, '-')}-${new Date().toISOString().slice(0, 10)}.json`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  // Restore JSON Database
  const handleRestoreFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      try {
        const parsed = JSON.parse(event.target?.result as string);
        if (parsed.pjList && parsed.indikatorList && parsed.puskesmasInfo) {
          if (confirm(`Pulihkan database e-SAKIP dengan ${parsed.pjList.length} PJ dan ${parsed.indikatorList.length} Indikator? Data saat ini akan digantikan.`)) {
            onRestoreDatabase({
              pjList: parsed.pjList,
              indikatorList: parsed.indikatorList,
              info: parsed.puskesmasInfo
            });
            alert('Database berhasil dipulihkan!');
          }
        } else {
          alert('Format berkas JSON backup tidak sesuai.');
        }
      } catch (err) {
        alert('Gagal membaca berkas JSON backup.');
      }
    };
    reader.readAsText(file);
  };

  // Filtered lists
  const filteredPjList = pjList.filter(pj =>
    pj.nama.toLowerCase().includes(searchPj.toLowerCase()) ||
    pj.jabatan.toLowerCase().includes(searchPj.toLowerCase()) ||
    pj.unitKerja.toLowerCase().includes(searchPj.toLowerCase())
  );

  const filteredIndikatorList = indikatorList.filter(ind => {
    const matchSearch = 
      ind.namaIndikator.toLowerCase().includes(searchIndikator.toLowerCase()) ||
      ind.kodeIndikator.toLowerCase().includes(searchIndikator.toLowerCase()) ||
      ind.sasaranStrategis.toLowerCase().includes(searchIndikator.toLowerCase());

    const matchPj = filterPjId === 'all' || ind.pjId === filterPjId;
    const matchKategori = filterKategori === 'all' || ind.kategori === filterKategori;
    const matchStatus = filterStatus === 'all' || ind.statusUpload === filterStatus;

    return matchSearch && matchPj && matchKategori && matchStatus;
  });

  const listBukti = indikatorList.filter(ind => ind.statusUpload === 'sudah_upload' && ind.buktiDukung);
  const filteredBuktiList = listBukti.filter(ind => {
    const pj = pjList.find(p => p.id === ind.pjId);
    return (
      ind.namaIndikator.toLowerCase().includes(searchBukti.toLowerCase()) ||
      ind.kodeIndikator.toLowerCase().includes(searchBukti.toLowerCase()) ||
      (ind.buktiDukung?.namaFile || '').toLowerCase().includes(searchBukti.toLowerCase()) ||
      (pj?.nama || '').toLowerCase().includes(searchBukti.toLowerCase())
    );
  });

  const totalIndikator = indikatorList.length;
  const totalSudahUpload = listBukti.length;

  return (
    <div className="space-y-6">
      
      {/* Superadmin Executive Banner */}
      <div className="bg-[#2D3529] text-white rounded-3xl p-6 sm:p-7 shadow-lg border border-[#3E4939] relative overflow-hidden">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6 relative z-10">
          <div className="space-y-2">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#4A6741]/40 border border-[#698860]/40 text-xs font-bold text-[#D6E6D0]">
              <ShieldCheck className="w-4 h-4 text-[#A8C7A0]" />
              <span>Pusat Kendali Super Admin e-SAKIP</span>
            </div>
            
            <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-[#F9FBF7]">
              Kelola Seluruh Konten & Pengaturan Web
            </h2>
            
            <p className="text-[#D3DCD0] text-xs sm:text-sm max-w-2xl leading-relaxed">
              Anda memiliki hak akses penuh untuk mengelola identitas Puskesmas, menambah atau mengedit 
              Penanggung Jawab (PJ), master indikator target, mengaudit berkas bukti dukung, serta mencadangkan database.
            </p>
          </div>

          {/* Quick Metrics */}
          <div className="grid grid-cols-3 gap-3 bg-[#384333] p-3.5 rounded-2xl border border-[#485642] shrink-0 text-center">
            <div className="px-2">
              <div className="text-xl font-extrabold text-[#F9FBF7]">{pjList.length}</div>
              <div className="text-[10px] text-[#A8B6A2] font-semibold uppercase">Total PJ</div>
            </div>
            <div className="px-2 border-x border-[#485642]">
              <div className="text-xl font-extrabold text-[#F9FBF7]">{totalIndikator}</div>
              <div className="text-[10px] text-[#A8B6A2] font-semibold uppercase">Indikator</div>
            </div>
            <div className="px-2">
              <div className="text-xl font-extrabold text-[#A8C7A0]">{totalSudahUpload}</div>
              <div className="text-[10px] text-[#A8B6A2] font-semibold uppercase">Terunggah</div>
            </div>
          </div>
        </div>

        {/* Tab Navigation */}
        <div className="mt-6 pt-4 border-t border-[#43513E] flex flex-wrap items-center gap-2">
          <button
            onClick={() => setActiveTab('profil')}
            className={`inline-flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer ${
              activeTab === 'profil'
                ? 'bg-[#4A6741] text-white shadow-sm'
                : 'text-[#D3DCD0] hover:bg-[#384333] hover:text-white'
            }`}
          >
            <Building2 className="w-4 h-4" />
            <span>1. Profil Puskesmas</span>
          </button>

          <button
            onClick={() => setActiveTab('pj')}
            className={`inline-flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer ${
              activeTab === 'pj'
                ? 'bg-[#4A6741] text-white shadow-sm'
                : 'text-[#D3DCD0] hover:bg-[#384333] hover:text-white'
            }`}
          >
            <Users className="w-4 h-4" />
            <span>2. Kelola PJ Program ({pjList.length})</span>
          </button>

          <button
            onClick={() => setActiveTab('indikator')}
            className={`inline-flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer ${
              activeTab === 'indikator'
                ? 'bg-[#4A6741] text-white shadow-sm'
                : 'text-[#D3DCD0] hover:bg-[#384333] hover:text-white'
            }`}
          >
            <FileText className="w-4 h-4" />
            <span>3. Master Indikator ({totalIndikator})</span>
          </button>

          <button
            onClick={() => setActiveTab('bukti')}
            className={`inline-flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer ${
              activeTab === 'bukti'
                ? 'bg-[#4A6741] text-white shadow-sm'
                : 'text-[#D3DCD0] hover:bg-[#384333] hover:text-white'
            }`}
          >
            <FileCheck className="w-4 h-4" />
            <span>4. Audit Bukti Dukung ({totalSudahUpload})</span>
          </button>

          <button
            onClick={() => setActiveTab('database')}
            className={`inline-flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer ${
              activeTab === 'database'
                ? 'bg-[#4A6741] text-white shadow-sm'
                : 'text-[#D3DCD0] hover:bg-[#384333] hover:text-white'
            }`}
          >
            <Database className="w-4 h-4" />
            <span>5. Database & Cadangan</span>
          </button>
        </div>
      </div>

      {/* TAB 1: PROFIL PUSKESMAS */}
      {activeTab === 'profil' && (
        <div className="bg-white rounded-3xl p-6 sm:p-7 border border-[#E0E7D8] shadow-xs space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-[#E0E7D8] pb-4">
            <div>
              <h3 className="font-bold text-[#2D3529] text-lg flex items-center gap-2">
                <Building2 className="w-5 h-5 text-[#4A6741]" />
                <span>Pengaturan Profil & Identitas Puskesmas</span>
              </h3>
              <p className="text-xs text-[#8A9682]">
                Perubahan pada data ini akan langsung tampil di header, kartu laporan, serta kop ekspor Excel
              </p>
            </div>

            {isSavedPuskesmas && (
              <div className="inline-flex items-center gap-1.5 px-3 py-1 bg-[#ECF1E9] text-[#4A6741] rounded-xl text-xs font-bold border border-[#D9E3CC]">
                <CheckCircle2 className="w-4 h-4" />
                <span>Perubahan Disimpan!</span>
              </div>
            )}
          </div>

          <form onSubmit={handleSaveProfile} className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              
              <div className="space-y-1.5">
                <label className="text-xs font-bold text-[#2D3529] block">
                  Nama Puskesmas
                </label>
                <input
                  type="text"
                  value={namaPuskesmas}
                  onChange={(e) => setNamaPuskesmas(e.target.value)}
                  className="w-full px-3.5 py-2.5 bg-[#F9FBF7] border border-[#E0E7D8] rounded-xl text-[#2D3529] text-xs sm:text-sm font-bold focus:ring-2 focus:ring-[#4A6741] focus:bg-white focus:outline-hidden"
                  placeholder="Puskesmas Kecamatan Kepulauan Seribu Utara"
                  required
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-bold text-[#2D3529] block">
                  Alamat Lengkap Puskesmas
                </label>
                <input
                  type="text"
                  value={alamat}
                  onChange={(e) => setAlamat(e.target.value)}
                  className="w-full px-3.5 py-2.5 bg-[#F9FBF7] border border-[#E0E7D8] rounded-xl text-[#2D3529] text-xs sm:text-sm focus:ring-2 focus:ring-[#4A6741] focus:bg-white focus:outline-hidden"
                  placeholder="Jl. Kesehatan No. 1, Pulau Panggang"
                  required
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-bold text-[#2D3529] block">
                  Nama Kepala Puskesmas (Kapus)
                </label>
                <input
                  type="text"
                  value={kepalaPuskesmas}
                  onChange={(e) => setKepalaPuskesmas(e.target.value)}
                  className="w-full px-3.5 py-2.5 bg-[#F9FBF7] border border-[#E0E7D8] rounded-xl text-[#2D3529] text-xs sm:text-sm font-bold focus:ring-2 focus:ring-[#4A6741] focus:bg-white focus:outline-hidden"
                  placeholder="dr. H. Achmad Fauzi, M.K.M."
                  required
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-bold text-[#2D3529] block">
                  NIP Kepala Puskesmas
                </label>
                <input
                  type="text"
                  value={nipKapus}
                  onChange={(e) => setNipKapus(e.target.value)}
                  className="w-full px-3.5 py-2.5 bg-[#F9FBF7] border border-[#E0E7D8] rounded-xl text-[#2D3529] text-xs sm:text-sm font-mono focus:ring-2 focus:ring-[#4A6741] focus:bg-white focus:outline-hidden"
                  placeholder="19780512 200501 1 008"
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-bold text-[#2D3529] block">
                  Tahun Anggaran (TA)
                </label>
                <input
                  type="number"
                  value={tahunAnggaran}
                  onChange={(e) => setTahunAnggaran(e.target.value)}
                  className="w-full px-3.5 py-2.5 bg-[#F9FBF7] border border-[#E0E7D8] rounded-xl text-[#2D3529] text-xs sm:text-sm font-bold focus:ring-2 focus:ring-[#4A6741] focus:bg-white focus:outline-hidden"
                  placeholder="2026"
                  required
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-bold text-[#2D3529] block">
                  Periode Pelaporan Aktif
                </label>
                <select
                  value={periodeAktif}
                  onChange={(e) => setPeriodeAktif(e.target.value as PeriodeType)}
                  className="w-full px-3.5 py-2.5 bg-[#F9FBF7] border border-[#E0E7D8] rounded-xl text-[#2D3529] text-xs sm:text-sm font-bold focus:ring-2 focus:ring-[#4A6741] focus:bg-white focus:outline-hidden"
                >
                  <option value="TW1">Triwulan I (TW1)</option>
                  <option value="TW2">Triwulan II (TW2)</option>
                  <option value="TW3">Triwulan III (TW3)</option>
                  <option value="TW4">Triwulan IV (TW4)</option>
                  <option value="Tahunan">Tahunan</option>
                </select>
              </div>

            </div>

            <div className="pt-4 border-t border-[#E0E7D8] flex justify-end">
              <button
                type="submit"
                className="px-6 py-2.5 bg-[#4A6741] hover:bg-[#3D5535] text-white font-bold text-xs rounded-xl shadow-md shadow-[#4A674133] cursor-pointer inline-flex items-center gap-2 transition-all"
              >
                <Save className="w-4 h-4" />
                <span>Simpan Perubahan Profil Puskesmas</span>
              </button>
            </div>
          </form>
        </div>
      )}

      {/* TAB 2: KELOLA PENANGGUNG JAWAB (PJ) */}
      {activeTab === 'pj' && (
        <div className="bg-white rounded-3xl p-6 sm:p-7 border border-[#E0E7D8] shadow-xs space-y-5">
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 border-b border-[#E0E7D8] pb-4">
            <div>
              <h3 className="font-bold text-[#2D3529] text-lg flex items-center gap-2">
                <Users className="w-5 h-5 text-[#4A6741]" />
                <span>Daftar Penanggung Jawab (PJ) Program</span>
              </h3>
              <p className="text-xs text-[#8A9682]">
                Kelola, ekspor data PJ ke Excel, atau impor penanggung jawab secara massal
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              {/* Unduh Format Template */}
              <button
                type="button"
                onClick={downloadPjExcelTemplate}
                title="Unduh format template Excel kosong untuk data PJ"
                className="px-3 py-2 bg-[#F0F4ED] hover:bg-[#E5ECE0] text-[#5D6D56] hover:text-[#4A6741] text-xs font-bold rounded-xl border border-[#D9E3CC] cursor-pointer inline-flex items-center gap-1.5 transition-all"
              >
                <Download className="w-3.5 h-3.5" />
                <span>Template Excel</span>
              </button>

              {/* Inport Data PJ */}
              <button
                type="button"
                onClick={() => setIsPjImportModalOpen(true)}
                title="Impor data Penanggung Jawab dari berkas Excel/CSV"
                className="px-3.5 py-2 bg-[#ECF1E9] hover:bg-[#DCE4D6] text-[#4A6741] text-xs font-bold rounded-xl border border-[#D9E3CC] cursor-pointer inline-flex items-center gap-1.5 transition-all shadow-xs"
              >
                <Upload className="w-3.5 h-3.5" />
                <span>Inport Data PJ</span>
              </button>

              {/* Eksport Data PJ */}
              <button
                type="button"
                onClick={() => exportPjListToExcel(pjList, indikatorList, puskesmasInfo)}
                title="Ekspor seluruh daftar PJ beserta rekap progres ke file Excel (.xlsx)"
                className="px-3.5 py-2 bg-[#2D3529] hover:bg-[#1E241B] text-white text-xs font-bold rounded-xl shadow-xs cursor-pointer inline-flex items-center gap-1.5 transition-all"
              >
                <FileSpreadsheet className="w-3.5 h-3.5 text-[#A8C7A0]" />
                <span>Eksport Data PJ</span>
              </button>

              {/* Tambah PJ Baru */}
              <button
                type="button"
                onClick={() => onOpenPjModal(null)}
                className="px-4 py-2 bg-[#4A6741] hover:bg-[#3D5535] text-white text-xs font-bold rounded-xl shadow-md shadow-[#4A674133] cursor-pointer inline-flex items-center gap-1.5 transition-all"
              >
                <Plus className="w-4 h-4" />
                <span>Tambah PJ Baru</span>
              </button>
            </div>
          </div>

          {/* Search bar & Voice Input */}
          <div className="flex items-center justify-between gap-3">
            <div className="relative w-full max-w-md flex items-center gap-2">
              <div className="relative flex-1">
                <Search className="w-4 h-4 text-[#8A9682] absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  placeholder="Cari nama PJ, jabatan, unit kerja..."
                  value={searchPj}
                  onChange={(e) => setSearchPj(e.target.value)}
                  className="w-full pl-9 pr-3.5 py-2 text-xs bg-[#F9FBF7] border border-[#E0E7D8] rounded-xl text-[#2D3529] focus:outline-hidden focus:ring-2 focus:ring-[#4A6741]"
                />
              </div>
              <VoiceInputButton
                onTranscript={(text) => setSearchPj(text)}
                currentValue={searchPj}
                mode="replace"
                title="Bicara untuk cari PJ"
              />
            </div>
            <div className="text-xs font-semibold text-[#8A9682]">
              Total: <strong>{filteredPjList.length} PJ</strong>
            </div>
          </div>

          {/* Table of PJs */}
          <div className="overflow-x-auto border border-[#E0E7D8] rounded-2xl">
            <table className="w-full text-left text-xs border-collapse">
              <thead>
                <tr className="bg-[#F0F4ED] border-b border-[#E0E7D8] text-[#5D6D56] font-bold uppercase tracking-wider text-[10px]">
                  <th className="py-3.5 px-3.5">No</th>
                  <th className="py-3.5 px-3.5">Nama & NIP</th>
                  <th className="py-3.5 px-3.5">Program / Jabatan</th>
                  <th className="py-3.5 px-3.5">Kategori</th>
                  <th className="py-3.5 px-3.5 text-center">Indikator</th>
                  <th className="py-3.5 px-3.5 text-center">Kontak</th>
                  <th className="py-3.5 px-3.5 text-right">Aksi Superadmin</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E0E7D8]">
                {filteredPjList.map((pj, idx) => {
                  const pjIndicators = indikatorList.filter(i => i.pjId === pj.id);
                  const uploaded = pjIndicators.filter(i => i.statusUpload === 'sudah_upload').length;

                  return (
                    <tr key={pj.id} className="hover:bg-[#F9FBF7] transition-colors">
                      <td className="py-3.5 px-3.5 text-[#8A9682] font-medium">
                        {idx + 1}
                      </td>

                      <td className="py-3.5 px-3.5">
                        <div className="flex items-center gap-2.5">
                          <div 
                            style={{ backgroundColor: pj.avatarColor || '#4A6741' }}
                            className="w-8 h-8 rounded-xl text-white font-bold flex items-center justify-center text-xs shrink-0"
                          >
                            {pj.nama.charAt(0)}
                          </div>
                          <div>
                            <div className="font-bold text-[#2D3529]">{pj.nama}</div>
                            {pj.nip && <div className="text-[10px] text-[#8A9682]">NIP: {pj.nip}</div>}
                          </div>
                        </div>
                      </td>

                      <td className="py-3.5 px-3.5">
                        <div className="font-bold text-[#3D4439]">{pj.jabatan}</div>
                        <div className="text-[11px] text-[#8A9682]">{pj.unitKerja}</div>
                      </td>

                      <td className="py-3.5 px-3.5">
                        <span className="text-[10px] font-bold text-[#5D6D56] bg-[#F0F4ED] px-2.5 py-0.5 rounded-full border border-[#D9E3CC]">
                          {pj.kategori}
                        </span>
                      </td>

                      <td className="py-3.5 px-3.5 text-center">
                        <div className="font-bold text-[#2D3529]">
                          {uploaded}/{pjIndicators.length}
                        </div>
                        <div className="text-[10px] text-[#8A9682]">
                          {pjIndicators.length > 0 ? `${Math.round((uploaded / pjIndicators.length) * 100)}%` : '0%'}
                        </div>
                      </td>

                      <td className="py-3.5 px-3.5 text-center text-[#8A9682]">
                        {pj.kontak || '-'}
                      </td>

                      <td className="py-3.5 px-3.5 text-right">
                        <div className="flex items-center justify-end gap-1.5">
                          <button
                            onClick={() => onSwitchToPjView(pj)}
                            title="Buka tampilan upload indikator PJ ini"
                            className="p-1.5 text-[#4A6741] hover:bg-[#F0F4ED] rounded-lg transition-colors cursor-pointer"
                          >
                            <Eye className="w-4 h-4" />
                          </button>

                          <button
                            onClick={() => onOpenPjModal(pj)}
                            title="Edit data PJ"
                            className="p-1.5 text-[#2D3529] hover:bg-[#F0F4ED] rounded-lg transition-colors cursor-pointer"
                          >
                            <Edit3 className="w-4 h-4" />
                          </button>

                          <button
                            onClick={() => {
                              if (confirm(`Hapus Penanggung Jawab "${pj.nama}"? Perhatian: Indikator yang diasosiasikan dengan PJ ini akan tetap ada namun perlu dialihkan.`)) {
                                onDeletePj(pj.id);
                              }
                            }}
                            title="Hapus PJ"
                            className="p-1.5 text-rose-500 hover:bg-rose-50 rounded-lg transition-colors cursor-pointer"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* TAB 3: MASTER INDIKATOR */}
      {activeTab === 'indikator' && (
        <div className="bg-white rounded-3xl p-6 sm:p-7 border border-[#E0E7D8] shadow-xs space-y-5">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-[#E0E7D8] pb-4">
            <div>
              <h3 className="font-bold text-[#2D3529] text-lg flex items-center gap-2">
                <FileText className="w-5 h-5 text-[#4A6741]" />
                <span>Master Indikator Kinerja e-SAKIP</span>
              </h3>
              <p className="text-xs text-[#8A9682]">
                Kelola sasaran strategis, nama indikator, target, satuan, dan PJ pengampu
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              {/* Unduh Template */}
              <button
                onClick={() => downloadIndikatorExcelTemplate()}
                title="Unduh Format Template Excel (.xlsx) untuk Indikator"
                className="px-3 py-2 bg-white hover:bg-[#F0F4ED] text-[#5D6D56] hover:text-[#4A6741] border border-[#E0E7D8] hover:border-[#4A67414D] text-xs font-bold rounded-xl cursor-pointer inline-flex items-center gap-1.5 transition-all shadow-xs"
              >
                <Download className="w-4 h-4 text-[#8A9682]" />
                <span className="hidden sm:inline">Format Template</span>
              </button>

              {/* Inport Excel */}
              <button
                onClick={() => setIsIndikatorImportModalOpen(true)}
                title="Inport Data Indikator dari Excel (.xlsx / .csv)"
                className="px-3.5 py-2 bg-[#F0F4ED] hover:bg-[#E2EBDC] text-[#4A6741] border border-[#4A674133] text-xs font-bold rounded-xl cursor-pointer inline-flex items-center gap-1.5 transition-all shadow-xs"
              >
                <Upload className="w-4 h-4" />
                <span>Inport Excel</span>
              </button>

              {/* Eksport Excel */}
              <button
                onClick={() => {
                  const targetPjObj = pjList.find(p => p.id === filterPjId);
                  exportIndikatorListToExcel(filteredIndikatorList, pjList, puskesmasInfo, {
                    search: searchIndikator.trim() || undefined,
                    pjName: targetPjObj ? targetPjObj.nama : undefined,
                    kategori: filterKategori !== 'all' ? filterKategori : undefined,
                    status: filterStatus !== 'all' ? (filterStatus === 'sudah_upload' ? 'Sudah Upload' : 'Belum Upload') : undefined
                  });
                }}
                title="Eksport Daftar Indikator ke File Excel (.xlsx)"
                className="px-3.5 py-2 bg-white hover:bg-[#F0F4ED] text-[#2D3529] hover:text-[#4A6741] border border-[#D0DBC7] text-xs font-bold rounded-xl cursor-pointer inline-flex items-center gap-1.5 transition-all shadow-xs"
              >
                <FileSpreadsheet className="w-4 h-4 text-[#4A6741]" />
                <span>Eksport Excel</span>
              </button>

              {/* Tambah Indikator Baru */}
              <button
                onClick={() => onOpenIndikatorModal(null)}
                className="px-4 py-2 bg-[#4A6741] hover:bg-[#3D5535] text-white text-xs font-bold rounded-xl shadow-md shadow-[#4A674133] cursor-pointer inline-flex items-center gap-1.5 transition-all"
              >
                <Plus className="w-4 h-4" />
                <span>Tambah Indikator</span>
              </button>
            </div>
          </div>

          {/* Filters Bar */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5">
            <div className="relative flex items-center gap-1.5">
              <div className="relative flex-1">
                <Search className="w-4 h-4 text-[#8A9682] absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  placeholder="Cari indikator / kode..."
                  value={searchIndikator}
                  onChange={(e) => setSearchIndikator(e.target.value)}
                  className="w-full pl-9 pr-3 py-2 text-xs bg-[#F9FBF7] border border-[#E0E7D8] rounded-xl text-[#2D3529] focus:outline-hidden focus:ring-2 focus:ring-[#4A6741]"
                />
              </div>
              <VoiceInputButton
                onTranscript={(text) => setSearchIndikator(text)}
                currentValue={searchIndikator}
                mode="replace"
                title="Bicara cari indikator"
              />
            </div>

            <div>
              <select
                value={filterPjId}
                onChange={(e) => setFilterPjId(e.target.value)}
                className="w-full px-3 py-2 text-xs bg-[#F9FBF7] border border-[#E0E7D8] rounded-xl text-[#2D3529] font-semibold focus:outline-hidden"
              >
                <option value="all">Semua Penanggung Jawab</option>
                {pjList.map(pj => (
                  <option key={pj.id} value={pj.id}>{pj.nama} ({pj.jabatan})</option>
                ))}
              </select>
            </div>

            <div>
              <select
                value={filterKategori}
                onChange={(e) => setFilterKategori(e.target.value)}
                className="w-full px-3 py-2 text-xs bg-[#F9FBF7] border border-[#E0E7D8] rounded-xl text-[#2D3529] font-semibold focus:outline-hidden"
              >
                <option value="all">Semua Kategori Klaster</option>
                <option value="UKM Esensial">UKM Esensial</option>
                <option value="UKM Pengembangan">UKM Pengembangan</option>
                <option value="UKP & Farmasi">UKP & Farmasi</option>
                <option value="Tata Usaha & Manajemen">Tata Usaha & Manajemen</option>
                <option value="Mutu & Keselamatan">Mutu & Keselamatan</option>
                <option value="Program Prioritas Nasional">Program Prioritas Nasional</option>
              </select>
            </div>

            <div>
              <select
                value={filterStatus}
                onChange={(e) => setFilterStatus(e.target.value as any)}
                className="w-full px-3 py-2 text-xs bg-[#F9FBF7] border border-[#E0E7D8] rounded-xl text-[#2D3529] font-semibold focus:outline-hidden"
              >
                <option value="all">Semua Status Upload</option>
                <option value="sudah_upload">Sudah Upload Bukti</option>
                <option value="belum_upload">Belum Upload Bukti</option>
              </select>
            </div>
          </div>

          {/* Table of Indicators */}
          <div className="overflow-x-auto border border-[#E0E7D8] rounded-2xl">
            <table className="w-full text-left text-xs border-collapse">
              <thead>
                <tr className="bg-[#F0F4ED] border-b border-[#E0E7D8] text-[#5D6D56] font-bold uppercase tracking-wider text-[10px]">
                  <th className="py-3.5 px-3">Kode</th>
                  <th className="py-3.5 px-3">Indikator & Sasaran</th>
                  <th className="py-3.5 px-3">PJ Pengampu</th>
                  <th className="py-3.5 px-3 text-center">Target</th>
                  <th className="py-3.5 px-3 text-center">Realisasi</th>
                  <th className="py-3.5 px-3 text-center">Status</th>
                  <th className="py-3.5 px-3 text-right">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E0E7D8]">
                {filteredIndikatorList.map((ind) => {
                  const pj = pjList.find(p => p.id === ind.pjId);
                  const isUploaded = ind.statusUpload === 'sudah_upload';

                  return (
                    <tr key={ind.id} className="hover:bg-[#F9FBF7] transition-colors">
                      <td className="py-3.5 px-3 font-mono font-bold text-[#4A6741]">
                        {ind.kodeIndikator}
                      </td>

                      <td className="py-3.5 px-3 max-w-xs sm:max-w-md">
                        <div className="font-bold text-[#2D3529] leading-snug">{ind.namaIndikator}</div>
                        <div className="text-[11px] text-[#8A9682]">Sasaran: {ind.sasaranStrategis}</div>
                      </td>

                      <td className="py-3.5 px-3">
                        <div className="font-semibold text-[#2D3529]">{pj?.nama || 'PJ Tidak Ditemukan'}</div>
                        <div className="text-[10px] text-[#8A9682]">{pj?.jabatan}</div>
                      </td>

                      <td className="py-3.5 px-3 text-center font-bold text-[#2D3529]">
                        {ind.target} {ind.satuan}
                      </td>

                      <td className="py-3.5 px-3 text-center font-bold">
                        {ind.realisasi !== undefined ? (
                          <span className="text-[#4A6741]">{ind.realisasi} {ind.satuan}</span>
                        ) : (
                          <span className="text-[#8A9682]">-</span>
                        )}
                      </td>

                      <td className="py-3.5 px-3 text-center">
                        {isUploaded ? (
                          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-[#ECF1E9] text-[#4A6741] border border-[#D9E3CC]">
                            <CheckCircle2 className="w-3 h-3" />
                            <span>Sudah Upload</span>
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-amber-50 text-amber-800 border border-amber-200">
                            <span>Belum Upload</span>
                          </span>
                        )}
                      </td>

                      <td className="py-3.5 px-3 text-right">
                        <div className="flex items-center justify-end gap-1.5">
                          <button
                            onClick={() => onOpenIndikatorModal(ind)}
                            title="Edit Indikator"
                            className="p-1.5 text-[#2D3529] hover:bg-[#F0F4ED] rounded-lg transition-colors cursor-pointer"
                          >
                            <Edit3 className="w-4 h-4" />
                          </button>

                          {isUploaded && (
                            <button
                              onClick={() => {
                                if (confirm(`Reset status upload untuk indikator "${ind.kodeIndikator}"? Bukti dukung akan dihapus.`)) {
                                  onResetIndikatorUpload(ind.id);
                                }
                              }}
                              title="Reset Bukti Dukung"
                              className="p-1.5 text-amber-600 hover:bg-amber-50 rounded-lg transition-colors cursor-pointer"
                            >
                              <RotateCcw className="w-4 h-4" />
                            </button>
                          )}

                          <button
                            onClick={() => {
                              if (confirm(`Hapus indikator "${ind.kodeIndikator} - ${ind.namaIndikator}"?`)) {
                                onDeleteIndikator(ind.id);
                              }
                            }}
                            title="Hapus Indikator"
                            className="p-1.5 text-rose-500 hover:bg-rose-50 rounded-lg transition-colors cursor-pointer"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* TAB 4: AUDIT BUKTI DUKUNG */}
      {activeTab === 'bukti' && (
        <div className="bg-white rounded-3xl p-6 sm:p-7 border border-[#E0E7D8] shadow-xs space-y-5">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-[#E0E7D8] pb-4">
            <div>
              <h3 className="font-bold text-[#2D3529] text-lg flex items-center gap-2">
                <FileCheck className="w-5 h-5 text-[#4A6741]" />
                <span>Audit Berkas & Tautan Bukti Dukung</span>
              </h3>
              <p className="text-xs text-[#8A9682]">
                Daftar seluruh berkas file dan tautan Google Drive yang telah diunggah oleh Penanggung Jawab
              </p>
            </div>

            <div className="text-xs font-bold text-[#4A6741] bg-[#ECF1E9] px-3 py-1.5 rounded-xl border border-[#D9E3CC]">
              {listBukti.length} dari {totalIndikator} Indikator Terpenuhi ({Math.round((listBukti.length / (totalIndikator || 1)) * 100)}%)
            </div>
          </div>

          <div className="relative w-full max-w-md flex items-center gap-2">
            <div className="relative flex-1">
              <Search className="w-4 h-4 text-[#8A9682] absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                placeholder="Cari berkas / indikator / PJ..."
                value={searchBukti}
                onChange={(e) => setSearchBukti(e.target.value)}
                className="w-full pl-9 pr-3.5 py-2 text-xs bg-[#F9FBF7] border border-[#E0E7D8] rounded-xl text-[#2D3529] focus:outline-hidden focus:ring-2 focus:ring-[#4A6741]"
              />
            </div>
            <VoiceInputButton
              onTranscript={(text) => setSearchBukti(text)}
              currentValue={searchBukti}
              mode="replace"
              title="Bicara cari berkas bukti"
            />
          </div>

          {/* Table of Evidence Files */}
          <div className="overflow-x-auto border border-[#E0E7D8] rounded-2xl">
            <table className="w-full text-left text-xs border-collapse">
              <thead>
                <tr className="bg-[#F0F4ED] border-b border-[#E0E7D8] text-[#5D6D56] font-bold uppercase tracking-wider text-[10px]">
                  <th className="py-3.5 px-3">Kode</th>
                  <th className="py-3.5 px-3">Nama Indikator</th>
                  <th className="py-3.5 px-3">PJ Program</th>
                  <th className="py-3.5 px-3">Dokumen / Tautan Bukti</th>
                  <th className="py-3.5 px-3 text-center">Waktu Upload</th>
                  <th className="py-3.5 px-3 text-center">Verifikasi Kapus</th>
                  <th className="py-3.5 px-3 text-right">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E0E7D8]">
                {filteredBuktiList.map((ind) => {
                  const pj = pjList.find(p => p.id === ind.pjId);
                  const bukti = ind.buktiDukung!;

                  return (
                    <tr key={ind.id} className="hover:bg-[#F9FBF7] transition-colors">
                      <td className="py-3.5 px-3 font-mono font-bold text-[#4A6741]">
                        {ind.kodeIndikator}
                      </td>

                      <td className="py-3.5 px-3 max-w-xs">
                        <div className="font-bold text-[#2D3529] truncate">{ind.namaIndikator}</div>
                        <div className="text-[10px] text-[#8A9682]">Target: {ind.target} {ind.satuan} | Realisasi: {ind.realisasi || '-'}</div>
                      </td>

                      <td className="py-3.5 px-3">
                        <div className="font-semibold text-[#2D3529]">{pj?.nama}</div>
                        <div className="text-[10px] text-[#8A9682]">{pj?.jabatan}</div>
                      </td>

                      <td className="py-3.5 px-3 max-w-xs">
                        {bukti.linkDrive ? (
                          <a
                            href={bukti.linkDrive}
                            target="_blank"
                            rel="noreferrer"
                            className="inline-flex items-center gap-1.5 text-blue-700 hover:underline font-bold"
                          >
                            <ExternalLink className="w-3.5 h-3.5 shrink-0" />
                            <span className="truncate">{bukti.namaFile || 'Tautan Google Drive'}</span>
                          </a>
                        ) : (
                          <div className="flex items-center gap-1.5 text-[#2D3529] font-medium">
                            <FileText className="w-3.5 h-3.5 text-[#4A6741] shrink-0" />
                            <span className="truncate">{bukti.namaFile}</span>
                            {bukti.ukuranFile && <span className="text-[10px] text-[#8A9682]">({bukti.ukuranFile})</span>}
                          </div>
                        )}

                        {bukti.catatan && (
                          <div className="text-[10px] text-[#5D6D56] italic mt-0.5 line-clamp-1">
                            Catatan: &ldquo;{bukti.catatan}&rdquo;
                          </div>
                        )}
                      </td>

                      <td className="py-3.5 px-3 text-center text-[10px] text-[#8A9682]">
                        {new Date(bukti.tanggalUpload).toLocaleDateString('id-ID', {
                          day: 'numeric',
                          month: 'short',
                          year: 'numeric',
                          hour: '2-digit',
                          minute: '2-digit'
                        })}
                      </td>

                      <td className="py-3.5 px-3 text-center">
                        {ind.diverifikasiKapus ? (
                          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-[#ECF1E9] text-[#4A6741]">
                            <CheckCircle2 className="w-3 h-3" />
                            <span>Terverifikasi</span>
                          </span>
                        ) : (
                          <button
                            onClick={() => onVerifyIndikator(ind.id)}
                            className="px-2.5 py-1 text-[10px] font-bold text-[#4A6741] bg-[#F0F4ED] hover:bg-[#E5ECE0] rounded-lg border border-[#D9E3CC] cursor-pointer"
                          >
                            Tandai Verifikasi
                          </button>
                        )}
                      </td>

                      <td className="py-3.5 px-3 text-right">
                        <button
                          onClick={() => {
                            if (confirm(`Hapus berkas bukti dukung untuk "${ind.kodeIndikator}"? Status akan kembali menjadi Belum Upload.`)) {
                              onResetIndikatorUpload(ind.id);
                            }
                          }}
                          className="p-1.5 text-rose-500 hover:bg-rose-50 rounded-lg transition-colors cursor-pointer"
                          title="Hapus Bukti Dukung"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          {filteredBuktiList.length === 0 && (
            <div className="text-center py-8 text-[#8A9682] text-xs">
              Belum ada berkas bukti dukung yang cocok dengan pencarian.
            </div>
          )}
        </div>
      )}

      {/* TAB 5: DATABASE & CADANGAN */}
      {activeTab === 'database' && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          
          {/* Card 1: Backup & Restore JSON */}
          <div className="bg-white rounded-3xl p-6 sm:p-7 border border-[#E0E7D8] shadow-xs space-y-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-2xl bg-[#ECF1E9] text-[#4A6741] flex items-center justify-center">
                <Database className="w-5 h-5" />
              </div>
              <div>
                <h4 className="font-bold text-[#2D3529] text-base">
                  Cadangkan & Pulihkan Database
                </h4>
                <p className="text-xs text-[#8A9682]">
                  Simpan seluruh data e-SAKIP ke file JSON atau pulihkan data dari file sebelumnya
                </p>
              </div>
            </div>

            <div className="space-y-3 pt-2">
              <button
                onClick={handleExportJson}
                className="w-full py-3 px-4 bg-[#F0F4ED] hover:bg-[#E5ECE0] border border-[#D9E3CC] rounded-2xl font-bold text-xs text-[#4A6741] flex items-center justify-center gap-2 cursor-pointer transition-colors"
              >
                <Download className="w-4 h-4" />
                <span>Unduh Cadangan Lengkap (.json)</span>
              </button>

              <label className="w-full py-3 px-4 bg-[#F9FBF7] hover:bg-[#F0F4ED] border border-[#E0E7D8] rounded-2xl font-bold text-xs text-[#2D3529] flex items-center justify-center gap-2 cursor-pointer transition-colors">
                <Upload className="w-4 h-4 text-[#8A9682]" />
                <span>Pulihkan dari File Backup (.json)</span>
                <input
                  type="file"
                  accept=".json"
                  onChange={handleRestoreFile}
                  className="hidden"
                />
              </label>
            </div>
          </div>

          {/* Card 2: Excel Synchronization */}
          <div className="bg-white rounded-3xl p-6 sm:p-7 border border-[#E0E7D8] shadow-xs space-y-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-2xl bg-[#ECF1E9] text-[#4A6741] flex items-center justify-center">
                <FileSpreadsheet className="w-5 h-5" />
              </div>
              <div>
                <h4 className="font-bold text-[#2D3529] text-base">
                  Impor & Ekspor Excel
                </h4>
                <p className="text-xs text-[#8A9682]">
                  Sinkronisasi indikator dari file Excel dinas atau ekspor rekapitulasi 3 sheet
                </p>
              </div>
            </div>

            <div className="pt-2">
              <button
                onClick={onOpenExcelModal}
                className="w-full py-3 px-4 bg-[#4A6741] hover:bg-[#3D5535] text-white rounded-2xl font-bold text-xs flex items-center justify-center gap-2 shadow-md shadow-[#4A674133] cursor-pointer transition-all"
              >
                <FileSpreadsheet className="w-4 h-4" />
                <span>Buka Manajer Excel Indikator</span>
              </button>
            </div>
          </div>

          {/* Card 3: Danger Zone / Reset Database */}
          <div className="bg-white rounded-3xl p-6 sm:p-7 border border-rose-200 shadow-xs space-y-4 md:col-span-2">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-2xl bg-rose-50 text-rose-600 flex items-center justify-center">
                <AlertTriangle className="w-5 h-5" />
              </div>
              <div>
                <h4 className="font-bold text-rose-900 text-base">
                  Zona Bahaya: Reset Database Default
                </h4>
                <p className="text-xs text-rose-700">
                  Mengembalikan seluruh data Puskesmas, Penanggung Jawab, dan Indikator ke susunan bawaan sistem
                </p>
              </div>
            </div>

            <div className="pt-2 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
              <p className="text-xs text-[#8A9682] max-w-lg">
                Tindakan ini akan menghapus semua file bukti dukung yang sudah diunggah dan mengatur ulang indikator ke standar awal. Pastikan Anda telah mengunduh file cadangan jika diperlukan.
              </p>

              <button
                onClick={() => {
                  if (confirm('PERINGATAN: Apakah Anda yakin ingin mereset SELURUH data e-SAKIP ke bawaan awal? Semua upload bukti dukung saat ini akan dibersihkan.')) {
                    onResetAllData();
                    alert('Data e-SAKIP telah berhasil direset ke standar bawaan.');
                  }
                }}
                className="px-5 py-2.5 bg-rose-600 hover:bg-rose-700 text-white font-bold text-xs rounded-xl cursor-pointer shadow-sm shrink-0 transition-colors inline-flex items-center gap-2"
              >
                <RotateCcw className="w-4 h-4" />
                <span>Reset ke Standar Puskesmas</span>
              </button>
            </div>
          </div>

        </div>
      )}

      {/* Modal Impor Penanggung Jawab (PJ) */}
      <PjImportModal
        isOpen={isPjImportModalOpen}
        onClose={() => setIsPjImportModalOpen(false)}
        currentPjCount={pjList.length}
        onImportSuccess={(importedPjList, mode) => {
          if (onBatchImportPj) {
            onBatchImportPj(importedPjList, mode);
          } else {
            // Default fallback
            importedPjList.forEach(pj => onAddPj(pj));
          }
        }}
      />

      {/* Modal Impor Master Indikator */}
      <IndikatorImportModal
        isOpen={isIndikatorImportModalOpen}
        onClose={() => setIsIndikatorImportModalOpen(false)}
        existingPjList={pjList}
        currentIndikatorCount={indikatorList.length}
        onImportSuccess={(importedIndikators, newPjs, mode) => {
          if (onBatchImportIndikator) {
            onBatchImportIndikator(importedIndikators, newPjs, mode);
          } else {
            // Fallback
            importedIndikators.forEach(ind => onEditIndikator(ind));
          }
        }}
      />

    </div>
  );
};
