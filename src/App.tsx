import React, { useState, useEffect } from 'react';
import { Header } from './components/Header';
import { PjListView } from './components/PjListView';
import { PjDetailView } from './components/PjDetailView';
import { KapusDashboard } from './components/KapusDashboard';
import { SuperadminView } from './components/SuperadminView';
import { UploadModal } from './components/UploadModal';
import { ExcelManagerModal } from './components/ExcelManagerModal';
import { IndicatorEditModal } from './components/IndicatorEditModal';
import { PjEditModal } from './components/PjEditModal';
import { SuperadminLoginModal } from './components/SuperadminLoginModal';
import { 
  PenanggungJawab, 
  Indikator, 
  PuskesmasInfo, 
  BuktiDukung, 
  PeriodeType 
} from './types';
import { 
  loadPuskesmasInfo, 
  savePuskesmasInfo, 
  loadPenanggungJawabList, 
  savePenanggungJawabList, 
  loadIndikatorList, 
  saveIndikatorList,
  resetToDefaultData 
} from './utils/storage';
import { CheckCircle2, AlertCircle } from 'lucide-react';

export default function App() {
  const [puskesmasInfo, setPuskesmasInfo] = useState<PuskesmasInfo>(loadPuskesmasInfo);
  const [pjList, setPjList] = useState<PenanggungJawab[]>(loadPenanggungJawabList);
  const [indikatorList, setIndikatorList] = useState<Indikator[]>(loadIndikatorList);

  const [activeView, setActiveView] = useState<'pj_list' | 'kapus_dashboard' | 'superadmin'>('pj_list');
  const [selectedPj, setSelectedPj] = useState<PenanggungJawab | null>(null);

  // Superadmin Access State
  const [isSuperadminUnlocked, setIsSuperadminUnlocked] = useState<boolean>(false);
  const [isSuperadminLoginOpen, setIsSuperadminLoginOpen] = useState<boolean>(false);

  // Modals state
  const [uploadIndikator, setUploadIndikator] = useState<Indikator | null>(null);
  const [isExcelModalOpen, setIsExcelModalOpen] = useState(false);
  
  // Indicator Modal
  const [indicatorEditState, setIndicatorEditState] = useState<{
    isOpen: boolean;
    initialIndikator?: Indikator | null;
    targetPjId?: string;
  }>({
    isOpen: false,
    initialIndikator: null,
    targetPjId: undefined
  });

  // PJ Modal
  const [pjEditState, setPjEditState] = useState<{
    isOpen: boolean;
    initialPj?: PenanggungJawab | null;
  }>({
    isOpen: false,
    initialPj: null
  });

  // Toast Notification
  const [toastMessage, setToastMessage] = useState<{ text: string; type: 'success' | 'info' } | null>(null);

  const showToast = (text: string, type: 'success' | 'info' = 'success') => {
    setToastMessage({ text, type });
    setTimeout(() => {
      setToastMessage(null);
    }, 4000);
  };

  // Sync to localStorage
  useEffect(() => {
    savePuskesmasInfo(puskesmasInfo);
  }, [puskesmasInfo]);

  useEffect(() => {
    savePenanggungJawabList(pjList);
  }, [pjList]);

  useEffect(() => {
    saveIndikatorList(indikatorList);
  }, [indikatorList]);

  // Handle Switching View (with Superadmin Gate)
  const handleViewChange = (view: 'pj_list' | 'kapus_dashboard' | 'superadmin') => {
    if (view === 'superadmin' && !isSuperadminUnlocked) {
      setIsSuperadminLoginOpen(true);
      return;
    }
    setActiveView(view);
    setSelectedPj(null);
  };

  // Handler for uploading evidence
  const handleSaveUpload = (indikatorId: string, bukti: BuktiDukung, realisasi?: number) => {
    setIndikatorList((prev) =>
      prev.map((ind) => {
        if (ind.id === indikatorId) {
          return {
            ...ind,
            statusUpload: 'sudah_upload',
            buktiDukung: bukti,
            realisasi: realisasi !== undefined ? realisasi : ind.realisasi
          };
        }
        return ind;
      })
    );

    const indObj = indikatorList.find(i => i.id === indikatorId);
    showToast(`Bukti dukung untuk ${indObj?.kodeIndikator || 'indikator'} berhasil diunggah! Status otomatis: Sudah Upload.`);
  };

  // Handler for deleting evidence
  const handleDeleteBukti = (indikatorId: string) => {
    if (confirm('Apakah Anda yakin ingin menghapus berkas bukti dukung untuk indikator ini?')) {
      setIndikatorList((prev) =>
        prev.map((ind) => {
          if (ind.id === indikatorId) {
            return {
              ...ind,
              statusUpload: 'belum_upload',
              buktiDukung: undefined
            };
          }
          return ind;
        })
      );
      showToast('Bukti dukung telah dihapus. Status kembali menjadi Belum Upload.', 'info');
    }
  };

  // Superadmin: Update Puskesmas Info
  const handleUpdatePuskesmasInfo = (newInfo: PuskesmasInfo) => {
    setPuskesmasInfo(newInfo);
    showToast('Profil dan identitas Puskesmas berhasil diperbarui.');
  };

  // Superadmin: Add or Edit PJ
  const handleSavePj = (pjData: Partial<PenanggungJawab>) => {
    if (pjData.id) {
      // Edit existing
      setPjList(prev => prev.map(p => p.id === pjData.id ? { ...p, ...pjData } as PenanggungJawab : p));
      showToast(`Data Penanggung Jawab "${pjData.nama}" berhasil diperbarui.`);
    } else {
      // Add new
      const newPj: PenanggungJawab = {
        id: `pj-${Date.now()}`,
        nama: pjData.nama || 'PJ Baru',
        nip: pjData.nip,
        jabatan: pjData.jabatan || 'PJ Program',
        unitKerja: pjData.unitKerja || 'Unit Kerja',
        kategori: pjData.kategori || 'UKM Esensial',
        kontak: pjData.kontak,
        avatarColor: pjData.avatarColor || '#4A6741',
        urutan: pjList.length + 1
      };
      setPjList(prev => [...prev, newPj]);
      showToast(`Penanggung Jawab baru "${newPj.nama}" berhasil ditambahkan.`);
    }
  };

  // Superadmin: Delete PJ
  const handleDeletePj = (pjId: string) => {
    const pjObj = pjList.find(p => p.id === pjId);
    setPjList(prev => prev.filter(p => p.id !== pjId));
    if (selectedPj?.id === pjId) {
      setSelectedPj(null);
    }
    showToast(`PJ "${pjObj?.nama || 'Program'}" telah dihapus dari daftar.`);
  };

  // Superadmin: Delete Indicator
  const handleDeleteIndikator = (indId: string) => {
    const indObj = indikatorList.find(i => i.id === indId);
    setIndikatorList(prev => prev.filter(i => i.id !== indId));
    showToast(`Indikator "${indObj?.kodeIndikator || 'Kinerja'}" berhasil dihapus.`);
  };

  // Superadmin: Reset Single Indicator Upload
  const handleResetIndikatorUpload = (indId: string) => {
    setIndikatorList(prev =>
      prev.map(ind => ind.id === indId ? {
        ...ind,
        statusUpload: 'belum_upload',
        buktiDukung: undefined,
        diverifikasiKapus: false
      } : ind)
    );
    showToast('Status upload indikator berhasil direset.');
  };

  // Superadmin: Verify Indicator
  const handleVerifyIndikator = (indikatorId: string) => {
    setIndikatorList((prev) =>
      prev.map((ind) =>
        ind.id === indikatorId
          ? { ...ind, diverifikasiKapus: true, tanggalVerifikasi: new Date().toISOString() }
          : ind
      )
    );
    showToast('Indikator telah diverifikasi.');
  };

  // Superadmin: Restore Full Database
  const handleRestoreDatabase = (data: { pjList: PenanggungJawab[]; indikatorList: Indikator[]; info: PuskesmasInfo }) => {
    setPjList(data.pjList);
    setIndikatorList(data.indikatorList);
    setPuskesmasInfo(data.info);
    setSelectedPj(null);
    showToast('Database e-SAKIP berhasil dipulihkan secara menyeluruh.');
  };

  // Handler for Excel import (Full Indikator & PJ)
  const handleImportExcelSuccess = (newPjList: PenanggungJawab[], newIndikatorList: Indikator[]) => {
    setPjList(newPjList);
    setIndikatorList(newIndikatorList);
    setSelectedPj(null);
    showToast(`Berhasil menyinkronkan data Excel (${newIndikatorList.length} Indikator).`);
  };

  // Handler for Batch PJ Import (Merge or Replace)
  const handleBatchImportPj = (importedPjList: Partial<PenanggungJawab>[], mode: 'merge' | 'replace') => {
    if (mode === 'replace') {
      const formattedPjs: PenanggungJawab[] = importedPjList.map((p, idx) => ({
        id: p.id || `pj-${Date.now()}-${idx}`,
        nama: p.nama || 'PJ Program',
        nip: p.nip,
        jabatan: p.jabatan || 'PJ Program',
        unitKerja: p.unitKerja || 'Unit Kerja',
        kategori: p.kategori || 'UKM Esensial',
        kontak: p.kontak,
        avatarColor: p.avatarColor || '#4A6741',
        urutan: idx + 1
      }));
      setPjList(formattedPjs);
      setSelectedPj(null);
      showToast(`Berhasil mengganti data dengan ${formattedPjs.length} Penanggung Jawab dari Excel.`);
    } else {
      // Merge mode
      setPjList((prev) => {
        const updated = [...prev];
        importedPjList.forEach((newPj, idx) => {
          const existingIndex = updated.findIndex(
            (p) =>
              (newPj.id && p.id === newPj.id) ||
              (newPj.nama && p.nama.toLowerCase().trim() === newPj.nama.toLowerCase().trim())
          );
          if (existingIndex >= 0) {
            updated[existingIndex] = {
              ...updated[existingIndex],
              ...newPj
            } as PenanggungJawab;
          } else {
            updated.push({
              id: newPj.id || `pj-${Date.now()}-${idx}`,
              nama: newPj.nama || 'PJ Program',
              nip: newPj.nip,
              jabatan: newPj.jabatan || 'PJ Program',
              unitKerja: newPj.unitKerja || 'Unit Kerja',
              kategori: newPj.kategori || 'UKM Esensial',
              kontak: newPj.kontak,
              avatarColor: newPj.avatarColor || '#4A6741',
              urutan: updated.length + 1
            });
          }
        });
        return updated;
      });
      showToast(`Berhasil mengimpor & memperbarui ${importedPjList.length} data Penanggung Jawab.`);
    }
  };

  // Handler for Batch Master Indikator Import (Merge or Replace)
  const handleBatchImportIndikator = (
    importedIndikators: Indikator[],
    newPjs: Partial<PenanggungJawab>[],
    mode: 'merge' | 'replace'
  ) => {
    // 1. Add any newly detected PJs first
    if (newPjs.length > 0) {
      setPjList((prevPjs) => {
        const updatedPjs = [...prevPjs];
        newPjs.forEach((np, idx) => {
          const exists = updatedPjs.some(
            p => (np.id && p.id === np.id) || (np.nama && p.nama.toLowerCase().trim() === np.nama.toLowerCase().trim())
          );
          if (!exists) {
            updatedPjs.push({
              id: np.id || `pj-auto-${Date.now()}-${idx}`,
              nama: np.nama || 'PJ Program Baru',
              nip: np.nip,
              jabatan: np.jabatan || 'PJ Program',
              unitKerja: np.unitKerja || 'Unit Kerja',
              kategori: np.kategori || 'UKM Esensial',
              kontak: np.kontak,
              avatarColor: np.avatarColor || '#4A6741',
              urutan: updatedPjs.length + 1
            });
          }
        });
        return updatedPjs;
      });
    }

    // 2. Process Indikators
    if (mode === 'replace') {
      setIndikatorList(importedIndikators);
      showToast(`Berhasil mengganti data dengan ${importedIndikators.length} Master Indikator dari Excel.`);
    } else {
      // Merge mode
      setIndikatorList((prevInds) => {
        const updated = [...prevInds];
        importedIndikators.forEach((newInd) => {
          const existingIdx = updated.findIndex(
            (i) =>
              (newInd.id && i.id === newInd.id) ||
              (newInd.kodeIndikator && i.kodeIndikator.toLowerCase().trim() === newInd.kodeIndikator.toLowerCase().trim())
          );

          if (existingIdx >= 0) {
            // Keep existing proof if imported does not have one
            const currentItem = updated[existingIdx];
            updated[existingIdx] = {
              ...currentItem,
              ...newInd,
              buktiDukung: newInd.buktiDukung || currentItem.buktiDukung,
              statusUpload: newInd.buktiDukung ? 'sudah_upload' : currentItem.statusUpload
            };
          } else {
            updated.push(newInd);
          }
        });
        return updated;
      });
      showToast(`Berhasil mengimpor & memperbarui ${importedIndikators.length} Indikator Kinerja.`);
    }
  };

  // Handler for resetting data
  const handleResetData = () => {
    const data = resetToDefaultData();
    setPjList(data.pjList);
    setIndikatorList(data.indikatorList);
    setPuskesmasInfo(data.info);
    setSelectedPj(null);
    showToast('Data dikembalikan ke pengaturan default Puskesmas.');
  };

  // Handler for saving added/edited indicator
  const handleSaveIndicatorEdit = (indikatorData: Partial<Indikator>) => {
    if (indikatorData.id) {
      // Edit existing
      setIndikatorList((prev) =>
        prev.map((ind) => (ind.id === indikatorData.id ? ({ ...ind, ...indikatorData } as Indikator) : ind))
      );
      showToast('Indikator berhasil diperbarui.');
    } else {
      // Add new
      const newInd: Indikator = {
        id: `ind-${Date.now()}`,
        pjId: indikatorData.pjId || (pjList[0]?.id || 'pj-promkes'),
        kodeIndikator: indikatorData.kodeIndikator || `IND-${Date.now().toString().slice(-3)}`,
        sasaranStrategis: indikatorData.sasaranStrategis || 'Sasaran Strategis Layanan',
        namaIndikator: indikatorData.namaIndikator || 'Nama Indikator Baru',
        target: indikatorData.target || 100,
        satuan: indikatorData.satuan || '%',
        periode: indikatorData.periode || puskesmasInfo.periodeAktif,
        kategori: indikatorData.kategori || 'UKM Esensial',
        statusUpload: 'belum_upload'
      };
      setIndikatorList((prev) => [newInd, ...prev]);
      showToast('Indikator baru berhasil ditambahkan.');
    }
  };

  // Stats
  const totalIndikator = indikatorList.length;
  const totalSudahUpload = indikatorList.filter(i => i.statusUpload === 'sudah_upload').length;

  return (
    <div className="min-h-screen bg-[#F9FBF7] text-[#2D3529] flex flex-col font-sans selection:bg-[#ECF1E9] selection:text-[#4A6741]">
      
      {/* Toast Banner */}
      {toastMessage && (
        <div className="fixed bottom-5 right-5 z-50 animate-bounce bg-[#2D3529] text-white px-4 py-3 rounded-2xl shadow-2xl flex items-center gap-3 border border-[#485642] text-xs sm:text-sm">
          {toastMessage.type === 'success' ? (
            <CheckCircle2 className="w-5 h-5 text-[#A8C7A0] shrink-0" />
          ) : (
            <AlertCircle className="w-5 h-5 text-amber-400 shrink-0" />
          )}
          <span className="font-semibold">{toastMessage.text}</span>
        </div>
      )}

      {/* Global Header */}
      <Header
        puskesmasInfo={puskesmasInfo}
        activeView={activeView}
        setActiveView={handleViewChange}
        onOpenExcelModal={() => setIsExcelModalOpen(true)}
        onPeriodeChange={(p: PeriodeType) => setPuskesmasInfo(prev => ({ ...prev, periodeAktif: p }))}
        totalIndikator={totalIndikator}
        totalSudahUpload={totalSudahUpload}
      />

      {/* Main Content Area */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 flex-1 w-full">
        {activeView === 'pj_list' && (
          selectedPj ? (
            <PjDetailView
              pj={selectedPj}
              indikatorList={indikatorList}
              onBack={() => setSelectedPj(null)}
              onOpenUploadModal={(ind) => setUploadIndikator(ind)}
              onDeleteBukti={handleDeleteBukti}
              onAddNewIndikator={(pjId) =>
                setIndicatorEditState({
                  isOpen: true,
                  targetPjId: pjId,
                  initialIndikator: null
                })
              }
              onEditIndikator={(ind) =>
                setIndicatorEditState({
                  isOpen: true,
                  initialIndikator: ind
                })
              }
            />
          ) : (
            <PjListView
              pjList={pjList}
              indikatorList={indikatorList}
              onSelectPj={(pj) => setSelectedPj(pj)}
              onOpenExcelModal={() => setIsExcelModalOpen(true)}
            />
          )
        )}

        {activeView === 'kapus_dashboard' && (
          <KapusDashboard
            pjList={pjList}
            indikatorList={indikatorList}
            puskesmasInfo={puskesmasInfo}
            onSelectPj={(pj) => {
              setActiveView('pj_list');
              setSelectedPj(pj);
            }}
            onVerifyIndikator={handleVerifyIndikator}
          />
        )}

        {activeView === 'superadmin' && (
          <SuperadminView
            puskesmasInfo={puskesmasInfo}
            onUpdatePuskesmasInfo={handleUpdatePuskesmasInfo}
            pjList={pjList}
            onAddPj={handleSavePj}
            onEditPj={handleSavePj}
            onDeletePj={handleDeletePj}
            onBatchImportPj={handleBatchImportPj}
            indikatorList={indikatorList}
            onAddIndikator={() =>
              setIndicatorEditState({
                isOpen: true,
                initialIndikator: null,
                targetPjId: pjList[0]?.id
              })
            }
            onEditIndikator={(ind) =>
              setIndicatorEditState({
                isOpen: true,
                initialIndikator: ind
              })
            }
            onDeleteIndikator={handleDeleteIndikator}
            onBatchImportIndikator={handleBatchImportIndikator}
            onResetIndikatorUpload={handleResetIndikatorUpload}
            onVerifyIndikator={handleVerifyIndikator}
            onOpenExcelModal={() => setIsExcelModalOpen(true)}
            onResetAllData={handleResetData}
            onRestoreDatabase={handleRestoreDatabase}
            onOpenPjModal={(pj) =>
              setPjEditState({
                isOpen: true,
                initialPj: pj || null
              })
            }
            onOpenIndikatorModal={(ind, pjId) =>
              setIndicatorEditState({
                isOpen: true,
                initialIndikator: ind || null,
                targetPjId: pjId || pjList[0]?.id
              })
            }
            onSwitchToPjView={(pj) => {
              setActiveView('pj_list');
              setSelectedPj(pj);
            }}
          />
        )}
      </main>

      {/* Footer */}
      <footer className="bg-white border-t border-[#E0E7D8] py-5 text-center text-xs text-[#8A9682]">
        <div className="max-w-7xl mx-auto px-4 flex flex-col sm:flex-row items-center justify-between gap-2">
          <div>
            <strong>e-SAKIP {puskesmasInfo.namaPuskesmas}</strong> &bull; Sistem Akuntabilitas Kinerja Instansi Pemerintah
          </div>
          <div className="flex items-center gap-3 text-[#8A9682]">
            <span>Akses Cepat PJ &bull; Monitoring Kapus &bull; Super Admin</span>
          </div>
        </div>
      </footer>

      {/* Upload Modal */}
      <UploadModal
        isOpen={!!uploadIndikator}
        indikator={uploadIndikator}
        onClose={() => setUploadIndikator(null)}
        onSaveUpload={handleSaveUpload}
      />

      {/* Excel Manager Modal */}
      <ExcelManagerModal
        isOpen={isExcelModalOpen}
        onClose={() => setIsExcelModalOpen(false)}
        pjList={pjList}
        indikatorList={indikatorList}
        puskesmasInfo={puskesmasInfo}
        onImportExcelSuccess={handleImportExcelSuccess}
        onResetData={handleResetData}
      />

      {/* Add / Edit Indicator Modal */}
      <IndicatorEditModal
        isOpen={indicatorEditState.isOpen}
        onClose={() =>
          setIndicatorEditState({
            isOpen: false,
            initialIndikator: null,
            targetPjId: undefined
          })
        }
        targetPjId={indicatorEditState.targetPjId}
        initialIndikator={indicatorEditState.initialIndikator}
        pjList={pjList}
        onSave={handleSaveIndicatorEdit}
      />

      {/* Add / Edit PJ Modal */}
      <PjEditModal
        isOpen={pjEditState.isOpen}
        onClose={() =>
          setPjEditState({
            isOpen: false,
            initialPj: null
          })
        }
        initialPj={pjEditState.initialPj}
        onSave={handleSavePj}
      />

      {/* Superadmin Access / Login Modal */}
      <SuperadminLoginModal
        isOpen={isSuperadminLoginOpen}
        onClose={() => setIsSuperadminLoginOpen(false)}
        onSuccess={() => {
          setIsSuperadminUnlocked(true);
          setIsSuperadminLoginOpen(false);
          setActiveView('superadmin');
          setSelectedPj(null);
          showToast('Berhasil masuk ke Pusat Kendali Super Admin.', 'success');
        }}
      />

    </div>
  );
}
