import React, { useState, useRef } from 'react';
import { 
  FileSpreadsheet, 
  UploadCloud, 
  Download, 
  RotateCcw, 
  X, 
  CheckCircle2, 
  AlertCircle, 
  FileCheck,
  Sparkles,
  Info
} from 'lucide-react';
import { PenanggungJawab, Indikator, PuskesmasInfo } from '../types';
import { exportSakipToExcel, downloadExcelTemplate, parseExcelIndikator } from '../utils/excelHelper';

interface ExcelManagerModalProps {
  isOpen: boolean;
  onClose: () => void;
  pjList: PenanggungJawab[];
  indikatorList: Indikator[];
  puskesmasInfo: PuskesmasInfo;
  onImportExcelSuccess: (newPjList: PenanggungJawab[], newIndikatorList: Indikator[]) => void;
  onResetData: () => void;
}

export const ExcelManagerModal: React.FC<ExcelManagerModalProps> = ({
  isOpen,
  onClose,
  pjList,
  indikatorList,
  puskesmasInfo,
  onImportExcelSuccess,
  onResetData,
}) => {
  if (!isOpen) return null;

  const [isProcessing, setIsProcessing] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileUpload = async (file: File) => {
    setIsProcessing(true);
    setErrorMessage(null);
    setSuccessMessage(null);

    try {
      const result = await parseExcelIndikator(file);
      onImportExcelSuccess(result.pjList, result.indikatorList);
      setSuccessMessage(`Berhasil mengimpor ${result.count} data indikator dan ${result.pjList.length} Penanggung Jawab dari file Excel!`);
    } catch (err: any) {
      setErrorMessage(err.message || 'Terjadi kesalahan saat membaca file Excel.');
    } finally {
      setIsProcessing(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/40 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto">
      <div className="bg-white rounded-3xl max-w-xl w-full p-6 sm:p-7 shadow-2xl space-y-5 my-8 border border-[#E0E7D8]">
        
        {/* Header */}
        <div className="flex items-start justify-between border-b border-[#E0E7D8] pb-3.5">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-[#ECF1E9] text-[#4A6741] flex items-center justify-center shrink-0">
              <FileSpreadsheet className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-bold text-[#2D3529] text-lg">
                Kelola Data Indikator Excel
              </h3>
              <p className="text-xs text-[#8A9682]">
                Impor file Excel indikator e-SAKIP, unduh template, atau ekspor laporan
              </p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="p-2 text-[#8A9682] hover:text-[#2D3529] hover:bg-[#F0F4ED] rounded-xl transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Status Alerts */}
        {successMessage && (
          <div className="p-3.5 bg-[#ECF1E9] border border-[#D9E3CC] rounded-2xl flex items-start gap-2.5 text-xs text-[#2D3529]">
            <CheckCircle2 className="w-4 h-4 text-[#4A6741] shrink-0 mt-0.5" />
            <div>
              <strong className="text-[#4A6741]">Sukses:</strong> {successMessage}
            </div>
          </div>
        )}

        {errorMessage && (
          <div className="p-3.5 bg-rose-50 border border-rose-200 rounded-2xl flex items-start gap-2.5 text-xs text-rose-900">
            <AlertCircle className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
            <div>
              <strong>Gagal:</strong> {errorMessage}
            </div>
          </div>
        )}

        {/* Section 1: Upload Custom Excel */}
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <h4 className="text-xs font-bold uppercase tracking-wider text-[#5D6D56]">
              1. Unggah File Excel Indikator (.xlsx / .xls)
            </h4>
            <span className="text-[10px] text-[#4A6741] font-bold bg-[#ECF1E9] px-2.5 py-0.5 rounded-full border border-[#D9E3CC]">
              Otomatis sinkron PJ & Target
            </span>
          </div>

          <input
            type="file"
            ref={fileInputRef}
            onChange={(e) => {
              if (e.target.files && e.target.files[0]) {
                handleFileUpload(e.target.files[0]);
              }
            }}
            accept=".xlsx,.xls,.csv"
            className="hidden"
          />

          <div
            onClick={() => fileInputRef.current?.click()}
            className="border-2 border-dashed border-[#D9E3CC] hover:border-[#4A6741] bg-[#F9FBF7] hover:bg-[#F0F4ED]/60 rounded-2xl p-6 text-center cursor-pointer transition-all space-y-2"
          >
            <div className="w-12 h-12 rounded-2xl bg-[#ECF1E9] text-[#4A6741] flex items-center justify-center mx-auto">
              <UploadCloud className="w-6 h-6" />
            </div>
            <p className="text-xs font-bold text-[#2D3529]">
              {isProcessing ? 'Sedang Membaca File Excel...' : 'Pilih / Seret File Excel Indikator Anda'}
            </p>
            <p className="text-[11px] text-[#8A9682]">
              Format didukung: .xlsx, .xls, .csv. Sistem akan otomatis memetakan nama PJ, indikator, dan target kinerja.
            </p>
          </div>
        </div>

        {/* Section 2: Download Template & Export */}
        <div className="space-y-3 pt-2 border-t border-[#E0E7D8]">
          <h4 className="text-xs font-bold uppercase tracking-wider text-[#5D6D56]">
            2. Template & Ekspor Laporan
          </h4>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {/* Download Template */}
            <button
              onClick={downloadExcelTemplate}
              className="p-3.5 bg-[#F9FBF7] hover:bg-[#F0F4ED] border border-[#E0E7D8] rounded-2xl text-left transition-colors flex items-center gap-3 cursor-pointer group"
            >
              <div className="w-9 h-9 rounded-xl bg-[#ECF1E9] text-[#4A6741] flex items-center justify-center shrink-0">
                <Download className="w-4 h-4" />
              </div>
              <div>
                <div className="text-xs font-bold text-[#2D3529] group-hover:text-[#4A6741]">
                  Unduh Template Excel
                </div>
                <div className="text-[10px] text-[#8A9682]">
                  Format tabel kolom indikator standar
                </div>
              </div>
            </button>

            {/* Export Current Data */}
            <button
              onClick={() => exportSakipToExcel(pjList, indikatorList, puskesmasInfo)}
              className="p-3.5 bg-[#F0F4ED] hover:bg-[#E5ECE0] border border-[#D9E3CC] rounded-2xl text-left transition-colors flex items-center gap-3 cursor-pointer group"
            >
              <div className="w-9 h-9 rounded-xl bg-[#4A6741] text-white flex items-center justify-center shrink-0 shadow-xs">
                <FileSpreadsheet className="w-4 h-4" />
              </div>
              <div>
                <div className="text-xs font-bold text-[#2D3529] group-hover:text-[#4A6741]">
                  Export Laporan e-SAKIP (.xlsx)
                </div>
                <div className="text-[10px] text-[#5D6D56]">
                  Rekap lengkap 3 sheet siap lapor
                </div>
              </div>
            </button>
          </div>
        </div>

        {/* Section 3: Reset Default */}
        <div className="pt-2 border-t border-[#E0E7D8] flex items-center justify-between">
          <button
            onClick={() => {
              if (confirm('Kembalikan semua data ke daftar indikator bawaan Puskesmas?')) {
                onResetData();
                setSuccessMessage('Data berhasil dikembalikan ke indikator standar Puskesmas.');
              }
            }}
            className="inline-flex items-center gap-1.5 text-xs text-[#8A9682] hover:text-rose-600 transition-colors cursor-pointer font-medium"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Reset ke Data Standar Puskesmas</span>
          </button>

          <button
            onClick={onClose}
            className="px-4 py-2 bg-[#2D3529] text-white text-xs font-bold rounded-xl hover:bg-[#3D4738] transition-colors cursor-pointer"
          >
            Tutup
          </button>
        </div>

      </div>
    </div>
  );
};
