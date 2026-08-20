import React, { useState, useRef } from 'react';
import { 
  UploadCloud, 
  FileText, 
  Link as LinkIcon, 
  X, 
  CheckCircle2, 
  AlertCircle, 
  Sparkles,
  FileCheck,
  Percent,
  Trash2
} from 'lucide-react';
import confetti from 'canvas-confetti';
import { Indikator, BuktiDukung } from '../types';
import { VoiceInputButton } from './VoiceInputButton';

interface UploadModalProps {
  isOpen: boolean;
  indikator: Indikator | null;
  onClose: () => void;
  onSaveUpload: (
    indikatorId: string,
    bukti: BuktiDukung,
    realisasi?: number
  ) => void;
}

export const UploadModal: React.FC<UploadModalProps> = ({
  isOpen,
  indikator,
  onClose,
  onSaveUpload,
}) => {
  if (!isOpen || !indikator) return null;

  const [uploadTab, setUploadTab] = useState<'file' | 'link'>('file');
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [fileBase64, setFileBase64] = useState<string | undefined>(indikator.buktiDukung?.dataUrl);
  const [fileName, setFileName] = useState<string>(indikator.buktiDukung?.namaFile || '');
  const [fileSize, setFileSize] = useState<string>(indikator.buktiDukung?.ukuranFile || '');
  const [linkDrive, setLinkDrive] = useState<string>(indikator.buktiDukung?.linkDrive || '');
  const [realisasi, setRealisasi] = useState<string>(
    indikator.realisasi !== undefined ? String(indikator.realisasi) : ''
  );
  const [catatan, setCatatan] = useState<string>(indikator.buktiDukung?.catatan || '');
  const [analisisHambatan, setAnalisisHambatan] = useState<string>(indikator.buktiDukung?.analisisHambatan || '');
  const [rencanaTindakLanjut, setRencanaTindakLanjut] = useState<string>(indikator.buktiDukung?.rencanaTindakLanjut || '');
  const [isDragging, setIsDragging] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const parsedRealisasi = realisasi !== '' ? parseFloat(realisasi) : undefined;
  const capaianPersen = (parsedRealisasi !== undefined && indikator.target > 0)
    ? Math.round((parsedRealisasi / indikator.target) * 100)
    : null;

  const handleFileChange = (file: File) => {
    setSelectedFile(file);
    setFileName(file.name);
    
    // Format file size
    const sizeInKb = file.size / 1024;
    const formattedSize = sizeInKb > 1024 
      ? `${(sizeInKb / 1024).toFixed(1)} MB` 
      : `${Math.round(sizeInKb)} KB`;
    setFileSize(formattedSize);

    // Read preview or base64 if small file
    if (file.size < 5 * 1024 * 1024) { // < 5MB
      const reader = new FileReader();
      reader.onload = () => {
        setFileBase64(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = () => {
    setIsDragging(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      handleFileChange(e.dataTransfer.files[0]);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    if (uploadTab === 'file' && !fileName) {
      alert('Silakan pilih berkas dokumen bukti dukung terlebih dahulu.');
      return;
    }

    if (uploadTab === 'link' && !linkDrive) {
      alert('Silakan masukkan tautan Google Drive / Cloud Dokumen bukti dukung.');
      return;
    }

    const bukti: BuktiDukung = {
      id: indikator.buktiDukung?.id || `buk-${Date.now()}`,
      namaFile: uploadTab === 'file' ? fileName : (fileName || 'Tautan Google Drive'),
      ukuranFile: uploadTab === 'file' ? fileSize : undefined,
      dataUrl: fileBase64,
      linkDrive: uploadTab === 'link' ? linkDrive : undefined,
      tanggalUpload: new Date().toISOString(),
      catatan: catatan.trim() || undefined,
      analisisHambatan: analisisHambatan.trim() || undefined,
      rencanaTindakLanjut: rencanaTindakLanjut.trim() || undefined,
    };

    onSaveUpload(indikator.id, bukti, parsedRealisasi);

    // Trigger celebratory confetti
    confetti({
      particleCount: 50,
      spread: 60,
      origin: { y: 0.7 }
    });

    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/40 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto">
      <div className="bg-white rounded-3xl max-w-2xl w-full p-6 sm:p-7 shadow-2xl space-y-5 my-8 border border-[#E0E7D8]">
        
        {/* Header */}
        <div className="flex items-start justify-between border-b border-[#E0E7D8] pb-4">
          <div className="space-y-1">
            <div className="flex items-center gap-2">
              <span className="text-[10px] font-mono font-bold text-[#4A6741] bg-[#F0F4ED] px-2.5 py-0.5 rounded-full border border-[#D9E3CC]">
                {indikator.kodeIndikator}
              </span>
              <span className="text-xs font-semibold text-[#8A9682]">
                Periode: {indikator.periode}
              </span>
            </div>
            <h3 className="font-bold text-[#2D3529] text-lg sm:text-xl leading-snug">
              Upload Bukti Dukung e-SAKIP
            </h3>
          </div>

          <button
            onClick={onClose}
            className="p-2 text-[#8A9682] hover:text-[#2D3529] hover:bg-[#F0F4ED] rounded-xl transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Indicator Summary Banner */}
        <div className="bg-[#F9FBF7] rounded-2xl p-4 border border-[#E0E7D8] space-y-2">
          <div className="text-xs text-[#8A9682] font-medium">
            Sasaran: {indikator.sasaranStrategis}
          </div>
          <div className="text-sm font-bold text-[#2D3529]">
            {indikator.namaIndikator}
          </div>
          
          <div className="flex items-center gap-4 text-xs pt-1">
            <div className="bg-white px-3 py-1 rounded-xl border border-[#E0E7D8]">
              <span className="text-[#8A9682] font-medium">Target: </span>
              <strong className="text-[#2D3529]">{indikator.target} {indikator.satuan}</strong>
            </div>
            {capaianPersen !== null && (
              <div className="bg-[#ECF1E9] px-3 py-1 rounded-xl border border-[#D9E3CC] text-[#4A6741] font-bold">
                Capaian Saat Ini: {capaianPersen}%
              </div>
            )}
          </div>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          
          {/* Input Realisasi Angka (Optional but standard for SAKIP) */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <div className="flex items-center justify-between">
                <label className="text-xs font-bold text-[#2D3529] block">
                  Angka Realisasi Capaian ({indikator.satuan})
                </label>
                <VoiceInputButton
                  currentValue={realisasi}
                  onTranscript={(text) => {
                    // Extract numbers if spoken
                    const numMatch = text.replace(/,/g, '.').match(/[-+]?[0-9]*\.?[0-9]+/);
                    if (numMatch) {
                      setRealisasi(numMatch[0]);
                    } else {
                      setRealisasi(text);
                    }
                  }}
                  mode="replace"
                  size="xs"
                  title="Sebutkan angka realisasi"
                />
              </div>
              <div className="relative">
                <input
                  type="number"
                  step="any"
                  placeholder={`Contoh: ${indikator.target}`}
                  value={realisasi}
                  onChange={(e) => setRealisasi(e.target.value)}
                  className="w-full px-3.5 py-2.5 text-xs sm:text-sm bg-[#F9FBF7] border border-[#E0E7D8] rounded-xl focus:ring-2 focus:ring-[#4A6741] focus:bg-white focus:outline-hidden text-[#2D3529] font-bold"
                />
              </div>
              <p className="text-[11px] text-[#8A9682]">
                Masukkan nilai capaian aktual untuk indikator ini
              </p>
            </div>

            {capaianPersen !== null && (
              <div className="bg-[#F0F4ED] rounded-xl p-3 border border-[#D9E3CC] flex items-center justify-between">
                <div>
                  <span className="text-[10px] text-[#5D6D56] uppercase font-bold block">
                    Persentase Capaian
                  </span>
                  <span className="text-xl font-extrabold text-[#4A6741]">
                    {capaianPersen}%
                  </span>
                </div>
                <span className={`text-xs font-bold px-2.5 py-0.5 rounded-full ${
                  capaianPersen >= 100 
                    ? 'bg-[#ECF1E9] text-[#4A6741] border border-[#D9E3CC]' 
                    : 'bg-amber-100 text-amber-800'
                }`}>
                  {capaianPersen >= 100 ? 'Memenuhi Target' : 'Di Bawah Target'}
                </span>
              </div>
            )}
          </div>

          {/* Upload Method Tabs */}
          <div className="space-y-2 pt-1">
            <label className="text-xs font-bold text-[#2D3529] block">
              Pilih Cara Unggah Bukti Dukung:
            </label>
            
            <div className="flex items-center gap-2 border-b border-[#E0E7D8] pb-2">
              <button
                type="button"
                onClick={() => setUploadTab('file')}
                className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl text-xs font-bold transition-colors cursor-pointer ${
                  uploadTab === 'file'
                    ? 'bg-[#4A6741] text-white shadow-sm shadow-[#4A674122]'
                    : 'bg-[#F0F4ED] text-[#5D6D56] hover:bg-[#E5ECE0]'
                }`}
              >
                <FileText className="w-3.5 h-3.5" />
                <span>Unggah Berkas File</span>
              </button>

              <button
                type="button"
                onClick={() => setUploadTab('link')}
                className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl text-xs font-bold transition-colors cursor-pointer ${
                  uploadTab === 'link'
                    ? 'bg-[#4A6741] text-white shadow-sm shadow-[#4A674122]'
                    : 'bg-[#F0F4ED] text-[#5D6D56] hover:bg-[#E5ECE0]'
                }`}
              >
                <LinkIcon className="w-3.5 h-3.5" />
                <span>Tautan Google Drive / Link</span>
              </button>
            </div>

            {/* TAB A: File Upload */}
            {uploadTab === 'file' && (
              <div className="space-y-3">
                <input
                  type="file"
                  ref={fileInputRef}
                  onChange={(e) => {
                    if (e.target.files && e.target.files[0]) {
                      handleFileChange(e.target.files[0]);
                    }
                  }}
                  accept=".pdf,.doc,.docx,.xls,.xlsx,.ppt,.pptx,.jpg,.jpeg,.png,.zip"
                  className="hidden"
                />

                {fileName ? (
                  <div className="p-4 bg-[#F0F4ED] rounded-2xl border border-[#D9E3CC] flex items-center justify-between gap-3">
                    <div className="flex items-center gap-3 overflow-hidden">
                      <div className="w-10 h-10 rounded-xl bg-[#4A6741] text-white flex items-center justify-center shrink-0 shadow-xs">
                        <FileCheck className="w-5 h-5" />
                      </div>
                      <div className="truncate">
                        <p className="text-xs font-bold text-[#2D3529] truncate">
                          {fileName}
                        </p>
                        {fileSize && (
                          <p className="text-[11px] text-[#5D6D56]">
                            Ukuran: {fileSize}
                          </p>
                        )}
                      </div>
                    </div>

                    <div className="flex items-center gap-2 shrink-0">
                      <button
                        type="button"
                        onClick={() => fileInputRef.current?.click()}
                        className="text-xs font-bold text-[#4A6741] bg-white px-3 py-1.5 rounded-xl border border-[#D9E3CC] hover:bg-[#F5F8F2] cursor-pointer"
                      >
                        Ganti File
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setSelectedFile(null);
                          setFileName('');
                          setFileSize('');
                          setFileBase64(undefined);
                        }}
                        className="p-1.5 text-rose-500 hover:bg-rose-50 rounded-lg cursor-pointer"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                ) : (
                  <div
                    onDragOver={handleDragOver}
                    onDragLeave={handleDragLeave}
                    onDrop={handleDrop}
                    onClick={() => fileInputRef.current?.click()}
                    className={`border-2 border-dashed rounded-2xl p-6 text-center cursor-pointer transition-all ${
                      isDragging
                        ? 'border-[#4A6741] bg-[#F0F4ED]'
                        : 'border-[#D9E3CC] hover:border-[#4A6741] bg-[#F9FBF7] hover:bg-[#F0F4ED]/50'
                    }`}
                  >
                    <div className="w-12 h-12 rounded-2xl bg-[#ECF1E9] text-[#4A6741] flex items-center justify-center mx-auto mb-2">
                      <UploadCloud className="w-6 h-6" />
                    </div>
                    <p className="text-xs font-bold text-[#2D3529]">
                      Klik untuk memilih berkas atau seret file ke sini
                    </p>
                    <p className="text-[11px] text-[#8A9682] mt-1">
                      Mendukung PDF, Word (DOCX), Excel (XLSX), Gambar (JPG/PNG), SPJ, SK, atau Foto Kegiatan
                    </p>
                  </div>
                )}
              </div>
            )}

            {/* TAB B: Drive Link */}
            {uploadTab === 'link' && (
              <div className="space-y-2">
                <div className="relative flex items-center">
                  <input
                    type="url"
                    placeholder="https://drive.google.com/drive/folders/... atau tautan cloud dokumen"
                    value={linkDrive}
                    onChange={(e) => setLinkDrive(e.target.value)}
                    className="w-full pl-3.5 pr-10 py-2.5 text-xs sm:text-sm bg-[#F9FBF7] border border-[#E0E7D8] rounded-xl focus:ring-2 focus:ring-[#4A6741] focus:bg-white focus:outline-hidden text-[#2D3529]"
                  />
                  <div className="absolute right-2 top-1/2 -translate-y-1/2">
                    <VoiceInputButton
                      currentValue={linkDrive}
                      onTranscript={(t) => setLinkDrive(t)}
                      mode="replace"
                      size="xs"
                      title="Sebutkan atau dikte tautan Google Drive"
                    />
                  </div>
                </div>
                <p className="text-[11px] text-[#8A9682]">
                  Pastikan izin akses tautan Google Drive disetel ke &quot;Siapa saja yang memiliki link dapat melihat&quot;
                </p>
              </div>
            )}
          </div>

          {/* Catatan / Keterangan PJ */}
          <div className="space-y-1.5 pt-1">
            <div className="flex items-center justify-between">
              <label className="text-xs font-bold text-[#2D3529] block">
                Catatan / Deskripsi Bukti Dukung (Opsional)
              </label>
              <VoiceInputButton
                currentValue={catatan}
                onTranscript={(t) => setCatatan(t)}
                mode="append"
                size="xs"
                title="Dikte Catatan Bukti Dukung"
              />
            </div>
            <textarea
              rows={2}
              placeholder="Contoh: Laporan pelaksanaan kegiatan posyandu dan rekapitulasi data 450 KK binaan."
              value={catatan}
              onChange={(e) => setCatatan(e.target.value)}
              className="w-full px-3.5 py-2 text-xs bg-[#F9FBF7] border border-[#E0E7D8] rounded-xl focus:ring-2 focus:ring-[#4A6741] focus:bg-white focus:outline-hidden text-[#2D3529]"
            />
          </div>

          {/* Analisis Hambatan & RTL (Standard e-SAKIP KemenPAN-RB) */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
            <div className="space-y-1">
              <div className="flex items-center justify-between">
                <label className="text-xs font-bold text-[#5D6D56] block">
                  Analisis Hambatan / Kendala
                </label>
                <VoiceInputButton
                  currentValue={analisisHambatan}
                  onTranscript={(t) => setAnalisisHambatan(t)}
                  mode="append"
                  size="xs"
                  title="Dikte Analisis Hambatan"
                />
              </div>
              <textarea
                rows={2}
                placeholder="Faktor penghambat bila target belum optimal..."
                value={analisisHambatan}
                onChange={(e) => setAnalisisHambatan(e.target.value)}
                className="w-full px-3.5 py-2 text-xs bg-[#F9FBF7] border border-[#E0E7D8] rounded-xl focus:ring-2 focus:ring-[#4A6741] focus:bg-white focus:outline-hidden text-[#3D4439]"
              />
            </div>

            <div className="space-y-1">
              <div className="flex items-center justify-between">
                <label className="text-xs font-bold text-[#5D6D56] block">
                  Rencana Tindak Lanjut (RTL)
                </label>
                <VoiceInputButton
                  currentValue={rencanaTindakLanjut}
                  onTranscript={(t) => setRencanaTindakLanjut(t)}
                  mode="append"
                  size="xs"
                  title="Dikte Rencana Tindak Lanjut"
                />
              </div>
              <textarea
                rows={2}
                placeholder="Langkah perbaikan / inovasi ke depan..."
                value={rencanaTindakLanjut}
                onChange={(e) => setRencanaTindakLanjut(e.target.value)}
                className="w-full px-3.5 py-2 text-xs bg-[#F9FBF7] border border-[#E0E7D8] rounded-xl focus:ring-2 focus:ring-[#4A6741] focus:bg-white focus:outline-hidden text-[#3D4439]"
              />
            </div>
          </div>

          {/* Action Buttons */}
          <div className="pt-4 border-t border-[#E0E7D8] flex items-center justify-between gap-3">
            <div className="flex items-center gap-1.5 text-xs text-[#4A6741]">
              <Sparkles className="w-4 h-4 text-[#4A6741]" />
              <span className="font-bold">Status otomatis berubah jadi Sudah Upload</span>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={onClose}
                className="px-4 py-2 text-xs font-bold text-[#5D6D56] hover:text-[#2D3529] hover:bg-[#F0F4ED] rounded-xl cursor-pointer transition-colors"
              >
                Batal
              </button>

              <button
                type="submit"
                className="px-5 py-2.5 text-xs font-bold text-white bg-[#4A6741] hover:bg-[#3D5535] rounded-xl shadow-md shadow-[#4A674133] transition-all cursor-pointer inline-flex items-center gap-2"
              >
                <CheckCircle2 className="w-4 h-4" />
                <span>Simpan & Konfirmasi Upload</span>
              </button>
            </div>
          </div>
        </form>

      </div>
    </div>
  );
};
