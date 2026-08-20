import React, { useState } from 'react';
import { X, UserPlus, UserCheck, Shield, CheckCircle2 } from 'lucide-react';
import { PenanggungJawab, KategoriProgram } from '../types';
import { VoiceInputButton } from './VoiceInputButton';

interface PjEditModalProps {
  isOpen: boolean;
  onClose: () => void;
  initialPj?: PenanggungJawab | null;
  onSave: (pjData: Partial<PenanggungJawab>) => void;
}

const KATEGORI_OPTIONS: KategoriProgram[] = [
  'UKM Esensial',
  'UKM Pengembangan',
  'UKP & Farmasi',
  'Tata Usaha & Manajemen',
  'Mutu & Keselamatan',
  'Program Prioritas Nasional'
];

const COLOR_OPTIONS = [
  '#4A6741', // Natural sage
  '#2E7D32', // Green
  '#1565C0', // Blue
  '#6A1B9A', // Purple
  '#C2185B', // Pink
  '#D84315', // Deep Orange
  '#00838F', // Cyan
  '#4E342E', // Brown
  '#37474F'  // Blue Grey
];

export const PjEditModal: React.FC<PjEditModalProps> = ({
  isOpen,
  onClose,
  initialPj,
  onSave,
}) => {
  if (!isOpen) return null;

  const isEdit = !!initialPj;

  const [nama, setNama] = useState(initialPj?.nama || '');
  const [nip, setNip] = useState(initialPj?.nip || '');
  const [jabatan, setJabatan] = useState(initialPj?.jabatan || '');
  const [unitKerja, setUnitKerja] = useState(initialPj?.unitKerja || '');
  const [kategori, setKategori] = useState<KategoriProgram>(initialPj?.kategori || 'UKM Esensial');
  const [kontak, setKontak] = useState(initialPj?.kontak || '');
  const [avatarColor, setAvatarColor] = useState(initialPj?.avatarColor || '#4A6741');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    if (!nama.trim()) {
      alert('Nama Penanggung Jawab wajib diisi.');
      return;
    }

    if (!jabatan.trim()) {
      alert('Jabatan / Program kerja wajib diisi.');
      return;
    }

    onSave({
      ...(initialPj ? { id: initialPj.id } : {}),
      nama: nama.trim(),
      nip: nip.trim() || undefined,
      jabatan: jabatan.trim(),
      unitKerja: unitKerja.trim() || jabatan.trim(),
      kategori,
      kontak: kontak.trim() || undefined,
      avatarColor,
      urutan: initialPj?.urutan ?? 999,
    });

    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/40 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto">
      <div className="bg-white rounded-3xl max-w-lg w-full p-6 sm:p-7 shadow-2xl space-y-4 my-8 border border-[#E0E7D8]">
        
        {/* Header */}
        <div className="flex items-center justify-between border-b border-[#E0E7D8] pb-3.5">
          <div className="flex items-center gap-2.5">
            <div className="w-10 h-10 rounded-2xl bg-[#ECF1E9] text-[#4A6741] flex items-center justify-center">
              {isEdit ? <UserCheck className="w-5 h-5" /> : <UserPlus className="w-5 h-5" />}
            </div>
            <div>
              <h3 className="font-bold text-[#2D3529] text-base sm:text-lg">
                {isEdit ? 'Edit Penanggung Jawab (PJ)' : 'Tambah Penanggung Jawab Baru'}
              </h3>
              <p className="text-xs text-[#8A9682]">
                {isEdit ? 'Perbarui data identitas & program PJ' : 'Daftarkan penanggung jawab program baru'}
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

        <form onSubmit={handleSubmit} className="space-y-3.5 text-xs">
          
          {/* Nama PJ */}
          <div className="space-y-1.5">
            <div className="flex items-center justify-between">
              <label className="font-bold text-[#2D3529] block">
                Nama Lengkap & Gelar PJ <span className="text-rose-500">*</span>
              </label>
              <VoiceInputButton
                currentValue={nama}
                onTranscript={(t) => setNama(t)}
                mode="replace"
                size="xs"
                title="Dikte Nama Lengkap PJ"
              />
            </div>
            <input
              type="text"
              value={nama}
              onChange={(e) => setNama(e.target.value)}
              className="w-full px-3.5 py-2.5 bg-[#F9FBF7] border border-[#E0E7D8] rounded-xl text-[#2D3529] font-bold focus:ring-2 focus:ring-[#4A6741] focus:bg-white focus:outline-hidden"
              placeholder="Contoh: drg. Amanda Putri, M.Kes"
              required
            />
          </div>

          {/* NIP & Kontak */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <div className="flex items-center justify-between">
                <label className="font-bold text-[#2D3529] block">NIP (Opsional)</label>
                <VoiceInputButton
                  currentValue={nip}
                  onTranscript={(t) => setNip(t.replace(/\s+/g, ' '))}
                  mode="replace"
                  size="xs"
                  title="Dikte NIP"
                />
              </div>
              <input
                type="text"
                value={nip}
                onChange={(e) => setNip(e.target.value)}
                className="w-full px-3.5 py-2.5 bg-[#F9FBF7] border border-[#E0E7D8] rounded-xl text-[#2D3529] font-mono focus:ring-2 focus:ring-[#4A6741] focus:bg-white focus:outline-hidden"
                placeholder="19850101 201001 2 001"
              />
            </div>

            <div className="space-y-1.5">
              <div className="flex items-center justify-between">
                <label className="font-bold text-[#2D3529] block">No. WhatsApp / Kontak</label>
                <VoiceInputButton
                  currentValue={kontak}
                  onTranscript={(t) => setKontak(t.replace(/[^0-9+]/g, ''))}
                  mode="replace"
                  size="xs"
                  title="Dikte Nomor Telepon / WA"
                />
              </div>
              <input
                type="text"
                value={kontak}
                onChange={(e) => setKontak(e.target.value)}
                className="w-full px-3.5 py-2.5 bg-[#F9FBF7] border border-[#E0E7D8] rounded-xl text-[#2D3529] focus:ring-2 focus:ring-[#4A6741] focus:bg-white focus:outline-hidden"
                placeholder="08123456789"
              />
            </div>
          </div>

          {/* Jabatan & Unit Kerja */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <div className="flex items-center justify-between">
                <label className="font-bold text-[#2D3529] block">
                  Jabatan / Program <span className="text-rose-500">*</span>
                </label>
                <VoiceInputButton
                  currentValue={jabatan}
                  onTranscript={(t) => setJabatan(t)}
                  mode="replace"
                  size="xs"
                  title="Dikte Jabatan / Program"
                />
              </div>
              <input
                type="text"
                value={jabatan}
                onChange={(e) => setJabatan(e.target.value)}
                className="w-full px-3.5 py-2.5 bg-[#F9FBF7] border border-[#E0E7D8] rounded-xl text-[#2D3529] font-medium focus:ring-2 focus:ring-[#4A6741] focus:bg-white focus:outline-hidden"
                placeholder="Contoh: PJ Program Promkes"
                required
              />
            </div>

            <div className="space-y-1.5">
              <div className="flex items-center justify-between">
                <label className="font-bold text-[#2D3529] block">Unit Kerja</label>
                <VoiceInputButton
                  currentValue={unitKerja}
                  onTranscript={(t) => setUnitKerja(t)}
                  mode="replace"
                  size="xs"
                  title="Dikte Unit Kerja"
                />
              </div>
              <input
                type="text"
                value={unitKerja}
                onChange={(e) => setUnitKerja(e.target.value)}
                className="w-full px-3.5 py-2.5 bg-[#F9FBF7] border border-[#E0E7D8] rounded-xl text-[#2D3529] focus:ring-2 focus:ring-[#4A6741] focus:bg-white focus:outline-hidden"
                placeholder="Contoh: Unit Promkes & Pemberdayaan"
              />
            </div>
          </div>

          {/* Kategori Program */}
          <div className="space-y-1.5">
            <label className="font-bold text-[#2D3529] block">Kategori Klaster Program</label>
            <select
              value={kategori}
              onChange={(e) => setKategori(e.target.value as KategoriProgram)}
              className="w-full px-3.5 py-2.5 bg-[#F9FBF7] border border-[#E0E7D8] rounded-xl font-bold text-[#2D3529] focus:ring-2 focus:ring-[#4A6741] focus:bg-white focus:outline-hidden"
            >
              {KATEGORI_OPTIONS.map((opt) => (
                <option key={opt} value={opt}>
                  {opt}
                </option>
              ))}
            </select>
          </div>

          {/* Warna Profil Avatar */}
          <div className="space-y-1.5">
            <label className="font-bold text-[#2D3529] block">Warna Label Profil</label>
            <div className="flex items-center gap-2 pt-1">
              {COLOR_OPTIONS.map((color) => (
                <button
                  key={color}
                  type="button"
                  onClick={() => setAvatarColor(color)}
                  style={{ backgroundColor: color }}
                  className={`w-7 h-7 rounded-full transition-transform cursor-pointer flex items-center justify-center ${
                    avatarColor === color ? 'ring-2 ring-offset-2 ring-[#4A6741] scale-110' : 'hover:scale-105 opacity-80'
                  }`}
                >
                  {avatarColor === color && <div className="w-2 h-2 rounded-full bg-white" />}
                </button>
              ))}
            </div>
          </div>

          {/* Action Buttons */}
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
              <span>Simpan Data PJ</span>
            </button>
          </div>
        </form>

      </div>
    </div>
  );
};
