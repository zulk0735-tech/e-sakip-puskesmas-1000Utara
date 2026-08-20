import React, { useState } from 'react';
import { 
  Building2, 
  Users, 
  CheckCircle2, 
  AlertCircle, 
  FileSpreadsheet, 
  TrendingUp, 
  Printer, 
  Eye, 
  Search, 
  ArrowUpRight, 
  ShieldCheck,
  Calendar,
  CheckCircle,
  FileCheck,
  Award
} from 'lucide-react';
import { PenanggungJawab, Indikator, PuskesmasInfo, KategoriProgram } from '../types';
import { exportSakipToExcel } from '../utils/excelHelper';
import { VoiceInputButton } from './VoiceInputButton';

interface KapusDashboardProps {
  pjList: PenanggungJawab[];
  indikatorList: Indikator[];
  puskesmasInfo: PuskesmasInfo;
  onSelectPj: (pj: PenanggungJawab) => void;
  onVerifyIndikator: (indikatorId: string, catatan?: string) => void;
}

export const KapusDashboard: React.FC<KapusDashboardProps> = ({
  pjList,
  indikatorList,
  puskesmasInfo,
  onSelectPj,
  onVerifyIndikator
}) => {
  const [searchPj, setSearchPj] = useState('');
  const [selectedFilter, setSelectedFilter] = useState<'semua' | 'selesai' | 'belum_selesai'>('semua');
  const [selectedPjDetail, setSelectedPjDetail] = useState<PenanggungJawab | null>(null);

  // Overall Statistics
  const totalIndikator = indikatorList.length;
  const totalSudahUpload = indikatorList.filter(i => i.statusUpload === 'sudah_upload').length;
  const totalBelumUpload = totalIndikator - totalSudahUpload;
  const percentComplete = totalIndikator > 0 
    ? Math.round((totalSudahUpload / totalIndikator) * 100) 
    : 0;

  // Realized items average
  const itemsWithRealization = indikatorList.filter(
    i => i.realisasi !== undefined && i.realisasi !== null && i.target > 0
  );
  const avgCapaian = itemsWithRealization.length > 0
    ? Math.round(
        itemsWithRealization.reduce((acc, curr) => acc + (curr.realisasi! / curr.target) * 100, 0) /
          itemsWithRealization.length
      )
    : 0;

  // Stats per PJ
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

  // Filtered PJs
  const filteredPjStats = pjStats.filter(({ pj, percentage, total }) => {
    const matchesSearch = 
      pj.nama.toLowerCase().includes(searchPj.toLowerCase()) ||
      pj.jabatan.toLowerCase().includes(searchPj.toLowerCase()) ||
      pj.kategori.toLowerCase().includes(searchPj.toLowerCase());

    if (!matchesSearch) return false;

    if (selectedFilter === 'selesai') return percentage === 100 && total > 0;
    if (selectedFilter === 'belum_selesai') return percentage < 100;
    return true;
  });

  const totalPjDone = pjStats.filter(s => s.percentage === 100 && s.total > 0).length;

  // Category breakdown
  const categories: KategoriProgram[] = [
    'UKM Esensial',
    'UKM Pengembangan',
    'UKP & Farmasi',
    'Program Prioritas Nasional',
    'Mutu & Keselamatan',
    'Tata Usaha & Manajemen'
  ];

  const categoryStats = categories.map(cat => {
    const inds = indikatorList.filter(i => i.kategori === cat);
    const uploaded = inds.filter(i => i.statusUpload === 'sudah_upload').length;
    const pct = inds.length > 0 ? Math.round((uploaded / inds.length) * 100) : 0;
    return {
      category: cat,
      total: inds.length,
      uploaded,
      percentage: pct
    };
  }).filter(c => c.total > 0);

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="space-y-6">
      
      {/* Executive Welcome Card */}
      <div className="bg-[#2D3529] text-white rounded-3xl p-6 sm:p-8 shadow-lg relative overflow-hidden border border-[#3E4939]">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6 relative z-10">
          
          <div className="space-y-2 max-w-2xl">
            <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-[#4A6741]/40 border border-[#698860]/40 text-xs font-bold text-[#D6E6D0]">
              <ShieldCheck className="w-4 h-4 text-[#A8C7A0]" />
              <span>Monitoring Kinerja Eksekutif Kepala Puskesmas</span>
            </div>
            
            <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-[#F9FBF7]">
              Dasbor Pemantauan e-SAKIP Seluruh PJ
            </h2>
            
            <p className="text-[#D3DCD0] text-sm leading-relaxed">
              Selamat datang, <strong>{puskesmasInfo.kepalaPuskesmas}</strong> (NIP: {puskesmasInfo.nipKapus}). 
              Berikut adalah rekapitulasi progres pengunggahan bukti dukung indikator target kinerja dari 
              seluruh Penanggung Jawab (PJ) program di {puskesmasInfo.namaPuskesmas}.
            </p>

            <div className="pt-2 flex flex-wrap items-center gap-3 text-xs text-[#A8B6A2]">
              <span>📅 Periode: <strong>{puskesmasInfo.periodeAktif} {puskesmasInfo.tahunAnggaran}</strong></span>
              <span>&bull;</span>
              <span>📍 {puskesmasInfo.alamat}</span>
            </div>
          </div>

          {/* Action Export Buttons */}
          <div className="flex flex-col sm:flex-row lg:flex-col gap-2.5 shrink-0">
            <button
              onClick={() => exportSakipToExcel(pjList, indikatorList, puskesmasInfo)}
              className="inline-flex items-center justify-center gap-2 px-5 py-2.5 bg-[#4A6741] hover:bg-[#3D5535] text-white font-bold text-xs rounded-2xl shadow-md shadow-[#4A674140] transition-all cursor-pointer"
            >
              <FileSpreadsheet className="w-4 h-4" />
              <span>Unduh Rekap Laporan (.xlsx)</span>
            </button>

            <button
              onClick={handlePrint}
              className="inline-flex items-center justify-center gap-2 px-5 py-2.5 bg-[#3D4738] hover:bg-[#485343] text-[#F9FBF7] font-semibold text-xs rounded-2xl border border-[#52604C] transition-all cursor-pointer"
            >
              <Printer className="w-4 h-4" />
              <span>Cetak Rekap Kinerja</span>
            </button>
          </div>
        </div>
      </div>

      {/* Top 4 Key Metrics Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        
        {/* Card 1: Total Progress */}
        <div className="bg-white rounded-3xl p-5 border border-[#E0E7D8] shadow-xs space-y-2">
          <div className="flex items-center justify-between text-xs font-bold text-[#8A9682]">
            <span>Progres Kelengkapan</span>
            <span className="w-8 h-8 rounded-xl bg-[#F0F4ED] text-[#4A6741] flex items-center justify-center">
              <TrendingUp className="w-4 h-4" />
            </span>
          </div>
          <div className="flex items-baseline gap-2">
            <span className="text-3xl font-extrabold text-[#2D3529]">{percentComplete}%</span>
            <span className="text-xs text-[#4A6741] font-bold">Telah Terkumpul</span>
          </div>
          <div className="w-full bg-[#F0F4ED] rounded-full h-2 overflow-hidden">
            <div
              className="bg-[#4A6741] h-2 rounded-full transition-all duration-500"
              style={{ width: `${percentComplete}%` }}
            />
          </div>
        </div>

        {/* Card 2: Indikator Terpenuhi */}
        <div className="bg-white rounded-3xl p-5 border border-[#E0E7D8] shadow-xs space-y-2">
          <div className="flex items-center justify-between text-xs font-bold text-[#8A9682]">
            <span>Indikator Sudah Upload</span>
            <span className="w-8 h-8 rounded-xl bg-[#F0F4ED] text-[#4A6741] flex items-center justify-center">
              <CheckCircle2 className="w-4 h-4" />
            </span>
          </div>
          <div className="flex items-baseline gap-2">
            <span className="text-3xl font-extrabold text-[#4A6741]">{totalSudahUpload}</span>
            <span className="text-xs text-[#8A9682] font-normal">dari {totalIndikator} Total</span>
          </div>
          <p className="text-[11px] text-[#5D6D56]">
            {totalBelumUpload} indikator masih menunggu bukti
          </p>
        </div>

        {/* Card 3: PJ Selesai 100% */}
        <div className="bg-white rounded-3xl p-5 border border-[#E0E7D8] shadow-xs space-y-2">
          <div className="flex items-center justify-between text-xs font-bold text-[#8A9682]">
            <span>PJ Lengkap (100%)</span>
            <span className="w-8 h-8 rounded-xl bg-[#ECF1E9] text-[#4A6741] flex items-center justify-center">
              <Award className="w-4 h-4" />
            </span>
          </div>
          <div className="flex items-baseline gap-2">
            <span className="text-3xl font-extrabold text-[#2D3529]">{totalPjDone}</span>
            <span className="text-xs text-[#8A9682] font-normal">dari {pjList.length} PJ</span>
          </div>
          <p className="text-[11px] text-[#5D6D56]">
            {pjList.length - totalPjDone} PJ masih dalam proses pengunggahan
          </p>
        </div>

        {/* Card 4: Rata-rata Capaian Kinerja */}
        <div className="bg-white rounded-3xl p-5 border border-[#E0E7D8] shadow-xs space-y-2">
          <div className="flex items-center justify-between text-xs font-bold text-[#8A9682]">
            <span>Rerata Capaian Sasaran</span>
            <span className="w-8 h-8 rounded-xl bg-[#F0F4ED] text-[#4A6741] flex items-center justify-center">
              <TrendingUp className="w-4 h-4" />
            </span>
          </div>
          <div className="flex items-baseline gap-2">
            <span className="text-3xl font-extrabold text-[#2D3529]">{avgCapaian}%</span>
            <span className="text-xs text-[#8A9682] font-bold">dari target</span>
          </div>
          <p className="text-[11px] text-[#5D6D56]">
            Berdasarkan {itemsWithRealization.length} indikator dengan realisasi angka
          </p>
        </div>
      </div>

      {/* Progress per Category Breakdown */}
      <div className="bg-white rounded-3xl p-6 border border-[#E0E7D8] shadow-xs space-y-4">
        <h3 className="font-bold text-[#2D3529] text-sm flex items-center gap-2">
          <Building2 className="w-4 h-4 text-[#4A6741]" />
          <span>Progres Kelengkapan per Klaster / Kategori Program</span>
        </h3>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5">
          {categoryStats.map((cs) => (
            <div key={cs.category} className="bg-[#F9FBF7] p-4 rounded-2xl border border-[#E0E7D8] space-y-2.5">
              <div className="flex items-center justify-between text-xs font-semibold">
                <span className="text-[#2D3529] font-bold">{cs.category}</span>
                <span className={`px-2.5 py-0.5 rounded-full text-[11px] font-bold ${
                  cs.percentage === 100 
                    ? 'bg-[#ECF1E9] text-[#4A6741] border border-[#D9E3CC]' 
                    : 'bg-[#F0F4ED] text-[#5D6D56]'
                }`}>
                  {cs.percentage}%
                </span>
              </div>
              
              <div className="w-full bg-[#E0E7D8] rounded-full h-2 overflow-hidden">
                <div
                  className="h-2 rounded-full transition-all bg-[#4A6741]"
                  style={{ width: `${cs.percentage}%` }}
                />
              </div>

              <div className="text-[11px] text-[#8A9682] flex justify-between font-medium">
                <span>{cs.uploaded} dari {cs.total} Selesai</span>
                {cs.total - cs.uploaded > 0 && (
                  <span className="text-amber-700 font-bold">
                    {cs.total - cs.uploaded} belum upload
                  </span>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* PJ Monitoring Table */}
      <div className="bg-white rounded-3xl border border-[#E0E7D8] shadow-xs overflow-hidden space-y-4 p-6">
        
        {/* Table Header & Filters */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h3 className="font-bold text-[#2D3529] text-base">
              Tabel Monitoring Progres Seluruh Penanggung Jawab (PJ)
            </h3>
            <p className="text-xs text-[#8A9682]">
              Pantau status pengunggahan bukti dukung dan verifikasi dokumen tiap penanggung jawab
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {/* Search Input */}
            <div className="relative flex items-center">
              <Search className="w-3.5 h-3.5 text-[#8A9682] absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                placeholder="Cari PJ / Jabatan..."
                value={searchPj}
                onChange={(e) => setSearchPj(e.target.value)}
                className="pl-8 pr-16 py-2 text-xs bg-[#F9FBF7] border border-[#E0E7D8] rounded-xl focus:outline-hidden focus:ring-2 focus:ring-[#4A6741] text-[#2D3529] w-48 sm:w-60"
              />
              <div className="absolute right-1.5 top-1/2 -translate-y-1/2 flex items-center gap-1">
                {searchPj && (
                  <button
                    onClick={() => setSearchPj('')}
                    className="p-0.5 text-xs text-[#8A9682] hover:text-[#2D3529] font-bold"
                  >
                    ✕
                  </button>
                )}
                <VoiceInputButton
                  currentValue={searchPj}
                  onTranscript={(t) => setSearchPj(t)}
                  mode="replace"
                  size="xs"
                  title="Cari PJ dengan suara"
                />
              </div>
            </div>

            {/* Filter Toggle */}
            <div className="flex items-center gap-1 bg-[#F0F4ED] p-1 rounded-xl text-xs">
              <button
                onClick={() => setSelectedFilter('semua')}
                className={`px-3 py-1 rounded-lg font-bold cursor-pointer transition-all ${
                  selectedFilter === 'semua' ? 'bg-white shadow-xs text-[#2D3529]' : 'text-[#5D6D56]'
                }`}
              >
                Semua
              </button>
              <button
                onClick={() => setSelectedFilter('belum_selesai')}
                className={`px-3 py-1 rounded-lg font-bold cursor-pointer transition-all ${
                  selectedFilter === 'belum_selesai' ? 'bg-white shadow-xs text-amber-700' : 'text-[#5D6D56]'
                }`}
              >
                Belum Lengkap
              </button>
              <button
                onClick={() => setSelectedFilter('selesai')}
                className={`px-3 py-1 rounded-lg font-bold cursor-pointer transition-all ${
                  selectedFilter === 'selesai' ? 'bg-white shadow-xs text-[#4A6741]' : 'text-[#5D6D56]'
                }`}
              >
                Lengkap (100%)
              </button>
            </div>
          </div>
        </div>

        {/* Table */}
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs border-collapse">
            <thead>
              <tr className="bg-[#F0F4ED] border-y border-[#E0E7D8] text-[#5D6D56] font-bold uppercase tracking-wider text-[10px]">
                <th className="py-3.5 px-3">No</th>
                <th className="py-3.5 px-3">Penanggung Jawab</th>
                <th className="py-3.5 px-3">Unit / Program</th>
                <th className="py-3.5 px-3">Kategori</th>
                <th className="py-3.5 px-3 text-center">Indikator</th>
                <th className="py-3.5 px-3">Kelengkapan Bukti</th>
                <th className="py-3.5 px-3 text-center">Status</th>
                <th className="py-3.5 px-3 text-right">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E0E7D8]">
              {filteredPjStats.map(({ pj, total, uploaded, pending, percentage }, idx) => {
                const isComplete = percentage === 100 && total > 0;
                
                return (
                  <tr key={pj.id} className="hover:bg-[#F9FBF7] transition-colors">
                    <td className="py-3.5 px-3 text-[#8A9682] font-medium">
                      {idx + 1}
                    </td>

                    <td className="py-3.5 px-3">
                      <div className="font-bold text-[#2D3529]">{pj.nama}</div>
                      {pj.nip && <div className="text-[10px] text-[#8A9682]">NIP: {pj.nip}</div>}
                    </td>

                    <td className="py-3.5 px-3">
                      <div className="font-bold text-[#3D4439]">{pj.jabatan}</div>
                      <div className="text-[11px] text-[#8A9682]">{pj.unitKerja}</div>
                    </td>

                    <td className="py-3.5 px-3">
                      <span className="text-[10px] font-bold text-[#5D6D56] bg-[#F0F4ED] px-2.5 py-0.5 rounded-full border border-[#D9E3CC]">
                        {pj.kategori}
                      </span>
                    </td>

                    <td className="py-3.5 px-3 text-center font-bold text-[#2D3529]">
                      {total}
                    </td>

                    <td className="py-3.5 px-3 min-w-[150px]">
                      <div className="space-y-1">
                        <div className="flex justify-between text-[11px] font-semibold">
                          <span className="text-[#8A9682]">{uploaded}/{total} Upload</span>
                          <span className={isComplete ? 'text-[#4A6741] font-bold' : 'text-[#2D3529]'}>
                            {percentage}%
                          </span>
                        </div>
                        <div className="w-full bg-[#E0E7D8] rounded-full h-2 overflow-hidden">
                          <div
                            className={`h-2 rounded-full ${isComplete ? 'bg-[#4A6741]' : 'bg-amber-600'}`}
                            style={{ width: `${percentage}%` }}
                          />
                        </div>
                      </div>
                    </td>

                    <td className="py-3.5 px-3 text-center">
                      {isComplete ? (
                        <span className="inline-flex items-center gap-1 text-[10px] font-bold text-[#4A6741] bg-[#ECF1E9] px-2.5 py-0.5 rounded-full border border-[#D9E3CC]">
                          <CheckCircle2 className="w-3 h-3 text-[#4A6741]" />
                          <span>Lengkap</span>
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 text-[10px] font-bold text-amber-800 bg-amber-100 px-2.5 py-0.5 rounded-full border border-amber-200">
                          <AlertCircle className="w-3 h-3 text-amber-600" />
                          <span>{pending} Pending</span>
                        </span>
                      )}
                    </td>

                    <td className="py-3.5 px-3 text-right">
                      <button
                        onClick={() => onSelectPj(pj)}
                        className="inline-flex items-center gap-1.5 px-3.5 py-1.5 bg-[#F0F4ED] hover:bg-[#E5ECE0] text-[#4A6741] text-xs font-bold rounded-xl border border-[#D9E3CC] transition-colors cursor-pointer"
                      >
                        <Eye className="w-3.5 h-3.5 text-[#4A6741]" />
                        <span>Buka Indikator</span>
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>

        {filteredPjStats.length === 0 && (
          <div className="text-center py-8 text-[#8A9682] text-xs">
            Tidak ada Penanggung Jawab yang sesuai dengan filter pencarian.
          </div>
        )}
      </div>

    </div>
  );
};
