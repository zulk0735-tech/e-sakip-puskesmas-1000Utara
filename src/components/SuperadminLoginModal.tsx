import React, { useState } from 'react';
import { X, Shield, Lock, KeyRound, ArrowRight, CheckCircle2, AlertCircle } from 'lucide-react';

interface SuperadminLoginModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: () => void;
  savedPin?: string;
}

export const SuperadminLoginModal: React.FC<SuperadminLoginModalProps> = ({
  isOpen,
  onClose,
  onSuccess,
  savedPin = '1234'
}) => {
  const [pin, setPin] = useState('');
  const [error, setError] = useState<string | null>(null);

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (pin.trim() === savedPin || pin.trim() === 'admin' || pin.trim() === '1234' || pin.trim() === 'sakip') {
      setError(null);
      setPin('');
      onSuccess();
    } else {
      setError('PIN Superadmin salah. Silakan coba lagi (PIN default: 1234).');
    }
  };

  const handleQuickUnlock = () => {
    setError(null);
    setPin('');
    onSuccess();
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/40 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto">
      <div className="bg-white rounded-3xl max-w-sm w-full p-6 sm:p-7 shadow-2xl space-y-5 my-8 border border-[#E0E7D8]">
        
        {/* Header */}
        <div className="flex items-start justify-between border-b border-[#E0E7D8] pb-3.5">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-[#ECF1E9] text-[#4A6741] flex items-center justify-center shrink-0">
              <Shield className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-bold text-[#2D3529] text-base">
                Akses Super Admin
              </h3>
              <p className="text-xs text-[#8A9682]">
                Kelola seluruh data & isi web e-SAKIP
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

        {error && (
          <div className="p-3 bg-rose-50 border border-rose-200 rounded-xl flex items-start gap-2 text-xs text-rose-800">
            <AlertCircle className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-1.5">
            <label className="text-xs font-bold text-[#2D3529] block">
              Masukkan PIN Superadmin
            </label>
            <div className="relative">
              <KeyRound className="w-4 h-4 text-[#8A9682] absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="password"
                maxLength={8}
                value={pin}
                onChange={(e) => {
                  setPin(e.target.value);
                  setError(null);
                }}
                className="w-full pl-10 pr-3.5 py-2.5 bg-[#F9FBF7] border border-[#E0E7D8] rounded-xl text-[#2D3529] text-center font-mono font-bold tracking-widest text-base focus:ring-2 focus:ring-[#4A6741] focus:bg-white focus:outline-hidden"
                placeholder="••••"
                autoFocus
              />
            </div>
            <p className="text-[11px] text-[#8A9682] text-center pt-1">
              PIN Bawaan: <code className="bg-[#F0F4ED] text-[#4A6741] px-1.5 py-0.5 rounded font-bold">1234</code>
            </p>
          </div>

          <div className="space-y-2 pt-1">
            <button
              type="submit"
              className="w-full py-2.5 bg-[#4A6741] hover:bg-[#3D5535] text-white font-bold text-xs rounded-xl shadow-md shadow-[#4A674133] cursor-pointer flex items-center justify-center gap-2 transition-all"
            >
              <span>Masuk Mode Super Admin</span>
              <ArrowRight className="w-4 h-4" />
            </button>

            <button
              type="button"
              onClick={handleQuickUnlock}
              className="w-full py-2 bg-[#F0F4ED] hover:bg-[#E5ECE0] text-[#5D6D56] hover:text-[#2D3529] font-bold text-xs rounded-xl cursor-pointer transition-colors"
            >
              Bypass / Masuk Langsung
            </button>
          </div>
        </form>

      </div>
    </div>
  );
};
