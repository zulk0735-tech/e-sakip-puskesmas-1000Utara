import React from 'react';
import { 
  Building2, 
  Users, 
  LayoutDashboard, 
  FileSpreadsheet, 
  CheckCircle2, 
  AlertCircle,
  Calendar,
  Layers,
  ShieldCheck
} from 'lucide-react';
import { PuskesmasInfo, PeriodeType } from '../types';

interface HeaderProps {
  puskesmasInfo: PuskesmasInfo;
  activeView: 'pj_list' | 'kapus_dashboard' | 'superadmin';
  setActiveView: (view: 'pj_list' | 'kapus_dashboard' | 'superadmin') => void;
  onOpenExcelModal: () => void;
  onPeriodeChange: (p: PeriodeType) => void;
  totalIndikator: number;
  totalSudahUpload: number;
}

export const Header: React.FC<HeaderProps> = ({
  puskesmasInfo,
  activeView,
  setActiveView,
  onOpenExcelModal,
  onPeriodeChange,
  totalIndikator,
  totalSudahUpload,
}) => {
  const percentComplete = totalIndikator > 0 
    ? Math.round((totalSudahUpload / totalIndikator) * 100) 
    : 0;

  const periodes: { key: PeriodeType; label: string }[] = [
    { key: 'TW1', label: 'Triwulan I (TW1)' },
    { key: 'TW2', label: 'Triwulan II (TW2)' },
    { key: 'TW3', label: 'Triwulan III (TW3)' },
    { key: 'TW4', label: 'Triwulan IV (TW4)' },
    { key: 'Tahunan', label: 'Tahunan' },
  ];

  return (
    <header className="bg-[#FFFFFF] border-b border-[#E0E7D8] sticky top-0 z-30 shadow-xs">
      {/* Top Banner / Identity */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-3.5">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          
          {/* Logo & Puskesmas Title */}
          <div className="flex items-center gap-3.5">
            <div className="w-11 h-11 rounded-2xl bg-[#4A6741] flex items-center justify-center text-white shadow-sm shadow-[#4A674122] shrink-0">
              <Building2 className="w-5 h-5 text-white" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="text-[10px] font-bold uppercase tracking-widest text-[#4A6741] bg-[#F0F4ED] px-2 py-0.5 rounded-full border border-[#D9E3CC]">
                  e-SAKIP PUSKESMAS
                </span>
                <span className="text-xs text-[#8A9682] font-semibold">
                  TA {puskesmasInfo.tahunAnggaran}
                </span>
              </div>
              <h1 className="text-lg sm:text-xl font-bold text-[#2D3529] leading-tight mt-0.5">
                {puskesmasInfo.namaPuskesmas}
              </h1>
              <p className="text-xs text-[#8A9682] hidden sm:block">
                Sistem Pengumpulan Bukti Dukung Indikator Kinerja & Monitoring Real-Time
              </p>
            </div>
          </div>

          {/* Right Action Controls */}
          <div className="flex flex-wrap items-center gap-2.5 sm:gap-3">
            {/* Periode Selector */}
            <div className="flex items-center gap-1.5 bg-[#F0F4ED] px-3 py-1.5 rounded-xl border border-[#D9E3CC] text-xs text-[#3D4439]">
              <Calendar className="w-4 h-4 text-[#8A9682]" />
              <span className="font-semibold text-[#5D6D56] hidden sm:inline">Periode:</span>
              <select
                value={puskesmasInfo.periodeAktif}
                onChange={(e) => onPeriodeChange(e.target.value as PeriodeType)}
                className="bg-transparent font-bold text-[#2D3529] focus:outline-hidden cursor-pointer"
              >
                {periodes.map((p) => (
                  <option key={p.key} value={p.key}>
                    {p.label}
                  </option>
                ))}
              </select>
            </div>

            {/* Excel Manager Button */}
            <button
              onClick={onOpenExcelModal}
              className="inline-flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-semibold text-[#4A6741] bg-[#F0F4ED] hover:bg-[#E5ECE0] border border-[#D9E3CC] rounded-xl transition-colors cursor-pointer"
              title="Kelola data indikator dari file Excel (Import / Export / Template)"
            >
              <FileSpreadsheet className="w-4 h-4 text-[#4A6741]" />
              <span>Kelola Excel</span>
            </button>

            {/* Overall Progress Quick Pill */}
            <div className="hidden lg:flex items-center gap-2 px-3.5 py-1.5 bg-[#F9FBF7] rounded-xl border border-[#E0E7D8] text-xs">
              <div className="flex items-center gap-1.5">
                {percentComplete === 100 ? (
                  <CheckCircle2 className="w-4 h-4 text-[#4A6741]" />
                ) : (
                  <AlertCircle className="w-4 h-4 text-[#8A9682]" />
                )}
                <span className="text-[#5D6D56]">Progres:</span>
                <span className="font-bold text-[#2D3529]">{percentComplete}%</span>
              </div>
              <span className="text-[#8A9682]">({totalSudahUpload}/{totalIndikator})</span>
            </div>
          </div>
        </div>

        {/* Navigation Tabs (Mode PJ vs Mode Kepala Puskesmas vs Super Admin) */}
        <div className="mt-3.5 pt-3 border-t border-[#E0E7D8] flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2">
            <button
              onClick={() => setActiveView('pj_list')}
              className={`inline-flex items-center gap-2 px-3.5 sm:px-4 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                activeView === 'pj_list'
                  ? 'bg-[#4A6741] text-white shadow-md shadow-[#4A674122]'
                  : 'text-[#5D6D56] hover:text-[#2D3529] hover:bg-[#F0F4ED]'
              }`}
            >
              <Users className="w-4 h-4" />
              <span>Daftar Penanggung Jawab (PJ)</span>
            </button>

            <button
              onClick={() => setActiveView('kapus_dashboard')}
              className={`inline-flex items-center gap-2 px-3.5 sm:px-4 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                activeView === 'kapus_dashboard'
                  ? 'bg-[#2D3529] text-white shadow-md'
                  : 'text-[#5D6D56] hover:text-[#2D3529] hover:bg-[#F0F4ED]'
              }`}
            >
              <LayoutDashboard className="w-4 h-4" />
              <span>Monitoring Kepala Puskesmas</span>
              <span className="bg-[#4A6741] text-white text-[10px] px-1.5 py-0.5 rounded-full font-bold">
                {percentComplete}%
              </span>
            </button>

            <button
              onClick={() => setActiveView('superadmin')}
              className={`inline-flex items-center gap-2 px-3.5 sm:px-4 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                activeView === 'superadmin'
                  ? 'bg-[#2D3529] text-white shadow-md ring-2 ring-[#4A6741]'
                  : 'text-[#4A6741] bg-[#F0F4ED] hover:bg-[#E5ECE0] border border-[#D9E3CC]'
              }`}
            >
              <ShieldCheck className="w-4 h-4 text-[#4A6741]" />
              <span>Super Admin</span>
            </button>
          </div>

          <div className="hidden sm:flex items-center gap-2 text-xs text-[#8A9682]">
            <Layers className="w-3.5 h-3.5 text-[#A0AC98]" />
            <span>Hak Akses Penuh Superadmin Tersedia</span>
          </div>
        </div>
      </div>
    </header>
  );
};
