import React, { useState } from 'react';
import { X, Plus, Edit3, CheckCircle2, Building2 } from 'lucide-react';
import { Indikator, PenanggungJawab, KategoriProgram, PeriodeType } from '../types';
import { VoiceInputButton } from './VoiceInputButton';

interface IndicatorEditModalProps {
  isOpen: boolean;
  onClose: () => void;
  targetPjId?: string;
  initialIndikator?: Indikator | null;
  pjList: PenanggungJawab[];
  onSave: (indikatorData: Partial<Indikator>) => void;
}

export const IndicatorEditModal: React.FC<IndicatorEditModalProps> = ({
  isOpen,
  onClose,
  targetPjId,
  initialIndikator,
  pjList,
  onSave,
}) => {
  if (!isOpen) return null;

  const isEdit = !!initialIndikator;

  const [selectedPjId, setSelectedPjId] = useState<string>(
    initialIndikator?.pjId || targetPjId || (pjList[0]?.id || '')
  );
  const [kodeIndikator, setKodeIndikator] = useState(
    initialIndikator?.kodeIndikator || `IND-${Math.floor(100 + Math.random() * 900)}`
  );
  const [sasaranStrategis, setSasaranStrategis] = useState(
    initialIndikator?.sasaranStrategis || 'Peningkatan Kualitas dan Ketercapaian Pelayanan Kesehatan Masyarakat'
  );
  const [namaIndikator, setNamaIndikator] = useState(
    initialIndikator?.namaIndikator || ''
  );
  const [target, setTarget] = useState<string>(
    initialIndikator ? String(initialIndikator.target) : '100'
  );
  const [satuan, setSatuan] = useState(initialIndikator?.satuan || '%');
  const [periode, setPeriode] = useState<PeriodeType>(
    initialIndikator?.periode || 'TW2'
  );
  const [kategori, setKategori] = useState<KategoriProgram>(
    initialIndikator?.kategori || 'UKM Esensial'
  );

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    if (!namaIndikator.trim()) {
      alert('Mohon masukkan nama indikator kinerja.');
      return;
    }

    const parsedTarget = parseFloat(target);
    if (isNaN(parsedTarget) || parsedTarget < 0) {
      alert('Mohon masukkan angka target yang valid.');
      return;
    }

    onSave({
      ...(initialIndikator ? { id: initialIndikator.id } : {}),
      pjId: selectedPjId,
      kodeIndikator: kodeIndikator.trim(),
      sasaranStrategis: sasaranStrategis.trim(),
      namaIndikator: namaIndikator.trim(),
      target: parsedTarget,
      satuan: satuan.trim() || '%',
      periode,
      kategori,
      statusUpload: initialIndikator?.statusUpload || 'belum_upload',
    });

    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/40 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto">
      <div className="bg-white rounded-3xl max-w-lg w-full p-6 sm:p-7 shadow-2xl space-y-4 my-8 border border-[#E0E7D8]">
        
        {/* Header */}
        <div className="flex items-center justify-between border-b border-[#E0E7D8] pb-3.5">
          <h3 className="font-bold text-[#2D3529] text-base sm:text-lg flex items-center gap-2">
            {isEdit ? <Edit3 className="w-4 h-4 text-[#4A6741]" /> : <Plus className="w-4 h-4 text-[#4A6741]" />}
            <span>{isEdit ? 'Edit Indikator Target' : 'Tambah Indikator Baru'}</span>
          </h3>
          <button
            onClick={onClose}
            className="p-1.5 text-[#8A9682] hover:text-[#2D3529] hover:bg-[#F0F4ED] rounded-xl transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-3.5 text-xs">
          
          {/* PJ Select */}
          <div className="space-y-1.5">
            <label className="font-bold text-[#2D3529] block">
              Penanggung Jawab (PJ)
            </label>
            <select
              value={selectedPjId}
              onChange={(e) => {
                setSelectedPjId(e.target.value);
                const pj = pjList.find(p => p.id === e.target.value);
                if (pj) setKategori(pj.kategori);
              }}
              className="w-full px-3.5 py-2.5 bg-[#F9FBF7] border border-[#E0E7D8] rounded-xl font-bold text-[#2D3529] focus:ring-2 focus:ring-[#4A6741] focus:bg-white focus:outline-hidden"
            >
              {pjList.map((pj) => (
                <option key={pj.id} value={pj.id}>
                  {pj.nama} ({pj.jabatan})
                </option>
              ))}
            </select>
          </div>

          {/* Kode & Periode */}
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <div className="flex items-center justify-between">
                <label className="font-bold text-[#2D3529] block">Kode Indikator</label>
                <VoiceInputButton
                  currentValue={kodeIndikator}
                  onTranscript={(t) => setKodeIndikator(t)}
                  mode="replace"
                  size="xs"
                  title="Dikte Kode Indikator"
                />
              </div>
              <input
                type="text"
                value={kodeIndikator}
                onChange={(e) => setKodeIndikator(e.target.value)}
                className="w-full px-3.5 py-2.5 bg-[#F9FBF7] border border-[#E0E7D8] rounded-xl text-[#2D3529] font-mono font-bold focus:ring-2 focus:ring-[#4A6741] focus:bg-white focus:outline-hidden"
                placeholder="IND-001"
              />
            </div>

            <div className="space-y-1.5">
              <label className="font-bold text-[#2D3529] block">Periode</label>
              <select
                value={periode}
                onChange={(e) => setPeriode(e.target.value as PeriodeType)}
                className="w-full px-3.5 py-2.5 bg-[#F9FBF7] border border-[#E0E7D8] rounded-xl text-[#2D3529] font-bold focus:ring-2 focus:ring-[#4A6741] focus:bg-white focus:outline-hidden"
              >
                <option value="TW1">Triwulan I (TW1)</option>
                <option value="TW2">Triwulan II (TW2)</option>
                <option value="TW3">Triwulan III (TW3)</option>
                <option value="TW4">Triwulan IV (TW4)</option>
                <option value="Tahunan">Tahunan</option>
              </select>
            </div>
          </div>

          {/* Sasaran Strategis */}
          <div className="space-y-1.5">
            <div className="flex items-center justify-between">
              <label className="font-bold text-[#2D3529] block">Sasaran Strategis</label>
              <VoiceInputButton
                currentValue={sasaranStrategis}
                onTranscript={(t) => setSasaranStrategis(t)}
                mode="replace"
                size="xs"
                title="Dikte Sasaran Strategis"
              />
            </div>
            <input
              type="text"
              value={sasaranStrategis}
              onChange={(e) => setSasaranStrategis(e.target.value)}
              className="w-full px-3.5 py-2.5 bg-[#F9FBF7] border border-[#E0E7D8] rounded-xl text-[#2D3529] focus:ring-2 focus:ring-[#4A6741] focus:bg-white focus:outline-hidden"
              placeholder="Contoh: Meningkatnya Kualitas Kesehatan Masyarakat"
            />
          </div>

          {/* Nama Indikator */}
          <div className="space-y-1.5">
            <div className="flex items-center justify-between">
              <label className="font-bold text-[#2D3529] block">Nama Indikator Kinerja</label>
              <VoiceInputButton
                currentValue={namaIndikator}
                onTranscript={(t) => setNamaIndikator(t)}
                mode="append"
                size="xs"
                title="Dikte Nama Indikator Kinerja"
              />
            </div>
            <textarea
              rows={2}
              value={namaIndikator}
              onChange={(e) => setNamaIndikator(e.target.value)}
              className="w-full px-3.5 py-2.5 bg-[#F9FBF7] border border-[#E0E7D8] rounded-xl text-[#2D3529] font-medium focus:ring-2 focus:ring-[#4A6741] focus:bg-white focus:outline-hidden"
              placeholder="Contoh: Persentase Balita Mendapatkan Imunisasi Dasar Lengkap"
              required
            />
          </div>

          {/* Target & Satuan */}
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <div className="flex items-center justify-between">
                <label className="font-bold text-[#2D3529] block">Target Sasaran</label>
                <VoiceInputButton
                  currentValue={target}
                  onTranscript={(text) => {
                    const numMatch = text.replace(/,/g, '.').match(/[-+]?[0-9]*\.?[0-9]+/);
                    if (numMatch) {
                      setTarget(numMatch[0]);
                    } else {
                      setTarget(text);
                    }
                  }}
                  mode="replace"
                  size="xs"
                  title="Sebutkan angka target"
                />
              </div>
              <input
                type="number"
                step="any"
                value={target}
                onChange={(e) => setTarget(e.target.value)}
                className="w-full px-3.5 py-2.5 bg-[#F9FBF7] border border-[#E0E7D8] rounded-xl text-[#2D3529] font-bold focus:ring-2 focus:ring-[#4A6741] focus:bg-white focus:outline-hidden"
                placeholder="100"
                required
              />
            </div>

            <div className="space-y-1.5">
              <div className="flex items-center justify-between">
                <label className="font-bold text-[#2D3529] block">Satuan</label>
                <VoiceInputButton
                  currentValue={satuan}
                  onTranscript={(t) => setSatuan(t)}
                  mode="replace"
                  size="xs"
                  title="Sebutkan satuan indikator (%, Kasus, dll)"
                />
              </div>
              <input
                type="text"
                value={satuan}
                onChange={(e) => setSatuan(e.target.value)}
                className="w-full px-3.5 py-2.5 bg-[#F9FBF7] border border-[#E0E7D8] rounded-xl text-[#2D3529] font-bold focus:ring-2 focus:ring-[#4A6741] focus:bg-white focus:outline-hidden"
                placeholder="%, Kasus, Dokumen, Orang"
                required
              />
            </div>
          </div>

          {/* Buttons */}
          <div className="pt-4 border-t border-[#E0E7D8] flex items-center justify-end gap-2.5">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 text-[#5D6D56] hover:text-[#2D3529] hover:bg-[#F0F4ED] rounded-xl font-bold cursor-pointer transition-colors"
            >
              Batal
            </button>
            <button
              type="submit"
              className="px-5 py-2.5 bg-[#4A6741] hover:bg-[#3D5535] text-white font-bold rounded-xl shadow-md shadow-[#4A674133] cursor-pointer inline-flex items-center gap-1.5 transition-all"
            >
              <CheckCircle2 className="w-4 h-4" />
              <span>Simpan Indikator</span>
            </button>
          </div>
        </form>

      </div>
    </div>
  );
};
