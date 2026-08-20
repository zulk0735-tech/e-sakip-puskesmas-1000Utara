import React, { useState } from 'react';
import { 
  ArrowLeft, 
  UploadCloud, 
  CheckCircle2, 
  AlertCircle, 
  FileText, 
  ExternalLink, 
  Plus, 
  Edit3, 
  Trash2, 
  Eye, 
  CheckCircle,
  FileCheck,
  Calendar,
  Layers,
  Sparkles,
  Info,
  Search
} from 'lucide-react';
import { PenanggungJawab, Indikator, PeriodeType } from '../types';
import { VoiceInputButton } from './VoiceInputButton';

interface PjDetailViewProps {
  pj: PenanggungJawab;
  indikatorList: Indikator[];
  onBack: () => void;
  onOpenUploadModal: (indikator: Indikator) => void;
  onDeleteBukti: (indikatorId: string) => void;
  onAddNewIndikator: (pjId: string) => void;
  onEditIndikator: (indikator: Indikator) => void;
}

export const PjDetailView: React.FC<PjDetailViewProps> = ({
  pj,
  indikatorList,
  onBack,
  onOpenUploadModal,
  onDeleteBukti,
  onAddNewIndikator,
  onEditIndikator,
}) => {
  const [filterStatus, setFilterStatus] = useState<'semua' | 'belum_upload' | 'sudah_upload'>('semua');
  const [searchQuery, setSearchQuery] = useState('');
  const [previewBukti, setPreviewBukti] = useState<{ namaFile: string; dataUrl?: string; linkDrive?: string; catatan?: string } | null>(null);

  // Indicators belonging to this PJ
  const pjIndikators = indikatorList.filter((ind) => ind.pjId === pj.id);
  const total = pjIndikators.length;
  const uploadedCount = pjIndikators.filter((ind) => ind.statusUpload === 'sudah_upload').length;
  const pendingCount = total - uploadedCount;
  const percentComplete = total > 0 ? Math.round((uploadedCount / total) * 100) : 0;

  // Filtered by status and search query
  const filteredIndikators = pjIndikators.filter((ind) => {
    const matchesStatus = 
      filterStatus === 'semua' ||
      (filterStatus === 'belum_upload' && ind.statusUpload === 'belum_upload') ||
      (filterStatus === 'sudah_upload' && ind.statusUpload === 'sudah_upload');

    const matchesSearch = 
      !searchQuery.trim() ||
      ind.namaIndikator.toLowerCase().includes(searchQuery.toLowerCase()) ||
      ind.kodeIndikator.toLowerCase().includes(searchQuery.toLowerCase()) ||
      ind.sasaranStrategis.toLowerCase().includes(searchQuery.toLowerCase());

    return matchesStatus && matchesSearch;
  });

  return (
    <div className="space-y-6">
      {/* Navigation Breadcrumb & Back button */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <button
          onClick={onBack}
          className="inline-flex items-center gap-2 px-4 py-2 text-xs sm:text-sm font-bold text-[#3D4439] bg-white hover:bg-[#F5F8F2] border border-[#E0E7D8] rounded-xl shadow-xs transition-colors cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4 text-[#4A6741]" />
          <span>Kembali ke Daftar Penanggung Jawab</span>
        </button>

        <div className="flex items-center gap-2">
          <button
            onClick={() => onAddNewIndikator(pj.id)}
            className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-bold text-[#4A6741] bg-[#F0F4ED] hover:bg-[#E5ECE0] border border-[#D9E3CC] rounded-xl transition-colors cursor-pointer"
          >
            <Plus className="w-4 h-4 text-[#4A6741]" />
            <span>Tambah Indikator</span>
          </button>
        </div>
      </div>

      {/* PJ Profile & Progress Hero Banner */}
      <div className="bg-white rounded-2xl border border-[#E0E7D8] shadow-sm p-6 sm:p-7 relative overflow-hidden">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          
          {/* PJ Bio */}
          <div className="flex items-start gap-4">
            <div className="w-16 h-16 rounded-2xl bg-[#DCE4D6] text-[#4A6741] flex items-center justify-center font-bold text-2xl shadow-sm shrink-0 border border-[#D9E3CC]">
              {pj.nama.split(' ').slice(0, 2).map(n => n[0]).join('')}
            </div>
            
            <div className="space-y-1">
              <div className="flex flex-wrap items-center gap-2">
                <span className="text-[10px] font-bold uppercase tracking-wider text-[#4A6741] bg-[#F0F4ED] px-2.5 py-0.5 rounded-full border border-[#D9E3CC]">
                  {pj.kategori}
                </span>
                {pj.nip && (
                  <span className="text-xs text-[#8A9682] bg-[#F9FBF7] px-2 py-0.5 rounded-md border border-[#E0E7D8]">
                    NIP: {pj.nip}
                  </span>
                )}
              </div>
              
              <h2 className="text-xl sm:text-2xl font-bold text-[#2D3529]">
                {pj.nama}
              </h2>
              
              <div className="text-sm font-semibold text-[#5D6D56]">
                {pj.jabatan}
              </div>
              
              <div className="text-xs text-[#8A9682] flex items-center gap-2">
                <span>📍 Unit Kerja: {pj.unitKerja}</span>
                {pj.kontak && <span>&bull; 📞 {pj.kontak}</span>}
              </div>
            </div>
          </div>

          {/* Quick Progress Card */}
          <div className="bg-[#F0F4ED] rounded-2xl p-4 sm:p-5 border border-[#D9E3CC] min-w-[260px] space-y-3">
            <div className="flex items-center justify-between text-xs font-semibold text-[#3D4439]">
              <span>Kelengkapan Bukti:</span>
              <span className={`px-2.5 py-0.5 rounded-full text-xs font-bold ${
                percentComplete === 100 
                  ? 'bg-[#ECF1E9] text-[#4A6741] border border-[#D9E3CC]' 
                  : 'bg-amber-100/70 text-amber-800'
              }`}>
                {percentComplete}% Lengkap
              </span>
            </div>

            <div className="w-full bg-white/80 rounded-full h-2.5 overflow-hidden border border-[#D9E3CC]">
              <div
                className={`h-2.5 rounded-full transition-all duration-500 ${
                  percentComplete === 100 ? 'bg-[#4A6741]' : 'bg-[#8A9682]'
                }`}
                style={{ width: `${percentComplete}%` }}
              />
            </div>

            <div className="grid grid-cols-2 gap-2 text-center text-xs">
              <div className="bg-white p-2.5 rounded-xl border border-[#D9E3CC]">
                <span className="text-[#8A9682] block text-[10px] uppercase tracking-wider font-semibold">Sudah Upload</span>
                <span className="font-bold text-[#4A6741] text-sm">{uploadedCount} Target</span>
              </div>
              <div className="bg-white p-2.5 rounded-xl border border-[#D9E3CC]">
                <span className="text-[#8A9682] block text-[10px] uppercase tracking-wider font-semibold">Belum Upload</span>
                <span className={`font-bold text-sm ${pendingCount > 0 ? 'text-[#8A9682]' : 'text-[#4A6741]'}`}>
                  {pendingCount} Target
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Filter Tabs & Search Bar */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3 bg-white p-4 rounded-2xl border border-[#E0E7D8] shadow-xs">
        <div className="flex flex-wrap items-center gap-2">
          <button
            onClick={() => setFilterStatus('semua')}
            className={`px-3.5 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer ${
              filterStatus === 'semua'
                ? 'bg-[#2D3529] text-white shadow-sm'
                : 'text-[#5D6D56] bg-[#F0F4ED] hover:bg-[#E5ECE0]'
            }`}
          >
            Semua ({total})
          </button>

          <button
            onClick={() => setFilterStatus('belum_upload')}
            className={`px-3.5 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer inline-flex items-center gap-1.5 ${
              filterStatus === 'belum_upload'
                ? 'bg-[#8A9682] text-white'
                : 'text-[#5D6D56] bg-[#F0F4ED] hover:bg-[#E5ECE0]'
            }`}
          >
            <AlertCircle className="w-3.5 h-3.5" />
            <span>Belum Upload ({pendingCount})</span>
          </button>

          <button
            onClick={() => setFilterStatus('sudah_upload')}
            className={`px-3.5 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer inline-flex items-center gap-1.5 ${
              filterStatus === 'sudah_upload'
                ? 'bg-[#4A6741] text-white shadow-sm shadow-[#4A674122]'
                : 'text-[#4A6741] bg-[#F0F4ED] hover:bg-[#E5ECE0]'
            }`}
          >
            <CheckCircle2 className="w-3.5 h-3.5" />
            <span>Sudah Upload ({uploadedCount})</span>
          </button>
        </div>

        {/* Search input with Voice Button */}
        <div className="relative flex items-center min-w-[240px]">
          <Search className="w-4 h-4 text-[#8A9682] absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            placeholder="Cari indikator... (bisa pakai suara)"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-9 pr-16 py-2 text-xs bg-[#F9FBF7] border border-[#E0E7D8] rounded-xl focus:ring-2 focus:ring-[#4A6741] focus:bg-white focus:outline-hidden text-[#2D3529]"
          />
          <div className="absolute right-1.5 top-1/2 -translate-y-1/2 flex items-center gap-1">
            {searchQuery && (
              <button
                onClick={() => setSearchQuery('')}
                className="p-1 text-xs text-[#8A9682] hover:text-[#2D3529] font-bold"
              >
                ✕
              </button>
            )}
            <VoiceInputButton
              currentValue={searchQuery}
              onTranscript={(t) => setSearchQuery(t)}
              mode="replace"
              size="xs"
              title="Cari indikator dengan suara"
            />
          </div>
        </div>
      </div>

      {/* Indicators Cards List */}
      <div className="space-y-4">
        {filteredIndikators.map((ind) => {
          const isUploaded = ind.statusUpload === 'sudah_upload';
          const hasRealisasi = ind.realisasi !== undefined && ind.realisasi !== null;
          
          let persenCapaian: number | null = null;
          if (hasRealisasi && ind.target > 0) {
            persenCapaian = Math.round((ind.realisasi! / ind.target) * 100);
          }

          return (
            <div
              key={ind.id}
              className={`bg-white rounded-2xl border transition-all duration-200 p-5 sm:p-6 shadow-sm ${
                isUploaded 
                  ? 'border-[#D9E3CC] hover:border-[#4A6741]' 
                  : 'border-[#E0E7D8] hover:border-[#8A9682]'
              }`}
            >
              <div className="flex flex-col md:flex-row md:items-start justify-between gap-4">
                
                {/* Left Content */}
                <div className="space-y-2.5 flex-1">
                  {/* Tag & Code */}
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="text-xs font-mono font-bold text-[#4A6741] bg-[#F0F4ED] px-2 py-0.5 rounded-md border border-[#D9E3CC]">
                      {ind.kodeIndikator}
                    </span>
                    <span className="text-[10px] font-bold uppercase tracking-wider text-[#A0AC98] bg-[#F9FBF7] px-2 py-0.5 rounded-full border border-[#E0E7D8]">
                      {ind.kategori || 'UKM ESENSIAL'}
                    </span>
                    <span className="text-[11px] font-semibold text-[#8A9682] bg-[#F9FBF7] px-2 py-0.5 rounded border border-[#E0E7D8]">
                      Periode: {ind.periode}
                    </span>
                    
                    {/* Upload Status Badge */}
                    {isUploaded ? (
                      <span className="inline-flex items-center gap-1 text-xs font-bold uppercase text-[#4A6741] bg-[#ECF1E9] px-3 py-1 rounded-full border border-[#D9E3CC]">
                        <CheckCircle2 className="w-3.5 h-3.5 text-[#4A6741]" />
                        <span>Sudah Upload</span>
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1 text-xs font-bold uppercase text-[#8A9682] bg-[#F9FBF7] px-3 py-1 rounded-full border border-[#E0E7D8]">
                        <AlertCircle className="w-3.5 h-3.5 text-[#8A9682]" />
                        <span>Belum Upload</span>
                      </span>
                    )}

                    {ind.diverifikasiKapus && (
                      <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#4A6741] bg-[#F0F4ED] px-2 py-0.5 rounded border border-[#D9E3CC]">
                        ✓ Disetujui Kepala Puskesmas
                      </span>
                    )}
                  </div>

                  {/* Strategic Goal & Indicator Name */}
                  <div>
                    <span className="text-xs text-[#8A9682] font-medium block mb-0.5">
                      Sasaran: {ind.sasaranStrategis}
                    </span>
                    <h3 className="text-base font-bold text-[#2D3529] leading-snug">
                      {ind.namaIndikator}
                    </h3>
                  </div>

                  {/* Target vs Realization Grid */}
                  <div className="flex flex-wrap items-center gap-3 pt-1">
                    <div className="bg-[#F9FBF7] px-3.5 py-1.5 rounded-xl border border-[#E0E7D8] text-xs">
                      <span className="text-[#8A9682] block text-[10px] uppercase font-semibold">Target Sasaran:</span>
                      <span className="font-bold text-[#2D3529]">{ind.target} {ind.satuan}</span>
                    </div>

                    <div className="bg-[#F9FBF7] px-3.5 py-1.5 rounded-xl border border-[#E0E7D8] text-xs">
                      <span className="text-[#8A9682] block text-[10px] uppercase font-semibold">Realisasi Capaian:</span>
                      <span className={`font-bold ${hasRealisasi ? 'text-[#4A6741]' : 'text-[#8A9682]'}`}>
                        {hasRealisasi ? `${ind.realisasi} ${ind.satuan}` : 'Belum diisi'}
                      </span>
                    </div>

                    {persenCapaian !== null && (
                      <div className="bg-[#F0F4ED] px-3.5 py-1.5 rounded-xl border border-[#D9E3CC] text-xs">
                        <span className="text-[#4A6741] block text-[10px] uppercase font-semibold">Capaian Kinerja:</span>
                        <span className="font-bold text-[#4A6741]">{persenCapaian}%</span>
                      </div>
                    )}
                  </div>

                  {/* Uploaded Evidence Section if available */}
                  {isUploaded && ind.buktiDukung && (
                    <div className="mt-3 p-3.5 bg-[#F0F4ED] rounded-2xl border border-[#D9E3CC] text-xs space-y-1.5">
                      <div className="flex items-center justify-between flex-wrap gap-2">
                        <div className="flex items-center gap-2 font-bold text-[#2D3529]">
                          <FileCheck className="w-4 h-4 text-[#4A6741] shrink-0" />
                          <span className="truncate max-w-xs sm:max-w-md">
                            {ind.buktiDukung.namaFile || 'Dokumen Bukti Terlampir'}
                          </span>
                          {ind.buktiDukung.ukuranFile && (
                            <span className="text-[11px] text-[#5D6D56] font-normal">
                              ({ind.buktiDukung.ukuranFile})
                            </span>
                          )}
                        </div>

                        <div className="flex items-center gap-2">
                          {ind.buktiDukung.linkDrive && (
                            <a
                              href={ind.buktiDukung.linkDrive}
                              target="_blank"
                              rel="noreferrer"
                              className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#4A6741] hover:underline bg-white px-2.5 py-1 rounded-lg border border-[#D9E3CC]"
                            >
                              <ExternalLink className="w-3 h-3" />
                              <span>Buka Tautan</span>
                            </a>
                          )}

                          <button
                            onClick={() => setPreviewBukti(ind.buktiDukung!)}
                            className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#4A6741] hover:bg-[#F5F8F2] bg-white px-2.5 py-1 rounded-lg border border-[#D9E3CC] cursor-pointer"
                          >
                            <Eye className="w-3 h-3" />
                            <span>Lihat Catatan</span>
                          </button>
                        </div>
                      </div>

                      {ind.buktiDukung.catatan && (
                        <p className="text-[#5D6D56] italic text-[11px] pl-6">
                          &quot;{ind.buktiDukung.catatan}&quot;
                        </p>
                      )}

                      <div className="text-[10px] text-[#8A9682] pl-6 flex items-center gap-1">
                        <Calendar className="w-3 h-3 text-[#A0AC98]" />
                        <span>Diunggah pada: {new Date(ind.buktiDukung.tanggalUpload).toLocaleString('id-ID')}</span>
                      </div>
                    </div>
                  )}
                </div>

                {/* Right Action Buttons */}
                <div className="flex flex-row md:flex-col items-center md:items-end justify-between md:justify-start gap-2 shrink-0 pt-2 md:pt-0 border-t md:border-t-0 border-[#E0E7D8]">
                  <button
                    onClick={() => onOpenUploadModal(ind)}
                    className={`inline-flex items-center gap-2 px-5 py-2.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                      isUploaded
                        ? 'bg-[#F0F4ED] hover:bg-[#E5ECE0] text-[#4A6741] border border-[#D9E3CC]'
                        : 'bg-[#4A6741] hover:bg-[#3D5535] text-white shadow-md shadow-[#4A674133]'
                    }`}
                  >
                    <UploadCloud className="w-4 h-4" />
                    <span>{isUploaded ? 'Ganti File / Edit' : 'Upload Laporan'}</span>
                  </button>

                  <div className="flex items-center gap-1.5">
                    <button
                      onClick={() => onEditIndikator(ind)}
                      className="p-2 text-[#8A9682] hover:text-[#2D3529] hover:bg-[#F0F4ED] rounded-xl transition-colors cursor-pointer"
                      title="Edit Indikator / Target"
                    >
                      <Edit3 className="w-4 h-4" />
                    </button>

                    {isUploaded && (
                      <button
                        onClick={() => onDeleteBukti(ind.id)}
                        className="p-2 text-rose-400 hover:text-rose-600 hover:bg-rose-50 rounded-xl transition-colors cursor-pointer"
                        title="Hapus Bukti Dukung"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    )}
                  </div>
                </div>

              </div>
            </div>
          );
        })}

        {filteredIndikators.length === 0 && (
          <div className="text-center py-12 bg-white rounded-2xl border border-[#E0E7D8] p-8 space-y-3">
            <CheckCircle className="w-10 h-10 text-[#4A6741] mx-auto" />
            <h3 className="font-bold text-[#2D3529] text-base">Semua Indikator Telah Lengkap</h3>
            <p className="text-xs text-[#8A9682] max-w-sm mx-auto">
              Tidak ada indikator dengan status yang dipilih. Seluruh berkas bukti kinerja telah diunggah dengan baik.
            </p>
            <button
              onClick={() => setFilterStatus('semua')}
              className="px-4 py-2 text-xs font-bold text-[#4A6741] bg-[#F0F4ED] hover:bg-[#E5ECE0] rounded-xl cursor-pointer"
            >
              Tampilkan Semua Indikator
            </button>
          </div>
        )}
      </div>

      {/* Preview Modal if user clicks 'Lihat Catatan' */}
      {previewBukti && (
        <div className="fixed inset-0 z-50 bg-slate-900/40 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-lg w-full p-6 shadow-2xl border border-[#E0E7D8] space-y-4">
            <div className="flex items-center justify-between border-b border-[#E0E7D8] pb-3">
              <h3 className="font-bold text-[#2D3529] text-base flex items-center gap-2">
                <FileText className="w-5 h-5 text-[#4A6741]" />
                <span>Detail Bukti Dukung</span>
              </h3>
              <button
                onClick={() => setPreviewBukti(null)}
                className="text-[#8A9682] hover:text-[#2D3529] font-bold text-base cursor-pointer"
              >
                ✕
              </button>
            </div>

            <div className="space-y-3 text-xs text-[#3D4439]">
              <div className="bg-[#F9FBF7] p-3.5 rounded-xl border border-[#E0E7D8]">
                <span className="text-[#8A9682] font-semibold block text-[10px] uppercase">Nama Berkas:</span>
                <span className="font-bold text-[#2D3529] text-sm mt-0.5 block">{previewBukti.namaFile}</span>
              </div>

              {previewBukti.catatan && (
                <div>
                  <span className="font-bold text-[#5D6D56] block mb-1">Catatan PJ:</span>
                  <div className="p-3.5 bg-[#F9FBF7] rounded-xl border border-[#E0E7D8] text-[#2D3529] leading-relaxed">
                    {previewBukti.catatan}
                  </div>
                </div>
              )}

              {previewBukti.linkDrive && (
                <div>
                  <span className="font-bold text-[#5D6D56] block mb-1">Tautan Online:</span>
                  <a
                    href={previewBukti.linkDrive}
                    target="_blank"
                    rel="noreferrer"
                    className="text-[#4A6741] font-semibold hover:underline break-all block"
                  >
                    {previewBukti.linkDrive}
                  </a>
                </div>
              )}
            </div>

            <div className="pt-3 border-t border-[#E0E7D8] flex justify-end">
              <button
                onClick={() => setPreviewBukti(null)}
                className="px-5 py-2.5 text-xs font-bold bg-[#4A6741] text-white rounded-xl hover:bg-[#3D5535] cursor-pointer transition-colors shadow-sm"
              >
                Tutup
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
