import React, { useState, useRef } from 'react';
import {
  X,
  Upload,
  FileSpreadsheet,
  Download,
  AlertCircle,
  CheckCircle2,
  HelpCircle,
  Database,
  RefreshCw,
  Search,
  Users
} from 'lucide-react';
import { Indikator, PenanggungJawab } from '../types';
import { downloadIndikatorExcelTemplate, parseExcelIndikatorList } from '../utils/excelHelper';

interface IndikatorImportModalProps {
  isOpen: boolean;
  onClose: () => void;
  existingPjList: PenanggungJawab[];
  currentIndikatorCount: number;
  onImportSuccess: (
    importedIndikators: Indikator[],
    newPjs: Partial<PenanggungJawab>[],
    mode: 'merge' | 'replace'
  ) => void;
}

export const IndikatorImportModal: React.FC<IndikatorImportModalProps> = ({
  isOpen,
  onClose,
  existingPjList,
  currentIndikatorCount,
  onImportSuccess
}) => {
  const [dragActive, setDragActive] = useState(false);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [parsedData, setParsedData] = useState<{
    indikatorList: Indikator[];
    newPjsFound: Partial<PenanggungJawab>[];
    total: number;
  } | null>(null);
  const [importMode, setImportMode] = useState<'merge' | 'replace'>('merge');
  const [searchPreview, setSearchPreview] = useState('');
  const [filterKategoriPreview, setFilterKategoriPreview] = useState('all');

  const fileInputRef = useRef<HTMLInputElement>(null);

  if (!isOpen) return null;

  const handleResetModal = () => {
    setSelectedFile(null);
    setParsedData(null);
    setErrorMsg(null);
    setIsLoading(false);
    setSearchPreview('');
    setFilterKategoriPreview('all');
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const handleClose = () => {
    handleResetModal();
    onClose();
  };

  const handleFileProcess = async (file: File) => {
    if (!file) return;
    const fileExt = file.name.split('.').pop()?.toLowerCase();
    if (!['xlsx', 'xls', 'csv'].includes(fileExt || '')) {
      setErrorMsg('Format berkas tidak didukung. Harap unggah file .xlsx, .xls, atau .csv');
      return;
    }

    setSelectedFile(file);
    setIsLoading(true);
    setErrorMsg(null);

    try {
      const result = await parseExcelIndikatorList(file, existingPjList);
      setParsedData(result);
    } catch (err: any) {
      setErrorMsg(err.message || 'Gagal memproses file Excel.');
      setParsedData(null);
    } finally {
      setIsLoading(false);
    }
  };

  const handleDrag = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === 'dragenter' || e.type === 'dragover') {
      setDragActive(true);
    } else if (e.type === 'dragleave') {
      setDragActive(false);
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      handleFileProcess(e.dataTransfer.files[0]);
    }
  };

  const handleSubmit = () => {
    if (!parsedData || parsedData.indikatorList.length === 0) return;
    onImportSuccess(parsedData.indikatorList, parsedData.newPjsFound, importMode);
    handleClose();
  };

  // Preview filtering
  const filteredPreview = parsedData?.indikatorList.filter(ind => {
    const matchSearch =
      ind.namaIndikator.toLowerCase().includes(searchPreview.toLowerCase()) ||
      ind.kodeIndikator.toLowerCase().includes(searchPreview.toLowerCase()) ||
      ind.sasaranStrategis.toLowerCase().includes(searchPreview.toLowerCase());
    const matchKategori = filterKategoriPreview === 'all' || ind.kategori === filterKategoriPreview;
    return matchSearch && matchKategori;
  }) || [];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs animate-fade-in overflow-y-auto">
      <div className="bg-white rounded-3xl shadow-2xl border border-[#E0E7D8] w-full max-w-4xl max-h-[92vh] flex flex-col overflow-hidden my-auto">
        
        {/* Header */}
        <div className="px-6 py-5 border-b border-[#E0E7D8] bg-[#F7F9F5] flex items-center justify-between shrink-0">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-[#4A67411A] text-[#4A6741] flex items-center justify-center border border-[#4A674133]">
              <FileSpreadsheet className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-base sm:text-lg font-bold text-[#2D3529]">
                Inport Master Indikator dari Excel
              </h2>
              <p className="text-xs text-[#8A9682]">
                Unggah berkas Excel (.xlsx, .xls, .csv) untuk menambah atau memperbarui target & indikator
              </p>
            </div>
          </div>

          <button
            onClick={handleClose}
            className="p-2 text-[#8A9682] hover:text-[#2D3529] hover:bg-[#E0E7D8] rounded-xl transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content Body */}
        <div className="p-6 overflow-y-auto space-y-6 flex-1">

          {/* Download Template Banner */}
          <div className="bg-[#F0F4ED] border border-[#D9E3CC] rounded-2xl p-4 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
            <div className="flex items-start gap-3">
              <HelpCircle className="w-5 h-5 text-[#4A6741] shrink-0 mt-0.5" />
              <div>
                <h4 className="text-xs font-bold text-[#2D3529]">
                  Gunakan Template Resmi Indikator SAKIP
                </h4>
                <p className="text-[11px] text-[#5D6D56]">
                  Pastikan format kolom sesuai dengan template standar (Kode Indikator, Nama, Sasaran, PJ Pengampu, Target, Satuan, Periode, Kategori).
                </p>
              </div>
            </div>

            <button
              onClick={() => downloadIndikatorExcelTemplate()}
              className="px-3.5 py-2 bg-white hover:bg-[#EAEFE4] text-[#4A6741] border border-[#4A67414D] text-xs font-bold rounded-xl shrink-0 inline-flex items-center gap-1.5 shadow-xs transition-all cursor-pointer"
            >
              <Download className="w-4 h-4" />
              <span>Unduh Template (.xlsx)</span>
            </button>
          </div>

          {/* Upload Dropzone */}
          {!parsedData && (
            <div
              onDragEnter={handleDrag}
              onDragLeave={handleDrag}
              onDragOver={handleDrag}
              onDrop={handleDrop}
              onClick={() => fileInputRef.current?.click()}
              className={`border-2 border-dashed rounded-3xl p-8 text-center cursor-pointer transition-all flex flex-col items-center justify-center gap-3 ${
                dragActive
                  ? 'border-[#4A6741] bg-[#F0F4ED]'
                  : 'border-[#D0DBC7] bg-[#FBFDF9] hover:bg-[#F4F7F1] hover:border-[#4A6741]'
              }`}
            >
              <input
                ref={fileInputRef}
                type="file"
                accept=".xlsx, .xls, .csv"
                className="hidden"
                onChange={(e) => {
                  if (e.target.files && e.target.files[0]) {
                    handleFileProcess(e.target.files[0]);
                  }
                }}
              />

              <div className="w-14 h-14 rounded-2xl bg-[#ECF1E9] text-[#4A6741] flex items-center justify-center shadow-xs">
                {isLoading ? (
                  <RefreshCw className="w-7 h-7 animate-spin" />
                ) : (
                  <Upload className="w-7 h-7" />
                )}
              </div>

              <div>
                <p className="text-sm font-bold text-[#2D3529]">
                  {isLoading ? 'Sedang membaca dan menganalisis berkas...' : 'Tarik & lepas file Excel indikator ke sini'}
                </p>
                <p className="text-xs text-[#8A9682] mt-1">
                  atau klik untuk memilih file dari perangkat Anda (.xlsx, .xls, .csv)
                </p>
              </div>

              <div className="inline-flex items-center gap-2 text-[11px] font-semibold text-[#5D6D56] bg-white px-3 py-1.5 rounded-xl border border-[#E0E7D8]">
                <span>Mendukung pengenalan otomatis PJ & Kategori Program</span>
              </div>
            </div>
          )}

          {/* Error Message */}
          {errorMsg && (
            <div className="p-4 bg-rose-50 border border-rose-200 text-rose-700 rounded-2xl flex items-start gap-3 text-xs">
              <AlertCircle className="w-5 h-5 shrink-0 mt-0.5" />
              <div>
                <strong className="font-bold">Gagal memproses file:</strong>
                <p className="mt-0.5">{errorMsg}</p>
                <button
                  onClick={handleResetModal}
                  className="mt-2 text-[11px] font-bold text-rose-800 underline hover:no-underline cursor-pointer"
                >
                  Coba unggah berkas lainnya
                </button>
              </div>
            </div>
          )}

          {/* Parsed Preview Table */}
          {parsedData && (
            <div className="space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-[#F0F4ED] p-4 rounded-2xl border border-[#D9E3CC]">
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-xl bg-[#4A6741] text-white flex items-center justify-center font-bold text-xs">
                    <CheckCircle2 className="w-5 h-5" />
                  </div>
                  <div>
                    <div className="text-xs font-bold text-[#2D3529]">
                      Berkas Berhasil Dibaca: <span className="text-[#4A6741]">{selectedFile?.name}</span>
                    </div>
                    <div className="text-[11px] text-[#5D6D56]">
                      Terdeteksi <strong>{parsedData.total} Indikator Kinerja</strong>
                      {parsedData.newPjsFound.length > 0 && (
                        <span> &bull; <strong>{parsedData.newPjsFound.length} PJ Baru</strong> otomatis dibuat</span>
                      )}
                    </div>
                  </div>
                </div>

                <button
                  onClick={handleResetModal}
                  className="text-xs font-bold text-[#4A6741] hover:text-[#3D5535] bg-white px-3 py-1.5 rounded-xl border border-[#4A67414D] cursor-pointer"
                >
                  Ganti File Excel
                </button>
              </div>

              {/* Alert if new PJs are found */}
              {parsedData.newPjsFound.length > 0 && (
                <div className="p-3 bg-amber-50 border border-amber-200 text-amber-800 rounded-xl text-xs flex items-start gap-2.5">
                  <Users className="w-4 h-4 shrink-0 text-amber-600 mt-0.5" />
                  <div>
                    <strong>Informasi PJ Baru:</strong> Terdapat {parsedData.newPjsFound.length} nama Penanggung Jawab di berkas yang belum ada di daftar PJ sistem ({parsedData.newPjsFound.map(p => p.nama).join(', ')}). Sistem akan otomatis mendaftarkannya sebagai PJ Program.
                  </div>
                </div>
              )}

              {/* Search & Filter Preview */}
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
                <div className="relative flex-1 max-w-sm">
                  <Search className="w-4 h-4 text-[#8A9682] absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    placeholder="Cari kode atau nama indikator..."
                    value={searchPreview}
                    onChange={(e) => setSearchPreview(e.target.value)}
                    className="w-full pl-9 pr-3 py-1.5 text-xs bg-[#F9FBF7] border border-[#E0E7D8] rounded-xl text-[#2D3529] focus:outline-hidden"
                  />
                </div>

                <div className="flex items-center gap-2">
                  <select
                    value={filterKategoriPreview}
                    onChange={(e) => setFilterKategoriPreview(e.target.value)}
                    className="px-3 py-1.5 text-xs bg-[#F9FBF7] border border-[#E0E7D8] rounded-xl text-[#2D3529] font-medium focus:outline-hidden"
                  >
                    <option value="all">Semua Kategori</option>
                    <option value="UKM Esensial">UKM Esensial</option>
                    <option value="UKM Pengembangan">UKM Pengembangan</option>
                    <option value="UKP & Farmasi">UKP & Farmasi</option>
                    <option value="Tata Usaha & Manajemen">Tata Usaha & Manajemen</option>
                    <option value="Mutu & Keselamatan">Mutu & Keselamatan</option>
                    <option value="Program Prioritas Nasional">Program Prioritas Nasional</option>
                  </select>

                  <span className="text-xs text-[#8A9682] font-semibold whitespace-nowrap">
                    Menampilkan {filteredPreview.length} dari {parsedData.total}
                  </span>
                </div>
              </div>

              {/* Preview Table */}
              <div className="max-h-60 overflow-y-auto border border-[#E0E7D8] rounded-2xl">
                <table className="w-full text-left text-xs border-collapse">
                  <thead className="bg-[#F0F4ED] sticky top-0 border-b border-[#E0E7D8] text-[#5D6D56] font-bold text-[10px] uppercase">
                    <tr>
                      <th className="py-2.5 px-3">Kode</th>
                      <th className="py-2.5 px-3">Nama Indikator</th>
                      <th className="py-2.5 px-3">PJ Pengampu</th>
                      <th className="py-2.5 px-3">Kategori</th>
                      <th className="py-2.5 px-3 text-center">Target</th>
                      <th className="py-2.5 px-3 text-center">Periode</th>
                      <th className="py-2.5 px-3 text-center">Status</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#E0E7D8]">
                    {filteredPreview.map((ind, idx) => {
                      const pjMatch = existingPjList.find(p => p.id === ind.pjId) ||
                        parsedData.newPjsFound.find(p => p.id === ind.pjId);
                      
                      return (
                        <tr key={idx} className="hover:bg-[#F9FBF7]">
                          <td className="py-2.5 px-3 font-mono font-bold text-[#4A6741]">
                            {ind.kodeIndikator}
                          </td>
                          <td className="py-2.5 px-3 max-w-xs">
                            <div className="font-bold text-[#2D3529] line-clamp-1">{ind.namaIndikator}</div>
                            <div className="text-[10px] text-[#8A9682] line-clamp-1">{ind.sasaranStrategis}</div>
                          </td>
                          <td className="py-2.5 px-3">
                            <div className="font-semibold text-[#2D3529] line-clamp-1">
                              {pjMatch?.nama || 'PJ Baru'}
                            </div>
                            {parsedData.newPjsFound.some(p => p.id === ind.pjId) && (
                              <span className="text-[9px] bg-amber-100 text-amber-800 font-bold px-1.5 py-0.2 rounded">PJ Baru</span>
                            )}
                          </td>
                          <td className="py-2.5 px-3 text-[11px] text-[#5D6D56]">
                            {ind.kategori}
                          </td>
                          <td className="py-2.5 px-3 text-center font-bold text-[#2D3529]">
                            {ind.target} {ind.satuan}
                          </td>
                          <td className="py-2.5 px-3 text-center font-semibold text-[#5D6D56]">
                            {ind.periode}
                          </td>
                          <td className="py-2.5 px-3 text-center">
                            {ind.statusUpload === 'sudah_upload' ? (
                              <span className="text-[10px] bg-emerald-100 text-emerald-800 px-2 py-0.5 rounded-full font-bold">
                                Sudah Upload
                              </span>
                            ) : (
                              <span className="text-[10px] bg-gray-100 text-gray-700 px-2 py-0.5 rounded-full">
                                Belum Upload
                              </span>
                            )}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>

              {/* Import Mode Choice */}
              <div className="bg-[#FBFDF9] border border-[#E0E7D8] rounded-2xl p-4 space-y-3">
                <label className="block text-xs font-bold text-[#2D3529]">
                  Pilih Metode Impor Data:
                </label>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  
                  {/* Merge Mode */}
                  <div
                    onClick={() => setImportMode('merge')}
                    className={`p-3 rounded-xl border cursor-pointer transition-all flex items-start gap-3 ${
                      importMode === 'merge'
                        ? 'border-[#4A6741] bg-[#F0F4ED] ring-2 ring-[#4A674126]'
                        : 'border-[#E0E7D8] bg-white hover:bg-[#F9FBF7]'
                    }`}
                  >
                    <input
                      type="radio"
                      name="importMode"
                      checked={importMode === 'merge'}
                      onChange={() => setImportMode('merge')}
                      className="mt-1 accent-[#4A6741]"
                    />
                    <div>
                      <div className="font-bold text-xs text-[#2D3529] flex items-center gap-1.5">
                        <span>Gabungkan & Update (Merge)</span>
                        <span className="text-[10px] bg-[#4A6741] text-white px-2 py-0.2 rounded-full font-semibold">
                          Direkomendasikan
                        </span>
                      </div>
                      <p className="text-[11px] text-[#8A9682] mt-0.5">
                        Memperbarui indikator lama yang memiliki Kode Indikator sama, serta menambahkan indikator baru tanpa menghapus data bukti dukung yang sudah ada.
                      </p>
                    </div>
                  </div>

                  {/* Replace Mode */}
                  <div
                    onClick={() => setImportMode('replace')}
                    className={`p-3 rounded-xl border cursor-pointer transition-all flex items-start gap-3 ${
                      importMode === 'replace'
                        ? 'border-rose-500 bg-rose-50/50 ring-2 ring-rose-500/20'
                        : 'border-[#E0E7D8] bg-white hover:bg-[#F9FBF7]'
                    }`}
                  >
                    <input
                      type="radio"
                      name="importMode"
                      checked={importMode === 'replace'}
                      onChange={() => setImportMode('replace')}
                      className="mt-1 accent-rose-600"
                    />
                    <div>
                      <div className="font-bold text-xs text-rose-800">
                        Ganti Seluruh Indikator (Replace)
                      </div>
                      <p className="text-[11px] text-[#8A9682] mt-0.5">
                        Mengganti seluruh ({currentIndikatorCount}) indikator saat ini dengan data dari file Excel ini.
                      </p>
                    </div>
                  </div>

                </div>
              </div>
            </div>
          )}

        </div>

        {/* Footer Actions */}
        <div className="px-6 py-4 border-t border-[#E0E7D8] bg-[#F7F9F5] flex flex-col sm:flex-row items-center justify-between gap-3 shrink-0">
          <div className="text-xs text-[#8A9682]">
            {parsedData ? (
              <span>Siap mengimpor <strong>{parsedData.total} indikator</strong> ke e-SAKIP</span>
            ) : (
              <span>File template: <strong>Template_Import_Master_Indikator_eSAKIP.xlsx</strong></span>
            )}
          </div>

          <div className="flex items-center gap-2 w-full sm:w-auto">
            <button
              onClick={handleClose}
              className="flex-1 sm:flex-none px-4 py-2 text-xs font-bold text-[#5D6D56] hover:bg-[#E0E7D8] rounded-xl transition-colors cursor-pointer"
            >
              Batal
            </button>

            {parsedData && (
              <button
                onClick={handleSubmit}
                className="flex-1 sm:flex-none px-5 py-2.5 bg-[#4A6741] hover:bg-[#3D5535] text-white text-xs font-bold rounded-xl shadow-md shadow-[#4A674133] transition-all cursor-pointer inline-flex items-center justify-center gap-1.5"
              >
                <Database className="w-4 h-4" />
                <span>Terapkan ({parsedData.total} Indikator)</span>
              </button>
            )}
          </div>
        </div>

      </div>
    </div>
  );
};
