import React, { useState, useRef } from 'react';
import { 
  X, 
  UploadCloud, 
  FileSpreadsheet, 
  Download, 
  CheckCircle2, 
  AlertCircle, 
  Layers, 
  Users, 
  ArrowRight,
  Info,
  ShieldCheck
} from 'lucide-react';
import { PenanggungJawab, KategoriProgram } from '../types';
import { parseExcelPj, downloadPjExcelTemplate } from '../utils/excelHelper';

interface PjImportModalProps {
  isOpen: boolean;
  onClose: () => void;
  onImportSuccess: (importedPjList: Partial<PenanggungJawab>[], mode: 'merge' | 'replace') => void;
  currentPjCount: number;
}

export const PjImportModal: React.FC<PjImportModalProps> = ({
  isOpen,
  onClose,
  onImportSuccess,
  currentPjCount,
}) => {
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [previewPjList, setPreviewPjList] = useState<Partial<PenanggungJawab>[] | null>(null);
  const [importMode, setImportMode] = useState<'merge' | 'replace'>('merge');
  const [isDragOver, setIsDragOver] = useState(false);

  const fileInputRef = useRef<HTMLInputElement>(null);

  if (!isOpen) return null;

  const handleFileChange = async (file: File) => {
    if (!file) return;
    
    // Check file extension
    const validExtensions = ['.xlsx', '.xls', '.csv'];
    const hasValidExt = validExtensions.some(ext => file.name.toLowerCase().endsWith(ext));
    if (!hasValidExt) {
      setErrorMessage('Format berkas harus berupa Excel (.xlsx, .xls) atau .csv');
      return;
    }

    setSelectedFile(file);
    setErrorMessage(null);
    setIsLoading(true);

    try {
      const result = await parseExcelPj(file);
      setPreviewPjList(result.pjList);
    } catch (err: any) {
      setErrorMessage(err.message || 'Gagal memproses file Excel.');
      setPreviewPjList(null);
    } finally {
      setIsLoading(false);
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragOver(false);
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      handleFileChange(e.dataTransfer.files[0]);
    }
  };

  const handleConfirmImport = () => {
    if (!previewPjList || previewPjList.length === 0) return;
    onImportSuccess(previewPjList, importMode);
    onClose();
  };

  const handleReset = () => {
    setSelectedFile(null);
    setPreviewPjList(null);
    setErrorMessage(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/40 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto">
      <div className="bg-white rounded-3xl max-w-2xl w-full p-6 sm:p-7 shadow-2xl space-y-5 my-8 border border-[#E0E7D8]">
        
        {/* Header */}
        <div className="flex items-center justify-between border-b border-[#E0E7D8] pb-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-[#ECF1E9] text-[#4A6741] flex items-center justify-center">
              <Users className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-bold text-[#2D3529] text-base sm:text-lg">
                Impor Data Penanggung Jawab (PJ)
              </h3>
              <p className="text-xs text-[#8A9682]">
                Unggah berkas Excel (.xlsx/.xls) atau CSV untuk mendaftarkan PJ secara massal
              </p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="p-1.5 text-[#8A9682] hover:text-[#2D3529] hover:bg-[#F0F4ED] rounded-xl transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Action Options & Template Notice */}
        <div className="bg-[#F9FBF7] rounded-2xl p-4 border border-[#E0E7D8] flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs">
          <div className="space-y-1">
            <div className="font-bold text-[#2D3529] flex items-center gap-1.5">
              <Info className="w-4 h-4 text-[#4A6741]" />
              <span>Belum punya format Excel PJ?</span>
            </div>
            <p className="text-[#8A9682]">
              Unduh template resmi berformat standar untuk mempermudah pengisian kolom.
            </p>
          </div>

          <button
            onClick={downloadPjExcelTemplate}
            className="px-3.5 py-2 text-xs font-bold text-[#4A6741] bg-[#ECF1E9] hover:bg-[#DCE4D6] border border-[#D9E3CC] rounded-xl transition-colors cursor-pointer inline-flex items-center gap-1.5 shrink-0"
          >
            <Download className="w-3.5 h-3.5" />
            <span>Unduh Template PJ (.xlsx)</span>
          </button>
        </div>

        {/* File Dropzone */}
        {!previewPjList ? (
          <div
            onDragOver={(e) => {
              e.preventDefault();
              setIsDragOver(true);
            }}
            onDragLeave={() => setIsDragOver(false)}
            onDrop={handleDrop}
            onClick={() => fileInputRef.current?.click()}
            className={`border-2 border-dashed rounded-3xl p-8 text-center cursor-pointer transition-all flex flex-col items-center justify-center gap-3 ${
              isDragOver
                ? 'border-[#4A6741] bg-[#ECF1E9]'
                : 'border-[#D9E3CC] bg-[#FAFCF8] hover:border-[#4A6741] hover:bg-[#F5F8F2]'
            }`}
          >
            <input
              ref={fileInputRef}
              type="file"
              accept=".xlsx,.xls,.csv"
              className="hidden"
              onChange={(e) => {
                if (e.target.files && e.target.files[0]) {
                  handleFileChange(e.target.files[0]);
                }
              }}
            />

            <div className="w-14 h-14 rounded-2xl bg-[#ECF1E9] text-[#4A6741] flex items-center justify-center shadow-xs">
              <UploadCloud className="w-7 h-7" />
            </div>

            <div className="space-y-1 text-center">
              <div className="text-sm font-bold text-[#2D3529]">
                Pilih Berkas Excel PJ atau Tarik ke Sini
              </div>
              <p className="text-xs text-[#8A9682]">
                Mendukung format .xlsx, .xls, atau .csv (Maks. 10 MB)
              </p>
            </div>

            {isLoading && (
              <div className="inline-flex items-center gap-2 text-xs font-bold text-[#4A6741]">
                <div className="w-3.5 h-3.5 border-2 border-[#4A6741] border-t-transparent rounded-full animate-spin" />
                <span>Membaca data Excel...</span>
              </div>
            )}
          </div>
        ) : (
          /* Preview of Parsed PJs */
          <div className="space-y-4">
            <div className="flex items-center justify-between bg-[#ECF1E9] px-4 py-3 rounded-2xl border border-[#D9E3CC] text-xs">
              <div className="flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-[#4A6741]" />
                <span className="font-bold text-[#2D3529]">
                  Terdeteksi {previewPjList.length} Penanggung Jawab pada berkas:
                </span>
                <span className="font-mono text-[#4A6741] font-semibold">{selectedFile?.name}</span>
              </div>
              
              <button
                onClick={handleReset}
                className="text-xs font-bold text-[#5D6D56] hover:text-rose-600 cursor-pointer"
              >
                Ganti Berkas
              </button>
            </div>

            {/* Import Mode Selection */}
            <div className="space-y-2">
              <label className="text-xs font-bold text-[#2D3529] block">
                Metode Penggabungan Data:
              </label>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                <label
                  className={`p-3.5 rounded-2xl border cursor-pointer transition-all flex items-start gap-2.5 ${
                    importMode === 'merge'
                      ? 'border-[#4A6741] bg-[#F5F8F2] ring-1 ring-[#4A6741]'
                      : 'border-[#E0E7D8] bg-[#F9FBF7] hover:bg-white'
                  }`}
                >
                  <input
                    type="radio"
                    name="importMode"
                    value="merge"
                    checked={importMode === 'merge'}
                    onChange={() => setImportMode('merge')}
                    className="mt-0.5 text-[#4A6741] focus:ring-[#4A6741]"
                  />
                  <div>
                    <div className="font-bold text-[#2D3529]">Gabungkan / Tambahkan (Merge)</div>
                    <div className="text-[11px] text-[#8A9682] mt-0.5">
                      Memperbarui data PJ yang cocok dan menambahkan data PJ baru tanpa menghapus data yang ada.
                    </div>
                  </div>
                </label>

                <label
                  className={`p-3.5 rounded-2xl border cursor-pointer transition-all flex items-start gap-2.5 ${
                    importMode === 'replace'
                      ? 'border-[#4A6741] bg-[#F5F8F2] ring-1 ring-[#4A6741]'
                      : 'border-[#E0E7D8] bg-[#F9FBF7] hover:bg-white'
                  }`}
                >
                  <input
                    type="radio"
                    name="importMode"
                    value="replace"
                    checked={importMode === 'replace'}
                    onChange={() => setImportMode('replace')}
                    className="mt-0.5 text-[#4A6741] focus:ring-[#4A6741]"
                  />
                  <div>
                    <div className="font-bold text-[#2D3529]">Ganti Seluruh Data PJ (Replace)</div>
                    <div className="text-[11px] text-[#8A9682] mt-0.5">
                      Menggantikan {currentPjCount} PJ saat ini dengan {previewPjList.length} data PJ dari berkas Excel.
                    </div>
                  </div>
                </label>
              </div>
            </div>

            {/* Preview Table */}
            <div className="max-h-56 overflow-y-auto border border-[#E0E7D8] rounded-2xl">
              <table className="w-full text-left text-xs border-collapse">
                <thead className="bg-[#F0F4ED] text-[#5D6D56] font-bold uppercase tracking-wider text-[10px] sticky top-0">
                  <tr>
                    <th className="py-2.5 px-3">No</th>
                    <th className="py-2.5 px-3">Nama & NIP</th>
                    <th className="py-2.5 px-3">Jabatan / Program</th>
                    <th className="py-2.5 px-3">Kategori</th>
                    <th className="py-2.5 px-3">Kontak</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E0E7D8]">
                  {previewPjList.map((pj, i) => (
                    <tr key={i} className="hover:bg-[#F9FBF7]">
                      <td className="py-2 px-3 text-[#8A9682]">{i + 1}</td>
                      <td className="py-2 px-3 font-bold text-[#2D3529]">
                        <div>{pj.nama}</div>
                        {pj.nip && <div className="text-[10px] text-[#8A9682] font-mono">{pj.nip}</div>}
                      </td>
                      <td className="py-2 px-3 text-[#3D4439]">{pj.jabatan}</td>
                      <td className="py-2 px-3">
                        <span className="text-[10px] font-semibold bg-[#F0F4ED] text-[#4A6741] px-2 py-0.5 rounded-md">
                          {pj.kategori}
                        </span>
                      </td>
                      <td className="py-2 px-3 text-[#8A9682]">{pj.kontak || '-'}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* Error Alert */}
        {errorMessage && (
          <div className="flex items-center gap-2 p-3 bg-rose-50 text-rose-800 rounded-xl text-xs border border-rose-200">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{errorMessage}</span>
          </div>
        )}

        {/* Modal Actions */}
        <div className="pt-4 border-t border-[#E0E7D8] flex items-center justify-between">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 text-xs text-[#5D6D56] hover:text-[#2D3529] hover:bg-[#F0F4ED] rounded-xl font-bold cursor-pointer transition-colors"
          >
            Batal
          </button>

          {previewPjList && (
            <button
              type="button"
              onClick={handleConfirmImport}
              className="px-5 py-2.5 bg-[#4A6741] hover:bg-[#3D5535] text-white font-bold text-xs rounded-xl shadow-md shadow-[#4A674133] cursor-pointer inline-flex items-center gap-1.5 transition-all"
            >
              <CheckCircle2 className="w-4 h-4" />
              <span>Simpan & Terapkan ({previewPjList.length} PJ)</span>
            </button>
          )}
        </div>

      </div>
    </div>
  );
};
