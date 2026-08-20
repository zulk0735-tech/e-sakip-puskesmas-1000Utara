import React, { useState } from 'react';
import { 
  Search, 
  ChevronRight, 
  CheckCircle2, 
  Clock, 
  FileText, 
  UploadCloud, 
  Sparkles,
  Layers,
  ArrowRight
} from 'lucide-react';
import { PenanggungJawab, Indikator, KategoriProgram } from '../types';
import { VoiceInputButton } from './VoiceInputButton';

interface PjListViewProps {
  pjList: PenanggungJawab[];
  indikatorList: Indikator[];
  onSelectPj: (pj: PenanggungJawab) => void;
  onOpenExcelModal: () => void;
}

export const PjListView: React.FC<PjListViewProps> = ({
  pjList,
  indikatorList,
  onSelectPj,
  onOpenExcelModal
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('Semua');

  const categories: string[] = [
    'Semua',
    'UKM Esensial',
    'UKM Pengembangan',
    'UKP & Farmasi',
    'Program Prioritas Nasional',
    'Mutu & Keselamatan',
    'Tata Usaha & Manajemen'
  ];

  // Calculate statistics per PJ
  const pjStats = pjList.map((pj) => {
    const indicators = indikatorList.filter((ind) => ind.pjId === pj.id);
    const total = indicators.length;
    const uploaded = indicators.filter((ind) => ind.statusUpload === 'sudah_upload').length;
    const pending = total - uploaded;
    const percentage = total > 0 ? Math.round((uploaded / total) * 100) : 0;
    return {
      pj,
      indicators,
      total,
      uploaded,
      pending,
      percentage
    };
  });

  // Filter based on search and category
  const filteredPjStats = pjStats.filter(({ pj }) => {
    const matchesSearch = 
      pj.nama.toLowerCase().includes(searchQuery.toLowerCase()) ||
      pj.jabatan.toLowerCase().includes(searchQuery.toLowerCase()) ||
      pj.unitKerja.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (pj.nip && pj.nip.toLowerCase().includes(searchQuery.toLowerCase()));

    const matchesCategory = 
      selectedCategory === 'Semua' || pj.kategori === selectedCategory;

    return matchesSearch && matchesCategory;
  });

  const totalAllIndicators = indikatorList.length;
  const totalAllUploaded = indikatorList.filter(i => i.statusUpload === 'sudah_upload').length;
  const totalPjDone = pjStats.filter(s => s.percentage === 100 && s.total > 0).length;

  return (
    <div className="space-y-6">
      {/* Intro Hero Banner */}
      <div className="bg-[#4A6741] rounded-3xl p-6 sm:p-8 text-white shadow-lg shadow-[#4A674122] relative overflow-hidden">
        <div className="max-w-3xl relative z-10 space-y-3">
          <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-white/15 border border-white/20 text-xs font-semibold text-[#F0F4ED]">
            <Sparkles className="w-3.5 h-3.5 text-[#DCE4D6]" />
            <span>Pusat Pelaporan Kinerja Puskesmas</span>
          </div>

          <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-white">
            Pilih Penanggung Jawab (PJ) & Unggah Bukti Kinerja
          </h2>
          
          <p className="text-[#E0E7D8] text-sm sm:text-base leading-relaxed">
            Klik pada nama Penanggung Jawab (PJ) di bawah ini untuk melihat indikator sasaran yang harus dipenuhi, 
            mengunggah bukti dukung (PDF/Dokumen/Link), serta memperbarui capaian realisasi e-SAKIP.
          </p>

          {/* Quick Metrics Strip */}
          <div className="pt-3 flex flex-wrap items-center gap-3 text-xs sm:text-sm font-medium">
            <div className="flex items-center gap-2 bg-white/15 backdrop-blur-xs px-3.5 py-2 rounded-xl border border-white/15">
              <span className="text-[#DCE4D6] text-xs">Total PJ:</span>
              <span className="font-bold text-white">{pjList.length} Penanggung Jawab</span>
            </div>
            <div className="flex items-center gap-2 bg-white/15 backdrop-blur-xs px-3.5 py-2 rounded-xl border border-white/15">
              <span className="text-[#DCE4D6] text-xs">Total Indikator:</span>
              <span className="font-bold text-white">{totalAllIndicators} Target</span>
            </div>
            <div className="flex items-center gap-2 bg-white/15 backdrop-blur-xs px-3.5 py-2 rounded-xl border border-white/15">
              <span className="text-[#DCE4D6] text-xs">PJ Selesai (100%):</span>
              <span className="font-bold text-[#F0F4ED]">{totalPjDone} PJ</span>
            </div>
          </div>
        </div>
      </div>

      {/* Controls & Filter Bar */}
      <div className="bg-[#FFFFFF] rounded-2xl p-4 sm:p-5 border border-[#E0E7D8] shadow-sm space-y-4">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
          
          {/* Search Box */}
          <div className="relative flex-1 flex items-center">
            <Search className="w-4 h-4 text-[#8A9682] absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              placeholder="Cari nama PJ, jabatan, unit kerja, atau NIP... (bisa pakai suara)"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-10 pr-20 py-2.5 text-xs sm:text-sm bg-[#F9FBF7] border border-[#E0E7D8] rounded-xl focus:outline-hidden focus:ring-2 focus:ring-[#4A6741] focus:bg-white transition-all text-[#2D3529] placeholder-[#A0AC98]"
            />
            <div className="absolute right-2.5 top-1/2 -translate-y-1/2 flex items-center gap-1">
              {searchQuery && (
                <button
                  onClick={() => setSearchQuery('')}
                  className="p-1 text-xs text-[#8A9682] hover:text-[#2D3529] font-bold"
                  title="Hapus pencarian"
                >
                  ✕
                </button>
              )}
              <VoiceInputButton
                currentValue={searchQuery}
                onTranscript={(t) => setSearchQuery(t)}
                mode="replace"
                size="xs"
                title="Cari PJ dengan suara"
              />
            </div>
          </div>

          {/* Quick Import / Template Notice */}
          <div className="flex items-center gap-2 shrink-0">
            <button
              onClick={onOpenExcelModal}
              className="px-3.5 py-2.5 text-xs font-semibold text-[#4A6741] bg-[#F0F4ED] hover:bg-[#E5ECE0] border border-[#D9E3CC] rounded-xl transition-colors cursor-pointer inline-flex items-center gap-1.5"
            >
              <FileText className="w-3.5 h-3.5 text-[#4A6741]" />
              <span>Ganti / Upload Data Excel</span>
            </button>
          </div>
        </div>

        {/* Category Filters */}
        <div className="flex items-center gap-1.5 overflow-x-auto pb-1 text-xs">
          <span className="text-[#8A9682] font-semibold text-[11px] uppercase tracking-wider whitespace-nowrap mr-1">Kategori:</span>
          {categories.map((cat) => {
            const isSelected = selectedCategory === cat;
            return (
              <button
                key={cat}
                onClick={() => setSelectedCategory(cat)}
                className={`px-3 py-1.5 rounded-xl font-semibold transition-all whitespace-nowrap cursor-pointer text-xs ${
                  isSelected
                    ? 'bg-[#4A6741] text-white shadow-sm shadow-[#4A674122]'
                    : 'bg-[#F0F4ED] text-[#5D6D56] hover:bg-[#E5ECE0] border border-transparent'
                }`}
              >
                {cat}
              </button>
            );
          })}
        </div>
      </div>

      {/* PJ Grid List */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-5">
        {filteredPjStats.map(({ pj, total, uploaded, pending, percentage }) => {
          const isComplete = percentage === 100 && total > 0;
          const isStarted = percentage > 0 && percentage < 100;
          
          return (
            <div
              key={pj.id}
              onClick={() => onSelectPj(pj)}
              className="group bg-[#FFFFFF] rounded-2xl border border-[#E0E7D8] hover:border-[#4A6741] hover:shadow-md hover:shadow-[#4A674111] transition-all duration-200 p-5 cursor-pointer flex flex-col justify-between relative overflow-hidden"
            >
              {/* Top Accent bar based on status */}
              <div 
                className={`absolute top-0 left-0 right-0 h-1.5 ${
                  isComplete 
                    ? 'bg-[#4A6741]' 
                    : isStarted 
                    ? 'bg-[#8A9682]' 
                    : 'bg-[#E0E7D8]'
                }`}
              />

              <div className="space-y-4">
                {/* Header with Avatar & Badge */}
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <div className="w-11 h-11 rounded-2xl bg-[#DCE4D6] text-[#4A6741] flex items-center justify-center font-bold text-sm shadow-xs shrink-0 group-hover:bg-[#4A6741] group-hover:text-white transition-colors">
                      {pj.nama.split(' ').slice(0, 2).map(n => n[0]).join('')}
                    </div>
                    <div>
                      <span className="text-[10px] font-bold uppercase tracking-wider text-[#4A6741] bg-[#F0F4ED] px-2 py-0.5 rounded-full border border-[#D9E3CC] inline-block mb-0.5">
                        {pj.kategori}
                      </span>
                      <h3 className="font-bold text-[#2D3529] text-base group-hover:text-[#4A6741] transition-colors line-clamp-1">
                        {pj.nama}
                      </h3>
                      {pj.nip && (
                        <p className="text-[11px] text-[#8A9682]">NIP: {pj.nip}</p>
                      )}
                    </div>
                  </div>
                </div>

                {/* Job Title & Unit */}
                <div className="bg-[#F9FBF7] rounded-xl p-3 border border-[#E0E7D8] text-xs space-y-1">
                  <div className="font-semibold text-[#3D4439] line-clamp-1">
                    {pj.jabatan}
                  </div>
                  <div className="text-[#8A9682] line-clamp-1">
                    📍 {pj.unitKerja}
                  </div>
                </div>

                {/* Progress Bar & Indicators Count */}
                <div className="space-y-1.5">
                  <div className="flex items-center justify-between text-xs font-semibold">
                    <span className="text-[#5D6D56] flex items-center gap-1">
                      {isComplete ? (
                        <CheckCircle2 className="w-3.5 h-3.5 text-[#4A6741]" />
                      ) : (
                        <Clock className="w-3.5 h-3.5 text-[#8A9682]" />
                      )}
                      <span>Kelengkapan Bukti:</span>
                    </span>
                    <span className={isComplete ? 'text-[#4A6741] font-bold' : 'text-[#2D3529]'}>
                      {percentage}% ({uploaded}/{total})
                    </span>
                  </div>

                  <div className="w-full bg-[#F0F4ED] rounded-full h-2 overflow-hidden border border-[#E0E7D8]/60">
                    <div
                      className={`h-2 rounded-full transition-all duration-500 ${
                        isComplete
                          ? 'bg-[#4A6741]'
                          : isStarted
                          ? 'bg-[#8A9682]'
                          : 'bg-[#D9E3CC]'
                      }`}
                      style={{ width: `${percentage}%` }}
                    />
                  </div>

                  <div className="flex items-center justify-between text-[11px] text-[#8A9682] pt-0.5">
                    <span>{total} Indikator Kinerja</span>
                    {pending > 0 ? (
                      <span className="text-[#5D6D56] font-medium bg-[#F0F4ED] px-2 py-0.5 rounded-full border border-[#D9E3CC]">
                        {pending} belum upload
                      </span>
                    ) : (
                      <span className="text-[#4A6741] font-bold bg-[#ECF1E9] px-2 py-0.5 rounded-full border border-[#D9E3CC]">
                        ✓ Lengkap (100%)
                      </span>
                    )}
                  </div>
                </div>
              </div>

              {/* Bottom CTA Button */}
              <div className="mt-5 pt-3 border-t border-[#E0E7D8] flex items-center justify-between">
                <span className="text-xs font-bold text-[#4A6741] group-hover:text-[#3D5535] flex items-center gap-1.5">
                  <UploadCloud className="w-4 h-4" />
                  <span>Buka & Upload Bukti</span>
                </span>
                <span className="w-7 h-7 rounded-xl bg-[#F0F4ED] group-hover:bg-[#4A6741] group-hover:text-white flex items-center justify-center text-[#4A6741] transition-colors">
                  <ArrowRight className="w-3.5 h-3.5" />
                </span>
              </div>
            </div>
          );
        })}
      </div>

      {filteredPjStats.length === 0 && (
        <div className="text-center py-12 bg-white rounded-2xl border border-[#E0E7D8] p-8 space-y-3">
          <div className="w-12 h-12 rounded-full bg-[#F0F4ED] flex items-center justify-center mx-auto text-[#8A9682]">
            <Search className="w-6 h-6" />
          </div>
          <h3 className="font-bold text-[#2D3529] text-base">Tidak Ada PJ yang Ditemukan</h3>
          <p className="text-xs text-[#8A9682] max-w-sm mx-auto">
            Tidak ada Penanggung Jawab yang sesuai dengan kata kunci pencarian &quot;{searchQuery}&quot; atau kategori yang dipilih.
          </p>
          <button
            onClick={() => {
              setSearchQuery('');
              setSelectedCategory('Semua');
            }}
            className="px-4 py-2 text-xs font-bold text-[#4A6741] bg-[#F0F4ED] hover:bg-[#E5ECE0] rounded-xl cursor-pointer transition-colors"
          >
            Reset Filter Pencarian
          </button>
        </div>
      )}

      {/* Natural Tones Information Box */}
      <div className="bg-[#F0F4ED] rounded-3xl p-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 border border-[#D9E3CC]">
        <div className="flex items-center">
          <div className="w-12 h-12 rounded-2xl bg-white flex items-center justify-center text-[#4A6741] shadow-xs mr-4 shrink-0">
            <Sparkles className="w-6 h-6" />
          </div>
          <div>
            <h4 className="text-sm font-bold text-[#2D3529]">Informasi Pengunggahan Bukti e-SAKIP</h4>
            <p className="text-xs text-[#5D6D56] mt-0.5">
              Seluruh bukti dukung indikator target kinerja akan otomatis direkap dan disinkronkan ke dasbor monitoring Kepala Puskesmas.
            </p>
          </div>
        </div>
        <div className="flex flex-col sm:items-end text-left sm:text-right shrink-0">
          <span className="text-[10px] font-bold text-[#A0AC98] uppercase tracking-widest mb-0.5">Status Akses</span>
          <span className="text-xs font-semibold text-[#4A6741]">Terbuka &bull; Siap Diperbarui</span>
        </div>
      </div>
    </div>
  );
};
