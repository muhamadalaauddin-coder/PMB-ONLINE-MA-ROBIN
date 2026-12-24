/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import confetti from 'canvas-confetti';
import {
  FileText,
  Download,
  Copy,
  Check,
  AlertCircle,
  BookOpen,
  ArrowRight,
  Database,
  Code2,
  X,
  Upload,
  RefreshCw,
  Lock,
  Unlock,
  Settings,
  Edit3,
  LogOut,
  Save,
  RotateCcw,
  Image as ImageIcon,
  Search,
  FileSpreadsheet,
  ExternalLink,
  ZoomIn,
  ZoomOut,
  Maximize2,
} from 'lucide-react';
import { CODE_GS_SOURCE, INDEX_HTML_SOURCE } from './data/gasSource';
import {
  generateRegistrationPDF,
  RegistrationData,
  SchoolConfig,
  DEFAULT_SCHOOL_CONFIG,
} from './utils/pdfGenerator';

interface StoredRow extends RegistrationData {
  timestamp: string;
}

// Helper aman untuk penyimpanan lokal (mencegah error SecurityError/DOMException di dalam iframe sandbox)
const safeStorage = {
  getItem: (key: string): string | null => {
    try {
      if (typeof window !== 'undefined' && window.localStorage) {
        return window.localStorage.getItem(key);
      }
    } catch {
      // Akses storage dicegah di sandboxed iframe
    }
    return null;
  },
  setItem: (key: string, value: string): void => {
    try {
      if (typeof window !== 'undefined' && window.localStorage) {
        window.localStorage.setItem(key, value);
      }
    } catch {
      // ignore
    }
  },
  removeItem: (key: string): void => {
    try {
      if (typeof window !== 'undefined' && window.localStorage) {
        window.localStorage.removeItem(key);
      }
    } catch {
      // ignore
    }
  },
};

export default function App() {
  // =========================================================================
  // SCHOOL CONFIGURATION (EDITABLE MODE STATE & PERSISTENCE)
  // =========================================================================
  const [schoolConfig, setSchoolConfig] = useState<SchoolConfig>(() => {
    const saved = safeStorage.getItem('pmbm_school_config');
    if (saved) {
      try {
        return { ...DEFAULT_SCHOOL_CONFIG, ...JSON.parse(saved) };
      } catch {
        // fallback
      }
    }
    return DEFAULT_SCHOOL_CONFIG;
  });

  // Admin "Mode Edit" state
  const [isAdminLoggedIn, setIsAdminLoggedIn] = useState<boolean>(() => {
    return safeStorage.getItem('pmbm_admin_session') === 'active';
  });
  const [isAdminModalOpen, setIsAdminModalOpen] = useState(false);
  const [isEditDrawerOpen, setIsEditDrawerOpen] = useState(false);
  const [adminUsername, setAdminUsername] = useState('');
  const [adminPassword, setAdminPassword] = useState('');
  const [adminError, setAdminError] = useState('');

  // Draft config for the edit modal
  const [draftConfig, setDraftConfig] = useState<SchoolConfig>(schoolConfig);
  const [saveToast, setSaveToast] = useState(false);
  const [alertToast, setAlertToast] = useState<string | null>(null);

  const showAlert = (msg: string) => {
    setAlertToast(msg);
    setTimeout(() => setAlertToast(null), 4000);
  };

  // Sync draft when schoolConfig changes
  useEffect(() => {
    setDraftConfig(schoolConfig);
  }, [schoolConfig]);

  // Handle Admin Login
  const handleAdminLogin = (e: React.FormEvent) => {
    e.preventDefault();
    if (adminUsername === 'admin' && adminPassword === 'marobin2026') {
      setIsAdminLoggedIn(true);
      safeStorage.setItem('pmbm_admin_session', 'active');
      setIsAdminModalOpen(false);
      setAdminUsername('');
      setAdminPassword('');
      setAdminError('');
    } else {
      setAdminError('Username atau password salah! (Gunakan admin / marobin2026)');
    }
  };

  // Handle Admin Logout
  const handleAdminLogout = () => {
    setIsAdminLoggedIn(false);
    safeStorage.removeItem('pmbm_admin_session');
    setIsEditDrawerOpen(false);
  };

  // Save Config Changes
  const handleSaveConfig = () => {
    setSchoolConfig(draftConfig);
    safeStorage.setItem('pmbm_school_config', JSON.stringify(draftConfig));
    setIsEditDrawerOpen(false);
    setSaveToast(true);
    setTimeout(() => setSaveToast(false), 3000);
  };

  // Reset to Default Config
  const handleResetDefaultConfig = () => {
    setSchoolConfig(DEFAULT_SCHOOL_CONFIG);
    setDraftConfig(DEFAULT_SCHOOL_CONFIG);
    safeStorage.removeItem('pmbm_school_config');
    setIsEditDrawerOpen(false);
    showAlert('Pengaturan madrasah telah dikembalikan ke setelan bawaan.');
  };

  // =========================================================================
  // APPLICATION MAIN STATE
  // =========================================================================
  const [activeTab, setActiveTab] = useState<'form' | 'gas_code' | 'database'>('form');

  // Form State
  const [noRegistrasi, setNoRegistrasi] = useState('PMBM-2026-0001');
  const [namaLengkap, setNamaLengkap] = useState('');
  const [nisn, setNisn] = useState('');
  const [jenisKelamin, setJenisKelamin] = useState('Laki-laki');
  const [tempatLahir, setTempatLahir] = useState('');
  const [tanggalLahir, setTanggalLahir] = useState('');
  const [alamat, setAlamat] = useState('');
  const [anakKe, setAnakKe] = useState('1');
  const [statusKeluarga, setStatusKeluarga] = useState('Anak Kandung');
  const [tinggalBersama, setTinggalBersama] = useState('Orang Tua');

  // Asal Sekolah
  const [sekolahAsal, setSekolahAsal] = useState('');

  // Ayah
  const [namaAyah, setNamaAyah] = useState('');
  const [ttlAyah, setTtlAyah] = useState('');
  const [pendidikanAyah, setPendidikanAyah] = useState('SMA/MA/SMK');
  const [pekerjaanAyah, setPekerjaanAyah] = useState('');
  const [penghasilanAyah, setPenghasilanAyah] = useState('Rp 1.000.000 - Rp 2.500.000');
  const [alamatAyah, setAlamatAyah] = useState('');

  // Ibu (Disamakan persis dengan Biodata Ayah tanpa Agama)
  const [namaIbu, setNamaIbu] = useState('');
  const [ttlIbu, setTtlIbu] = useState('');
  const [pendidikanIbu, setPendidikanIbu] = useState('SMA/MA/SMK');
  const [pekerjaanIbu, setPekerjaanIbu] = useState('Ibu Rumah Tangga');
  const [penghasilanIbu, setPenghasilanIbu] = useState('Tidak Berpenghasilan');
  const [alamatIbu, setAlamatIbu] = useState('');

  // Wali
  const [namaWali, setNamaWali] = useState('');
  const [ttlWali, setTtlWali] = useState('');
  const [pendidikanWali, setPendidikanWali] = useState('-');
  const [pekerjaanWali, setPekerjaanWali] = useState('');
  const [penghasilanWali, setPenghasilanWali] = useState('');
  const [alamatWali, setAlamatWali] = useState('');

  // Foto Base64
  const [fotoBase64, setFotoBase64] = useState<string | null>(null);

  // UI Flow States
  const [isConfirmOpen, setIsConfirmOpen] = useState(false);
  const [isBrosurOpen, setIsBrosurOpen] = useState(false);
  const [isTroubleshootOpen, setIsTroubleshootOpen] = useState(false);
  const [activeBrosurPage, setActiveBrosurPage] = useState<1 | 2>(1);
  const [brosurZoom, setBrosurZoom] = useState<number>(1);
  const [isLoading, setIsLoading] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);
  const [submittedData, setSubmittedData] = useState<RegistrationData | null>(null);

  // Sync & Search States
  const [isSyncing, setIsSyncing] = useState(false);
  const [syncFeedback, setSyncFeedback] = useState<string | null>(null);
  const [dbSearch, setDbSearch] = useState('');

  // Code Viewer State
  const [codeFileTab, setCodeFileTab] = useState<'code.gs' | 'index.html'>('code.gs');
  const [copyFeedback, setCopyFeedback] = useState<string | null>(null);

  // Simulated Database rows
  const [registeredRows, setRegisteredRows] = useState<StoredRow[]>(() => {
    return [
      {
        timestamp: '2026-12-10 08:30:15',
        noRegistrasi: 'PMBM-2026-0001',
        namaLengkap: 'Muhammad Fatih Robbani',
        nisn: '0089123456',
        jenisKelamin: 'Laki-laki',
        tempatLahir: 'Pati',
        tanggalLahir: '2010-05-14',
        alamat: 'Desa Pakis RT 02 RW 01, Kec. Tayu, Kab. Pati',
        anakKe: '1',
        statusKeluarga: 'Anak Kandung',
        tinggalBersama: 'Orang Tua',
        sekolahAsal: 'MTs Raudlatut Tholibin Pakis',
        namaAyah: 'Ahmad Syafi\'i',
        pekerjaanAyah: 'Wiraswasta',
        penghasilanAyah: 'Rp 2.500.000 - Rp 5.000.000',
        namaIbu: 'Siti Nur Jannah',
        pekerjaanIbu: 'Guru',
        penghasilanIbu: 'Rp 1.000.000 - Rp 2.500.000',
      },
    ];
  });

  // Calculate next registration number with custom prefix
  useEffect(() => {
    const nextNum = registeredRows.length + 1;
    const formatted = `${schoolConfig.prefixReg}${String(nextNum).padStart(4, '0')}`;
    setNoRegistrasi(formatted);
  }, [registeredRows.length, schoolConfig.prefixReg]);

  // Handle Photo selection
  const handlePhotoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (file.size > 5 * 1024 * 1024) {
      showAlert('Ukuran pasfoto maksimal 5 MB!');
      return;
    }

    const reader = new FileReader();
    reader.onload = (event) => {
      setFotoBase64(event.target?.result as string);
    };
    reader.readAsDataURL(file);
  };

  // Submit review flow
  const handleSubmitReview = (e: React.FormEvent) => {
    e.preventDefault();

    if (!namaLengkap || !nisn || !tempatLahir || !tanggalLahir || !alamat || !sekolahAsal || !namaAyah || !namaIbu) {
      showAlert('Mohon lengkapi seluruh kolom bertanda bintang (*) sebelum mengirim!');
      return;
    }

    setIsConfirmOpen(true);
  };

  // Final execution of submit
  const handleExecuteSubmit = () => {
    setIsConfirmOpen(false);
    setIsLoading(true);

    const payload: RegistrationData = {
      noRegistrasi,
      namaLengkap,
      nisn,
      jenisKelamin,
      tempatLahir,
      tanggalLahir,
      alamat,
      anakKe,
      statusKeluarga,
      tinggalBersama,
      sekolahAsal,
      namaAyah,
      ttlAyah,
      pendidikanAyah,
      pekerjaanAyah,
      penghasilanAyah,
      alamatAyah,
      namaIbu,
      ttlIbu,
      pendidikanIbu,
      pekerjaanIbu,
      penghasilanIbu,
      alamatIbu,
      namaWali,
      ttlWali,
      pendidikanWali,
      pekerjaanWali,
      penghasilanWali,
      alamatWali,
      fotoBase64: fotoBase64 || undefined,
      tanggalDaftar: new Date().toLocaleDateString('id-ID', {
        day: 'numeric',
        month: 'long',
        year: 'numeric',
      }),
    };

    // Sinkronisasi otomatis ke Google Spreadsheet jika Web App URL dikonfigurasi
    if (schoolConfig.gasWebAppUrl && schoolConfig.gasWebAppUrl.trim().startsWith('http')) {
      try {
        fetch(schoolConfig.gasWebAppUrl.trim(), {
          method: 'POST',
          mode: 'no-cors',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload),
        }).catch((err) => {
          console.warn('Background sync ke Apps Script:', err);
        });
      } catch (err) {
        console.warn('Sync gagal dipicu:', err);
      }
    }

    setTimeout(() => {
      const nowStr = new Date().toISOString().replace('T', ' ').substring(0, 19);
      setRegisteredRows((prev) => [{ ...payload, timestamp: nowStr }, ...prev]);
      setSubmittedData(payload);
      setIsLoading(false);
      setIsSuccess(true);

      confetti({
        particleCount: 100,
        spread: 70,
        origin: { y: 0.6 },
        colors: ['#2E8B57', '#3CB371', '#86efac', '#ffffff'],
      });

      window.scrollTo({ top: 100, behavior: 'smooth' });
    }, 1400);
  };

  // Reset form
  const handleResetForm = () => {
    setNamaLengkap('');
    setNisn('');
    setTempatLahir('');
    setTanggalLahir('');
    setAlamat('');
    setSekolahAsal('');
    setNamaAyah('');
    setTtlAyah('');
    setPekerjaanAyah('');
    setAlamatAyah('');
    setNamaIbu('');
    setTtlIbu('');
    setPekerjaanIbu('Ibu Rumah Tangga');
    setAlamatIbu('');
    setNamaWali('');
    setFotoBase64(null);
    setIsSuccess(false);
    setSubmittedData(null);
  };

  // Unduh Semua Data Pendaftar Format Excel (.csv dengan UTF-8 BOM untuk Microsoft Excel & Google Sheets)
  const handleExportExcel = () => {
    const headers = [
      'Waktu Pendaftaran',
      'Nomor Registrasi',
      'NISN',
      'Nama Lengkap',
      'Jenis Kelamin',
      'Tempat Lahir',
      'Tanggal Lahir',
      'Alamat Siswa',
      'Anak Ke',
      'Status Keluarga',
      'Tinggal Bersama',
      'Asal Sekolah / MTs',
      'Nama Ayah',
      'TTL Ayah',
      'Pendidikan Ayah',
      'Pekerjaan Ayah',
      'Penghasilan Ayah',
      'Alamat Ayah',
      'Nama Ibu Kandung',
      'TTL Ibu',
      'Pendidikan Ibu',
      'Pekerjaan Ibu',
      'Penghasilan Ibu',
      'Alamat Ibu',
      'Nama Wali',
      'Pekerjaan Wali',
      'Penghasilan Wali',
    ];

    const escapeCell = (val: string | undefined | null) => {
      if (val === undefined || val === null) return '""';
      const clean = String(val).replace(/"/g, '""');
      return `"${clean}"`;
    };

    const rows = registeredRows.map((r) => [
      escapeCell(r.timestamp),
      escapeCell(r.noRegistrasi),
      escapeCell(`'${r.nisn}`), // Tambahkan kutip depan agar NISN tidak diubah Excel jadi format saintifik
      escapeCell(r.namaLengkap),
      escapeCell(r.jenisKelamin),
      escapeCell(r.tempatLahir),
      escapeCell(r.tanggalLahir),
      escapeCell(r.alamat),
      escapeCell(r.anakKe || '1'),
      escapeCell(r.statusKeluarga || 'Anak Kandung'),
      escapeCell(r.tinggalBersama || 'Orang Tua'),
      escapeCell(r.sekolahAsal),
      escapeCell(r.namaAyah),
      escapeCell(r.ttlAyah || '-'),
      escapeCell(r.pendidikanAyah || '-'),
      escapeCell(r.pekerjaanAyah),
      escapeCell(r.penghasilanAyah || '-'),
      escapeCell(r.alamatAyah || '-'),
      escapeCell(r.namaIbu),
      escapeCell(r.ttlIbu || '-'),
      escapeCell(r.pendidikanIbu || '-'),
      escapeCell(r.pekerjaanIbu),
      escapeCell(r.penghasilanIbu || '-'),
      escapeCell(r.alamatIbu || '-'),
      escapeCell(r.namaWali || '-'),
      escapeCell(r.pekerjaanWali || '-'),
      escapeCell(r.penghasilanWali || '-'),
    ]);

    // Menggunakan UTF-8 BOM (\uFEFF) agar Microsoft Excel langsung membaca teks & aksen dengan sempurna
    const csvContent =
      '\uFEFF' + [headers.join(','), ...rows.map((row) => row.join(','))].join('\r\n');

    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `Data_Pendaftar_PMBM_MA_Raudlatut_Tholibin_${new Date().toISOString().slice(0, 10)}.csv`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
    showAlert('Alhamdulillah! Berhasil mengunduh rekap spreadsheet pendaftar (Excel/CSV).');
  };

  // Salin Semua Data untuk Langsung Ditempel di Excel / Google Sheets (Format TSV)
  const handleCopyForExcel = () => {
    const headers = [
      'Waktu',
      'No. Reg',
      'NISN',
      'Nama Lengkap',
      'L/P',
      'Tempat Lahir',
      'Tgl Lahir',
      'Alamat Siswa',
      'Asal Sekolah',
      'Nama Ayah',
      'Pekerjaan Ayah',
      'Nama Ibu',
      'Pekerjaan Ibu',
    ];

    const rows = registeredRows.map((r) => [
      r.timestamp,
      r.noRegistrasi,
      r.nisn,
      r.namaLengkap,
      r.jenisKelamin === 'Laki-laki' ? 'L' : 'P',
      r.tempatLahir,
      r.tanggalLahir,
      r.alamat,
      r.sekolahAsal,
      r.namaAyah,
      r.pekerjaanAyah,
      r.namaIbu,
      r.pekerjaanIbu,
    ]);

    const tsv = [headers.join('\t'), ...rows.map((row) => row.join('\t'))].join('\n');
    navigator.clipboard.writeText(tsv);
    showAlert('Data pendaftar telah disalin! Silakan buka Excel atau Google Sheets lalu tekan Ctrl+V.');
  };

  // Sinkronisasi Live dengan Google Sheets via Web App Apps Script
  const handleSyncWithSpreadsheet = async () => {
    const gasUrl = schoolConfig.gasWebAppUrl?.trim();
    if (!gasUrl) {
      setIsEditDrawerOpen(true);
      showAlert('Silakan isi URL Web App Google Apps Script di Mode Edit untuk menghubungkan sinkronisasi langsung.');
      return;
    }

    setIsSyncing(true);
    setSyncFeedback('Menghubungkan ke Google Apps Script & Sheet1...');

    try {
      const syncUrl = gasUrl.includes('?') ? `${gasUrl}&action=getData` : `${gasUrl}?action=getData`;
      const response = await fetch(syncUrl);
      const resData = await response.json();

      if (resData && resData.status === 'success' && Array.isArray(resData.data)) {
        if (resData.data.length > 0) {
          setRegisteredRows(resData.data);
          showAlert(`Alhamdulillah! Berhasil menyinkronkan ${resData.data.length} pendaftar dari Google Sheets.`);
        } else {
          showAlert('Koneksi berhasil! Sheet1 saat ini masih kosong dari pendaftar baru.');
        }
      } else {
        throw new Error(resData?.message || 'Respon Apps Script tidak sesuai');
      }
    } catch (err: any) {
      console.warn('Sync error:', err);
      showAlert(`Info: Tidak dapat terhubung otomatis ke URL Apps Script (${err.message || 'CORS / URL belum aktif'}). Mode lokal tetap aman.`);
    } finally {
      setIsSyncing(false);
      setSyncFeedback(null);
    }
  };

  // Copy code utility
  const handleCopyCode = (text: string, label: string) => {
    navigator.clipboard.writeText(text.trim());
    setCopyFeedback(label);
    setTimeout(() => setCopyFeedback(null), 3000);
  };

  // Download code utility
  const handleDownloadFile = (content: string, filename: string) => {
    const blob = new Blob([content], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  return (
    <div
      className="min-h-screen text-slate-800 antialiased relative"
      style={{
        backgroundColor: '#0c2217',
        backgroundImage: `linear-gradient(135deg, rgba(12, 34, 23, 0.92) 0%, rgba(46, 139, 87, 0.78) 100%), url("${schoolConfig.backgroundUrl}")`,
        backgroundSize: 'cover',
        backgroundPosition: 'center',
        backgroundAttachment: 'fixed',
      }}
    >
      {/* ================================================================= */}
      {/* MODE EDIT BANNER (WHEN ADMIN IS ACTIVE) */}
      {/* ================================================================= */}
      {isAdminLoggedIn && (
        <div className="bg-amber-500 text-amber-950 px-4 py-2 text-xs font-bold flex flex-wrap items-center justify-between gap-2 shadow-md z-40 relative">
          <div className="flex items-center gap-2">
            <span className="flex h-2 w-2 relative">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-amber-900 opacity-75"></span>
              <span className="relative inline-flex rounded-full h-2 w-2 bg-amber-900"></span>
            </span>
            <span>MODE EDIT AKTIF (Admin: admin)</span>
            <span className="hidden md:inline font-normal text-amber-900">
              — Anda dapat mengubah judul, logo, brosur, kontak, dan teks madrasah secara live.
            </span>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={() => setIsEditDrawerOpen(true)}
              className="px-3 py-1 bg-amber-950 text-white rounded-lg hover:bg-black transition-colors flex items-center gap-1"
            >
              <Settings className="w-3.5 h-3.5" />
              <span>Edit Konten & Identitas</span>
            </button>

            <button
              onClick={handleAdminLogout}
              className="px-2.5 py-1 bg-amber-100 hover:bg-white text-amber-950 rounded-lg transition-colors flex items-center gap-1"
              title="Keluar Mode Edit"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span>Keluar</span>
            </button>
          </div>
        </div>
      )}

      {/* TOAST PERUBAHAN TERSIMPAN */}
      {saveToast && (
        <div className="fixed top-16 right-4 z-50 bg-[#2E8B57] text-white px-4 py-2.5 rounded-xl shadow-xl flex items-center gap-2 text-xs font-bold animate-in fade-in slide-in-from-top duration-200">
          <Check className="w-4 h-4" />
          <span>Pengaturan madrasah berhasil disimpan!</span>
        </div>
      )}

      {/* TOAST PERINGATAN (PENGGANTI WINDOW.ALERT) */}
      {alertToast && (
        <div className="fixed top-16 left-1/2 -translate-x-1/2 z-50 bg-red-600 text-white px-5 py-3 rounded-2xl shadow-2xl flex items-center gap-2.5 text-xs font-bold animate-in fade-in zoom-in-95 duration-200 max-w-md text-center">
          <AlertCircle className="w-4 h-4 shrink-0" />
          <span>{alertToast}</span>
        </div>
      )}

      {/* ================================================================= */}
      {/* TOP NAVIGATION BAR */}
      {/* ================================================================= */}
      <header className="sticky top-0 z-30 bg-[#0c2217]/85 backdrop-blur-md border-b border-white/10 px-4 py-3">
        <div className="max-w-6xl mx-auto flex items-center justify-between gap-4">
          {/* Brand Wordmark & Logo */}
          <div className="flex items-center gap-3">
            <img
              src={schoolConfig.logoUrl}
              alt="Logo Madrasah"
              className="w-10 h-10 rounded-full border-2 border-white object-cover shadow-md bg-white shrink-0"
            />
            <div className="leading-tight">
              <div className="text-white font-bold text-sm sm:text-base tracking-tight whitespace-nowrap">
                PMBM MA Raudlatut Tholibin
              </div>
              <div className="text-emerald-300 text-xs hidden sm:block">Tahun Pelajaran 2027/2028 • Pakis Tayu Pati</div>
            </div>
          </div>

          {/* Nav Segmented Controls */}
          <nav className="flex items-center gap-1.5 p-1 bg-black/30 rounded-xl border border-white/10">
            <button
              onClick={() => setActiveTab('form')}
              className={`px-3 py-1.5 text-xs sm:text-sm font-semibold rounded-lg transition-all flex items-center gap-1.5 whitespace-nowrap ${
                activeTab === 'form'
                  ? 'bg-emerald-600 text-white shadow-sm'
                  : 'text-slate-200 hover:text-white hover:bg-white/10'
              }`}
            >
              <FileText className="w-4 h-4" />
              <span>Form PMBM</span>
            </button>

            <button
              onClick={() => setActiveTab('gas_code')}
              className={`px-3 py-1.5 text-xs sm:text-sm font-semibold rounded-lg transition-all flex items-center gap-1.5 whitespace-nowrap ${
                activeTab === 'gas_code'
                  ? 'bg-emerald-600 text-white shadow-sm'
                  : 'text-slate-200 hover:text-white hover:bg-white/10'
              }`}
            >
              <Code2 className="w-4 h-4 text-emerald-300" />
              <span>Salin Kode GAS</span>
            </button>

            <button
              onClick={() => setActiveTab('database')}
              className={`px-3 py-1.5 text-xs sm:text-sm font-semibold rounded-lg transition-all flex items-center gap-1.5 whitespace-nowrap ${
                activeTab === 'database'
                  ? 'bg-emerald-600 text-white shadow-sm'
                  : 'text-slate-200 hover:text-white hover:bg-white/10'
              }`}
            >
              <Database className="w-4 h-4 text-emerald-300" />
              <span className="hidden md:inline">Sheet1</span>
              <span className="md:hidden">Data</span>
              <span className="text-[11px] bg-emerald-800 text-emerald-200 px-1.5 py-0.2 rounded-full">
                {registeredRows.length}
              </span>
            </button>
          </nav>

          {/* Action Brosur, Solusi Blank Putih & Mode Edit Button */}
          <div className="flex items-center gap-2 shrink-0">
            <button
              onClick={() => setIsTroubleshootOpen(true)}
              className="hidden md:flex px-2.5 py-1.5 text-xs font-semibold text-amber-200 hover:text-white bg-amber-950/60 hover:bg-amber-900 rounded-xl border border-amber-500/40 transition-all items-center gap-1.5"
              title="Solusi Layar Blank Putih Google Apps Script"
            >
              <AlertCircle className="w-3.5 h-3.5 text-amber-400" />
              <span>Solusi Blank Putih</span>
            </button>

            <button
              onClick={() => setIsBrosurOpen(true)}
              className="hidden sm:flex px-3 py-1.5 text-xs font-semibold text-white bg-white/15 hover:bg-white/25 rounded-xl border border-white/20 transition-all items-center gap-1.5"
            >
              <BookOpen className="w-3.5 h-3.5 text-emerald-300" />
              <span>Brosur</span>
            </button>

            {/* Mode Edit Toggle Button */}
            {isAdminLoggedIn ? (
              <button
                onClick={() => setIsEditDrawerOpen(true)}
                className="px-3 py-1.5 text-xs font-bold text-amber-950 bg-amber-400 hover:bg-amber-300 rounded-xl transition-all flex items-center gap-1.5 shadow-sm"
              >
                <Unlock className="w-3.5 h-3.5" />
                <span>Mode Edit</span>
              </button>
            ) : (
              <button
                onClick={() => setIsAdminModalOpen(true)}
                className="px-3 py-1.5 text-xs font-semibold text-emerald-200 hover:text-white bg-black/40 hover:bg-black/60 rounded-xl border border-white/15 transition-all flex items-center gap-1.5"
                title="Login Pengurus / Edit Madrasah"
              >
                <Lock className="w-3.5 h-3.5" />
                <span className="hidden md:inline">Mode Edit</span>
              </button>
            )}
          </div>
        </div>
      </header>

      {/* ================================================================= */}
      {/* MAIN CONTAINER */}
      {/* ================================================================= */}
      <main className="max-w-4xl mx-auto px-4 py-8">
        {/* =============================================================== */}
        {/* VIEW 1: FORM PENDAFTARAN */}
        {/* =============================================================== */}
        {activeTab === 'form' && (
          <div>
            {/* IDENTITAS MADRASAH HEADING */}
            <div className="text-center text-white mb-8 relative">
              {isAdminLoggedIn && (
                <button
                  onClick={() => setIsEditDrawerOpen(true)}
                  className="absolute right-0 top-0 px-3 py-1.5 bg-amber-400 text-amber-950 text-xs font-bold rounded-lg shadow-md hover:bg-amber-300 transition-colors flex items-center gap-1"
                >
                  <Edit3 className="w-3 h-3" />
                  <span>Edit Teks Heading</span>
                </button>
              )}

              <div className="inline-flex justify-center mb-4">
                <img
                  src={schoolConfig.logoUrl}
                  alt="Logo Madrasah"
                  className="w-24 h-24 sm:w-28 sm:h-28 rounded-full border-4 border-white shadow-2xl object-cover bg-white"
                />
              </div>

              <div className="text-emerald-300 font-bold text-xs sm:text-sm tracking-widest uppercase mb-2">
                {schoolConfig.tagline}
              </div>

              <h1 className="text-2xl sm:text-3xl md:text-4xl font-extrabold text-white tracking-tight leading-tight max-w-2xl mx-auto drop-shadow-md">
                {schoolConfig.judulUtama}
              </h1>

              <h2 className="text-lg sm:text-xl md:text-2xl font-bold text-emerald-100 mt-2 tracking-wide">
                {schoolConfig.namaMadrasah}
              </h2>

              <p className="text-emerald-200/80 text-xs sm:text-sm mt-2 max-w-lg mx-auto">
                {schoolConfig.alamatMadrasah}
              </p>

              {/* Action Buttons Header */}
              <div className="flex flex-wrap items-center justify-center gap-3 mt-4">
                <button
                  type="button"
                  onClick={() => setIsBrosurOpen(true)}
                  className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-white/20 hover:bg-white/30 text-white text-xs sm:text-sm font-semibold border border-white/30 backdrop-blur-md transition-all shadow-sm"
                >
                  <BookOpen className="w-4 h-4 text-emerald-300" />
                  Lihat Brosur PMBM (Hal 1 & 2)
                </button>

                <button
                  type="button"
                  onClick={() => setIsTroubleshootOpen(true)}
                  className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-amber-500/25 hover:bg-amber-500/40 text-amber-200 text-xs sm:text-sm font-bold border border-amber-400/50 backdrop-blur-md transition-all shadow-sm"
                >
                  <AlertCircle className="w-4 h-4 text-amber-300 animate-pulse" />
                  <span>Mengapa Blank Putih di Apps Script? [Solusi]</span>
                </button>
              </div>
            </div>

            {/* FORM CARD (GLASSMORPHISM) */}
            <div className="bg-white/95 backdrop-blur-xl border border-white/40 rounded-3xl p-6 sm:p-10 shadow-2xl transition-all">
              {/* STATUS BAR NOMOR REGISTRASI */}
              {!isSuccess && (
                <div className="bg-gradient-to-r from-emerald-50 to-teal-50 border border-emerald-300 rounded-2xl p-4 mb-8 flex flex-col sm:flex-row items-center justify-between gap-3 text-center sm:text-left">
                  <div>
                    <div className="text-emerald-900 font-bold text-sm">Status Pendaftaran PMBM Online Terhubung</div>
                    <div className="text-emerald-700 text-xs">Nomor registrasi otomatis di-generate oleh sistem</div>
                  </div>
                  <div className="bg-[#2E8B57] text-white px-4 py-2 rounded-xl font-bold text-lg tracking-wider shadow-sm">
                    {noRegistrasi}
                  </div>
                </div>
              )}

              {/* JIKA SUDAH SUKSES SUBMIT */}
              {isSuccess && submittedData ? (
                <div className="text-center py-8">
                  <div className="w-20 h-20 bg-emerald-100 text-[#2E8B57] rounded-full flex items-center justify-center mx-auto mb-4 shadow-lg ring-8 ring-emerald-50">
                    <Check className="w-10 h-10 stroke-[3]" />
                  </div>
                  <h3 className="text-2xl sm:text-3xl font-extrabold text-[#2E8B57] mb-2">
                    Alhamdulillah, Pendaftaran PMBM Berhasil!
                  </h3>
                  <p className="text-slate-600 text-sm sm:text-base max-w-lg mx-auto mb-6 leading-relaxed">
                    Formulir pendaftaran calon murid baru atas nama{' '}
                    <strong className="text-slate-900 font-bold">{submittedData.namaLengkap}</strong> telah berhasil
                    tersimpan ke sistem PMBM {schoolConfig.namaMadrasah}.
                  </p>

                  <div className="bg-emerald-50 border border-emerald-200 rounded-2xl p-6 max-w-md mx-auto mb-8">
                    <div className="text-xs font-semibold text-emerald-800 uppercase tracking-wider">
                      Nomor Registrasi Resmi
                    </div>
                    <div className="text-3xl font-extrabold text-[#2E8B57] mt-1 tracking-wider">
                      {submittedData.noRegistrasi}
                    </div>
                    <div className="text-xs text-slate-500 mt-2">
                      NISN: {submittedData.nisn} • Asal: {submittedData.sekolahAsal}
                    </div>
                  </div>

                  {/* Tombol Unduh PDF Bukti */}
                  <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
                    <button
                      onClick={() => generateRegistrationPDF(submittedData, schoolConfig)}
                      className="w-full sm:w-auto inline-flex items-center justify-center gap-2.5 px-8 py-4 rounded-xl bg-gradient-to-r from-[#2E8B57] to-[#3CB371] hover:from-[#267347] hover:to-[#2e8b57] text-white font-bold text-base shadow-lg shadow-emerald-700/30 transition-all hover:-translate-y-0.5 active:translate-y-0"
                    >
                      <Download className="w-5 h-5" />
                      <span>Unduh Bukti Pendaftaran (PDF)</span>
                    </button>

                    <button
                      onClick={handleResetForm}
                      className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-4 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 font-semibold text-sm transition-all"
                    >
                      <RefreshCw className="w-4 h-4" />
                      <span>Daftarkan Murid Baru Lain</span>
                    </button>
                  </div>

                  <div className="mt-8 text-xs text-slate-500 bg-slate-50 p-4 rounded-xl border border-slate-200 max-w-md mx-auto">
                    <strong>Petunjuk:</strong> Bukti pendaftaran PDF yang diunduh mencantumkan kop resmi hijau emerald,
                    biodata lengkap, pasfoto murid, dan stempel digital resmi untuk arsip saat verifikasi berkas di madrasah.
                  </div>
                </div>
              ) : (
                /* FORMULIR UTAMA */
                <form onSubmit={handleSubmitReview} className="space-y-8">
                  {/* ======================================================= */}
                  {/* SECTION A: IDENTITAS PESERTA DIDIK */}
                  {/* ======================================================= */}
                  <div>
                    <div className="flex items-center gap-3 pb-3 border-b-2 border-emerald-100 mb-6">
                      <div className="w-8 h-8 rounded-lg bg-[#2E8B57] text-white flex items-center justify-center font-extrabold text-sm shadow-sm">
                        A
                      </div>
                      <h3 className="text-lg font-bold text-[#2E8B57] tracking-tight uppercase">
                        Identitas Peserta Didik
                      </h3>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                      {/* Nama Lengkap */}
                      <div className="sm:col-span-2">
                        <label className="block text-xs font-bold text-slate-700 mb-1.5 uppercase tracking-wider">
                          Nama Lengkap Siswa <span className="text-red-500">*</span>
                        </label>
                        <input
                          type="text"
                          required
                          value={namaLengkap}
                          onChange={(e) => setNamaLengkap(e.target.value)}
                          placeholder="Masukkan nama lengkap sesuai ijazah / akta kelahiran"
                          className="w-full h-12 px-4 rounded-xl border border-slate-300 focus:border-[#3CB371] focus:ring-4 focus:ring-emerald-100 outline-none text-slate-800 text-sm transition-all"
                        />
                      </div>

                      {/* NISN */}
                      <div>
                        <label className="block text-xs font-bold text-slate-700 mb-1.5 uppercase tracking-wider">
                          NISN (Nomor Induk Siswa Nasional) <span className="text-red-500">*</span>
                        </label>
                        <input
                          type="text"
                          required
                          maxLength={10}
                          value={nisn}
                          onChange={(e) => setNisn(e.target.value.replace(/\D/g, ''))}
                          placeholder="10 Digit angka NISN"
                          className="w-full h-12 px-4 rounded-xl border border-slate-300 focus:border-[#3CB371] focus:ring-4 focus:ring-emerald-100 outline-none text-slate-800 text-sm font-mono transition-all"
                        />
                      </div>

                      {/* Jenis Kelamin */}
                      <div>
                        <label className="block text-xs font-bold text-slate-700 mb-1.5 uppercase tracking-wider">
                          Jenis Kelamin <span className="text-red-500">*</span>
                        </label>
                        <div className="flex items-center gap-6 h-12 px-2">
                          <label className="inline-flex items-center gap-2 cursor-pointer font-medium text-sm text-slate-700">
                            <input
                              type="radio"
                              name="jenisKelamin"
                              value="Laki-laki"
                              checked={jenisKelamin === 'Laki-laki'}
                              onChange={(e) => setJenisKelamin(e.target.value)}
                              className="w-5 h-5 accent-[#2E8B57] cursor-pointer"
                            />
                            <span>Laki-laki</span>
                          </label>
                          <label className="inline-flex items-center gap-2 cursor-pointer font-medium text-sm text-slate-700">
                            <input
                              type="radio"
                              name="jenisKelamin"
                              value="Perempuan"
                              checked={jenisKelamin === 'Perempuan'}
                              onChange={(e) => setJenisKelamin(e.target.value)}
                              className="w-5 h-5 accent-[#2E8B57] cursor-pointer"
                            />
                            <span>Perempuan</span>
                          </label>
                        </div>
                      </div>

                      {/* Tempat Lahir */}
                      <div>
                        <label className="block text-xs font-bold text-slate-700 mb-1.5 uppercase tracking-wider">
                          Tempat Lahir <span className="text-red-500">*</span>
                        </label>
                        <input
                          type="text"
                          required
                          value={tempatLahir}
                          onChange={(e) => setTempatLahir(e.target.value)}
                          placeholder="Contoh: Pati"
                          className="w-full h-12 px-4 rounded-xl border border-slate-300 focus:border-[#3CB371] focus:ring-4 focus:ring-emerald-100 outline-none text-slate-800 text-sm transition-all"
                        />
                      </div>

                      {/* Tanggal Lahir */}
                      <div>
                        <label className="block text-xs font-bold text-slate-700 mb-1.5 uppercase tracking-wider">
                          Tanggal Lahir <span className="text-red-500">*</span>
                        </label>
                        <input
                          type="date"
                          required
                          value={tanggalLahir}
                          onChange={(e) => setTanggalLahir(e.target.value)}
                          className="w-full h-12 px-4 rounded-xl border border-slate-300 focus:border-[#3CB371] focus:ring-4 focus:ring-emerald-100 outline-none text-slate-800 text-sm transition-all"
                        />
                      </div>

                      {/* Alamat Lengkap */}
                      <div className="sm:col-span-2">
                        <label className="block text-xs font-bold text-slate-700 mb-1.5 uppercase tracking-wider">
                          Alamat Tempat Tinggal Lengkap <span className="text-red-500">*</span>
                        </label>
                        <textarea
                          required
                          rows={2}
                          value={alamat}
                          onChange={(e) => setAlamat(e.target.value)}
                          placeholder="Contoh: Jl. Raya Tayu Km. 3, RT 03/RW 02, Desa Pakis, Kec. Tayu, Kab. Pati"
                          className="w-full p-3.5 rounded-xl border border-slate-300 focus:border-[#3CB371] focus:ring-4 focus:ring-emerald-100 outline-none text-slate-800 text-sm transition-all"
                        />
                      </div>

                      {/* Anak Ke */}
                      <div>
                        <label className="block text-xs font-bold text-slate-700 mb-1.5 uppercase tracking-wider">
                          Anak Ke-
                        </label>
                        <input
                          type="number"
                          min={1}
                          max={20}
                          value={anakKe}
                          onChange={(e) => setAnakKe(e.target.value)}
                          placeholder="1"
                          className="w-full h-12 px-4 rounded-xl border border-slate-300 focus:border-[#3CB371] focus:ring-4 focus:ring-emerald-100 outline-none text-slate-800 text-sm transition-all"
                        />
                      </div>

                      {/* Status dalam Keluarga */}
                      <div>
                        <label className="block text-xs font-bold text-slate-700 mb-1.5 uppercase tracking-wider">
                          Status dalam Keluarga
                        </label>
                        <select
                          value={statusKeluarga}
                          onChange={(e) => setStatusKeluarga(e.target.value)}
                          className="w-full h-12 px-4 rounded-xl border border-slate-300 focus:border-[#3CB371] focus:ring-4 focus:ring-emerald-100 outline-none text-slate-800 text-sm transition-all"
                        >
                          <option value="Anak Kandung">Anak Kandung</option>
                          <option value="Anak Angkat">Anak Angkat</option>
                          <option value="Anak Tiri">Anak Tiri</option>
                          <option value="Lainnya">Lainnya</option>
                        </select>
                      </div>

                      {/* Tinggal Bersama */}
                      <div className="sm:col-span-2">
                        <label className="block text-xs font-bold text-slate-700 mb-1.5 uppercase tracking-wider">
                          Tinggal Bersama
                        </label>
                        <select
                          value={tinggalBersama}
                          onChange={(e) => setTinggalBersama(e.target.value)}
                          className="w-full h-12 px-4 rounded-xl border border-slate-300 focus:border-[#3CB371] focus:ring-4 focus:ring-emerald-100 outline-none text-slate-800 text-sm transition-all"
                        >
                          <option value="Orang Tua">Orang Tua</option>
                          <option value="Wali">Wali / Kerabat</option>
                          <option value="Pondok Pesantren">Pondok Pesantren / Asrama</option>
                          <option value="Kos / Mandiri">Kos / Mandiri</option>
                        </select>
                      </div>

                      {/* Upload Pasfoto */}
                      <div className="sm:col-span-2">
                        <label className="block text-xs font-bold text-slate-700 mb-1.5 uppercase tracking-wider">
                          Upload Pasfoto Peserta (Opsional / 3x4)
                        </label>
                        <div className="border-2 border-dashed border-slate-300 hover:border-[#3CB371] bg-slate-50/70 hover:bg-emerald-50/40 rounded-2xl p-5 text-center transition-all">
                          <input
                            type="file"
                            accept="image/*"
                            id="photoInput"
                            className="hidden"
                            onChange={handlePhotoUpload}
                          />

                          {fotoBase64 ? (
                            <div className="flex flex-col items-center">
                              <div className="relative w-28 h-36 rounded-xl overflow-hidden border-2 border-[#2E8B57] shadow-md mb-3 bg-white">
                                <img
                                  src={fotoBase64}
                                  alt="Pasfoto Siswa"
                                  className="w-full h-full object-cover"
                                />
                                <button
                                  type="button"
                                  onClick={() => setFotoBase64(null)}
                                  className="absolute top-1 right-1 bg-red-600 text-white p-1 rounded-full hover:bg-red-700 transition-colors"
                                  title="Hapus Foto"
                                >
                                  <X className="w-3.5 h-3.5" />
                                </button>
                              </div>
                              <span className="text-xs text-emerald-800 font-semibold">Foto siap dilampirkan</span>
                              <label
                                htmlFor="photoInput"
                                className="mt-1 text-xs text-[#2E8B57] hover:underline cursor-pointer"
                              >
                                Ganti Pasfoto
                              </label>
                            </div>
                          ) : (
                            <label htmlFor="photoInput" className="cursor-pointer block">
                              <Upload className="w-8 h-8 text-[#2E8B57] mx-auto mb-2" />
                              <span className="text-sm font-bold text-[#2E8B57] block">
                                Klik untuk memilih Pasfoto Calon Murid
                              </span>
                              <span className="text-xs text-slate-500 mt-1 block">
                                Format JPG atau PNG, ukuran ideal 3x4 (maksimal 5 MB)
                              </span>
                            </label>
                          )}
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* ======================================================= */}
                  {/* SECTION B: LATAR BELAKANG PENDIDIKAN */}
                  {/* ======================================================= */}
                  <div>
                    <div className="flex items-center gap-3 pb-3 border-b-2 border-emerald-100 mb-6">
                      <div className="w-8 h-8 rounded-lg bg-[#2E8B57] text-white flex items-center justify-center font-extrabold text-sm shadow-sm">
                        B
                      </div>
                      <h3 className="text-lg font-bold text-[#2E8B57] tracking-tight uppercase">
                        Latar Belakang Pendidikan
                      </h3>
                    </div>

                    <div>
                      <label className="block text-xs font-bold text-slate-700 mb-1.5 uppercase tracking-wider">
                        Nama Sekolah / Madrasah Asal <span className="text-red-500">*</span>
                      </label>
                      <input
                        type="text"
                        required
                        value={sekolahAsal}
                        onChange={(e) => setSekolahAsal(e.target.value)}
                        placeholder="Contoh: MTs Raudlatut Tholibin Pakis / SMPN 1 Tayu"
                        className="w-full h-12 px-4 rounded-xl border border-slate-300 focus:border-[#3CB371] focus:ring-4 focus:ring-emerald-100 outline-none text-slate-800 text-sm transition-all"
                      />
                    </div>
                  </div>

                  {/* ======================================================= */}
                  {/* SECTION C: BIODATA AYAH */}
                  {/* ======================================================= */}
                  <div>
                    <div className="flex items-center gap-3 pb-3 border-b-2 border-emerald-100 mb-6">
                      <div className="w-8 h-8 rounded-lg bg-[#2E8B57] text-white flex items-center justify-center font-extrabold text-sm shadow-sm">
                        C
                      </div>
                      <h3 className="text-lg font-bold text-[#2E8B57] tracking-tight uppercase">
                        Biodata Ayah Kandung
                      </h3>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                      <div>
                        <label className="block text-xs font-bold text-slate-700 mb-1.5 uppercase tracking-wider">
                          Nama Lengkap Ayah <span className="text-red-500">*</span>
                        </label>
                        <input
                          type="text"
                          required
                          value={namaAyah}
                          onChange={(e) => setNamaAyah(e.target.value)}
                          placeholder="Nama lengkap ayah"
                          className="w-full h-12 px-4 rounded-xl border border-slate-300 focus:border-[#3CB371] focus:ring-4 focus:ring-emerald-100 outline-none text-slate-800 text-sm transition-all"
                        />
                      </div>

                      <div>
                        <label className="block text-xs font-bold text-slate-700 mb-1.5 uppercase tracking-wider">
                          Tempat, Tanggal Lahir Ayah
                        </label>
                        <input
                          type="text"
                          value={ttlAyah}
                          onChange={(e) => setTtlAyah(e.target.value)}
                          placeholder="Contoh: Pati, 15 Januari 1978"
                          className="w-full h-12 px-4 rounded-xl border border-slate-300 focus:border-[#3CB371] focus:ring-4 focus:ring-emerald-100 outline-none text-slate-800 text-sm transition-all"
                        />
                      </div>

                      <div>
                        <label className="block text-xs font-bold text-slate-700 mb-1.5 uppercase tracking-wider">
                          Pendidikan Terakhir Ayah
                        </label>
                        <select
                          value={pendidikanAyah}
                          onChange={(e) => setPendidikanAyah(e.target.value)}
                          className="w-full h-12 px-4 rounded-xl border border-slate-300 focus:border-[#3CB371] focus:ring-4 focus:ring-emerald-100 outline-none text-slate-800 text-sm transition-all"
                        >
                          <option value="SD/MI">SD/MI</option>
                          <option value="SMP/MTs">SMP/MTs</option>
                          <option value="SMA/MA/SMK">SMA/MA/SMK</option>
                          <option value="D3/Diploma">D3/Diploma</option>
                          <option value="S1/Sarjana">S1/Sarjana</option>
                          <option value="S2/Pascasarjana">S2/Pascasarjana</option>
                          <option value="Lainnya">Lainnya</option>
                        </select>
                      </div>

                      <div>
                        <label className="block text-xs font-bold text-slate-700 mb-1.5 uppercase tracking-wider">
                          Pekerjaan Ayah <span className="text-red-500">*</span>
                        </label>
                        <input
                          type="text"
                          required
                          value={pekerjaanAyah}
                          onChange={(e) => setPekerjaanAyah(e.target.value)}
                          placeholder="Contoh: Wiraswasta / Petani / Guru"
                          className="w-full h-12 px-4 rounded-xl border border-slate-300 focus:border-[#3CB371] focus:ring-4 focus:ring-emerald-100 outline-none text-slate-800 text-sm transition-all"
                        />
                      </div>

                      <div>
                        <label className="block text-xs font-bold text-slate-700 mb-1.5 uppercase tracking-wider">
                          Penghasilan Rata-rata per Bulan
                        </label>
                        <select
                          value={penghasilanAyah}
                          onChange={(e) => setPenghasilanAyah(e.target.value)}
                          className="w-full h-12 px-4 rounded-xl border border-slate-300 focus:border-[#3CB371] focus:ring-4 focus:ring-emerald-100 outline-none text-slate-800 text-sm transition-all"
                        >
                          <option value="< Rp 1.000.000">&lt; Rp 1.000.000</option>
                          <option value="Rp 1.000.000 - Rp 2.500.000">Rp 1.000.000 - Rp 2.500.000</option>
                          <option value="Rp 2.500.000 - Rp 5.000.000">Rp 2.500.000 - Rp 5.000.000</option>
                          <option value="> Rp 5.000.000">&gt; Rp 5.000.000</option>
                        </select>
                      </div>

                      <div>
                        <label className="block text-xs font-bold text-slate-700 mb-1.5 uppercase tracking-wider">
                          Alamat Ayah
                        </label>
                        <input
                          type="text"
                          value={alamatAyah}
                          onChange={(e) => setAlamatAyah(e.target.value)}
                          placeholder="Kosongkan jika sama dengan siswa"
                          className="w-full h-12 px-4 rounded-xl border border-slate-300 focus:border-[#3CB371] focus:ring-4 focus:ring-emerald-100 outline-none text-slate-800 text-sm transition-all"
                        />
                      </div>
                    </div>
                  </div>

                  {/* ======================================================= */}
                  {/* SECTION D: BIODATA IBU KANDUNG (LENGKAP) */}
                  {/* ======================================================= */}
                  <div>
                    <div className="flex items-center gap-3 pb-3 border-b-2 border-emerald-100 mb-6">
                      <div className="w-8 h-8 rounded-lg bg-[#2E8B57] text-white flex items-center justify-center font-extrabold text-sm shadow-sm">
                        D
                      </div>
                      <h3 className="text-lg font-bold text-[#2E8B57] tracking-tight uppercase">
                        Biodata Ibu Kandung
                      </h3>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                      <div>
                        <label className="block text-xs font-bold text-slate-700 mb-1.5 uppercase tracking-wider">
                          Nama Lengkap Ibu Kandung <span className="text-red-500">*</span>
                        </label>
                        <input
                          type="text"
                          required
                          value={namaIbu}
                          onChange={(e) => setNamaIbu(e.target.value)}
                          placeholder="Nama lengkap ibu kandung"
                          className="w-full h-12 px-4 rounded-xl border border-slate-300 focus:border-[#3CB371] focus:ring-4 focus:ring-emerald-100 outline-none text-slate-800 text-sm transition-all"
                        />
                      </div>

                      <div>
                        <label className="block text-xs font-bold text-slate-700 mb-1.5 uppercase tracking-wider">
                          Tempat, Tanggal Lahir Ibu
                        </label>
                        <input
                          type="text"
                          value={ttlIbu}
                          onChange={(e) => setTtlIbu(e.target.value)}
                          placeholder="Contoh: Pati, 20 Agustus 1982"
                          className="w-full h-12 px-4 rounded-xl border border-slate-300 focus:border-[#3CB371] focus:ring-4 focus:ring-emerald-100 outline-none text-slate-800 text-sm transition-all"
                        />
                      </div>

                      <div>
                        <label className="block text-xs font-bold text-slate-700 mb-1.5 uppercase tracking-wider">
                          Pendidikan Terakhir Ibu
                        </label>
                        <select
                          value={pendidikanIbu}
                          onChange={(e) => setPendidikanIbu(e.target.value)}
                          className="w-full h-12 px-4 rounded-xl border border-slate-300 focus:border-[#3CB371] focus:ring-4 focus:ring-emerald-100 outline-none text-slate-800 text-sm transition-all"
                        >
                          <option value="SD/MI">SD/MI</option>
                          <option value="SMP/MTs">SMP/MTs</option>
                          <option value="SMA/MA/SMK">SMA/MA/SMK</option>
                          <option value="D3/Diploma">D3/Diploma</option>
                          <option value="S1/Sarjana">S1/Sarjana</option>
                          <option value="S2/Pascasarjana">S2/Pascasarjana</option>
                          <option value="Lainnya">Lainnya</option>
                        </select>
                      </div>

                      <div>
                        <label className="block text-xs font-bold text-slate-700 mb-1.5 uppercase tracking-wider">
                          Pekerjaan Ibu <span className="text-red-500">*</span>
                        </label>
                        <input
                          type="text"
                          required
                          value={pekerjaanIbu}
                          onChange={(e) => setPekerjaanIbu(e.target.value)}
                          placeholder="Contoh: Ibu Rumah Tangga / Pedagang / Guru"
                          className="w-full h-12 px-4 rounded-xl border border-slate-300 focus:border-[#3CB371] focus:ring-4 focus:ring-emerald-100 outline-none text-slate-800 text-sm transition-all"
                        />
                      </div>

                      <div>
                        <label className="block text-xs font-bold text-slate-700 mb-1.5 uppercase tracking-wider">
                          Penghasilan Rata-rata per Bulan
                        </label>
                        <select
                          value={penghasilanIbu}
                          onChange={(e) => setPenghasilanIbu(e.target.value)}
                          className="w-full h-12 px-4 rounded-xl border border-slate-300 focus:border-[#3CB371] focus:ring-4 focus:ring-emerald-100 outline-none text-slate-800 text-sm transition-all"
                        >
                          <option value="Tidak Berpenghasilan">Tidak Berpenghasilan</option>
                          <option value="< Rp 1.000.000">&lt; Rp 1.000.000</option>
                          <option value="Rp 1.000.000 - Rp 2.500.000">Rp 1.000.000 - Rp 2.500.000</option>
                          <option value="Rp 2.500.000 - Rp 5.000.000">Rp 2.500.000 - Rp 5.000.000</option>
                          <option value="> Rp 5.000.000">&gt; Rp 5.000.000</option>
                        </select>
                      </div>

                      <div>
                        <label className="block text-xs font-bold text-slate-700 mb-1.5 uppercase tracking-wider">
                          Alamat Ibu Kandung
                        </label>
                        <input
                          type="text"
                          value={alamatIbu}
                          onChange={(e) => setAlamatIbu(e.target.value)}
                          placeholder="Kosongkan jika sama dengan siswa"
                          className="w-full h-12 px-4 rounded-xl border border-slate-300 focus:border-[#3CB371] focus:ring-4 focus:ring-emerald-100 outline-none text-slate-800 text-sm transition-all"
                        />
                      </div>
                    </div>
                  </div>

                  {/* ======================================================= */}
                  {/* SECTION E: BIODATA WALI (OPSIONAL) */}
                  {/* ======================================================= */}
                  <div>
                    <div className="flex items-center gap-3 pb-3 border-b-2 border-emerald-100 mb-6">
                      <div className="w-8 h-8 rounded-lg bg-[#2E8B57] text-white flex items-center justify-center font-extrabold text-sm shadow-sm">
                        E
                      </div>
                      <h3 className="text-lg font-bold text-[#2E8B57] tracking-tight uppercase">
                        Biodata Wali Murid (Opsional)
                      </h3>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                      <div>
                        <label className="block text-xs font-bold text-slate-700 mb-1.5 uppercase tracking-wider">
                          Nama Lengkap Wali
                        </label>
                        <input
                          type="text"
                          value={namaWali}
                          onChange={(e) => setNamaWali(e.target.value)}
                          placeholder="Diisi jika tinggal bersama wali"
                          className="w-full h-12 px-4 rounded-xl border border-slate-300 focus:border-[#3CB371] focus:ring-4 focus:ring-emerald-100 outline-none text-slate-800 text-sm transition-all"
                        />
                      </div>

                      <div>
                        <label className="block text-xs font-bold text-slate-700 mb-1.5 uppercase tracking-wider">
                          Tempat, Tanggal Lahir Wali
                        </label>
                        <input
                          type="text"
                          value={ttlWali}
                          onChange={(e) => setTtlWali(e.target.value)}
                          placeholder="Contoh: Pati, 10 Maret 1975"
                          className="w-full h-12 px-4 rounded-xl border border-slate-300 focus:border-[#3CB371] focus:ring-4 focus:ring-emerald-100 outline-none text-slate-800 text-sm transition-all"
                        />
                      </div>

                      <div>
                        <label className="block text-xs font-bold text-slate-700 mb-1.5 uppercase tracking-wider">
                          Pendidikan Terakhir Wali
                        </label>
                        <select
                          value={pendidikanWali}
                          onChange={(e) => setPendidikanWali(e.target.value)}
                          className="w-full h-12 px-4 rounded-xl border border-slate-300 focus:border-[#3CB371] focus:ring-4 focus:ring-emerald-100 outline-none text-slate-800 text-sm transition-all"
                        >
                          <option value="-">- Pilih Pendidikan -</option>
                          <option value="SD/MI">SD/MI</option>
                          <option value="SMP/MTs">SMP/MTs</option>
                          <option value="SMA/MA/SMK">SMA/MA/SMK</option>
                          <option value="D3/S1">D3/S1</option>
                        </select>
                      </div>

                      <div>
                        <label className="block text-xs font-bold text-slate-700 mb-1.5 uppercase tracking-wider">
                          Pekerjaan Wali
                        </label>
                        <input
                          type="text"
                          value={pekerjaanWali}
                          onChange={(e) => setPekerjaanWali(e.target.value)}
                          placeholder="Pekerjaan wali"
                          className="w-full h-12 px-4 rounded-xl border border-slate-300 focus:border-[#3CB371] focus:ring-4 focus:ring-emerald-100 outline-none text-slate-800 text-sm transition-all"
                        />
                      </div>

                      <div>
                        <label className="block text-xs font-bold text-slate-700 mb-1.5 uppercase tracking-wider">
                          Penghasilan Wali
                        </label>
                        <input
                          type="text"
                          value={penghasilanWali}
                          onChange={(e) => setPenghasilanWali(e.target.value)}
                          placeholder="Contoh: Rp 2.500.000 / Bulan"
                          className="w-full h-12 px-4 rounded-xl border border-slate-300 focus:border-[#3CB371] focus:ring-4 focus:ring-emerald-100 outline-none text-slate-800 text-sm transition-all"
                        />
                      </div>

                      <div>
                        <label className="block text-xs font-bold text-slate-700 mb-1.5 uppercase tracking-wider">
                          Alamat Wali
                        </label>
                        <input
                          type="text"
                          value={alamatWali}
                          onChange={(e) => setAlamatWali(e.target.value)}
                          placeholder="Alamat tempat tinggal wali"
                          className="w-full h-12 px-4 rounded-xl border border-slate-300 focus:border-[#3CB371] focus:ring-4 focus:ring-emerald-100 outline-none text-slate-800 text-sm transition-all"
                        />
                      </div>
                    </div>
                  </div>

                  {/* SUBMIT BUTTON */}
                  <div className="pt-4">
                    <button
                      type="submit"
                      disabled={isLoading}
                      className="w-full min-h-[54px] rounded-2xl bg-gradient-to-r from-[#2E8B57] to-[#3CB371] hover:from-[#267347] hover:to-[#2e8b57] text-white font-extrabold text-base tracking-wide flex items-center justify-center gap-2 shadow-xl shadow-emerald-800/30 transition-all hover:-translate-y-0.5 active:translate-y-0 disabled:opacity-60 disabled:cursor-not-allowed"
                    >
                      <ArrowRight className="w-5 h-5" />
                      <span>KIRIM FORMULIR PENDAFTARAN PMBM</span>
                    </button>
                    <p className="text-center text-xs text-slate-500 mt-2">
                      Pastikan data yang diinput sudah lengkap dan valid sebelum menekan tombol kirim.
                    </p>
                  </div>
                </form>
              )}
            </div>
          </div>
        )}

        {/* =============================================================== */}
        {/* VIEW 2: SALIN KODE GOOGLE APPS SCRIPT (code.gs & index.html) */}
        {/* =============================================================== */}
        {activeTab === 'gas_code' && (
          <div className="space-y-6">
            <div className="bg-white/95 backdrop-blur-xl border border-white/40 rounded-3xl p-6 sm:p-8 shadow-2xl">
              <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 pb-6 border-b border-slate-200">
                <div>
                  <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-100 text-emerald-800 text-xs font-bold uppercase tracking-wider mb-2">
                    <Code2 className="w-3.5 h-3.5" />
                    Master 2 File PMBM Saja
                  </div>
                  <h2 className="text-xl sm:text-2xl font-extrabold text-slate-900">
                    Kode Google Apps Script Siap Deploy
                  </h2>
                  <p className="text-slate-600 text-xs sm:text-sm mt-1">
                    Sesuai instruksi master: Hanya 2 file (<code>code.gs</code> dan <code>index.html</code>) tanpa
                    dependensi eksternal lain.
                  </p>
                </div>

                {/* File Switcher Tabs */}
                <div className="flex items-center gap-2 bg-slate-100 p-1.5 rounded-xl border border-slate-200 w-full sm:w-auto">
                  <button
                    onClick={() => setCodeFileTab('code.gs')}
                    className={`flex-1 sm:flex-none px-4 py-2 rounded-lg text-xs font-bold transition-all ${
                      codeFileTab === 'code.gs'
                        ? 'bg-[#2E8B57] text-white shadow-sm'
                        : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    1. code.gs (Backend)
                  </button>
                  <button
                    onClick={() => setCodeFileTab('index.html')}
                    className={`flex-1 sm:flex-none px-4 py-2 rounded-lg text-xs font-bold transition-all ${
                      codeFileTab === 'index.html'
                        ? 'bg-[#2E8B57] text-white shadow-sm'
                        : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    2. index.html (Frontend)
                  </button>
                </div>
              </div>

              {/* Action Toolbar */}
              <div className="flex flex-wrap items-center justify-between gap-3 py-4">
                <div className="text-xs font-mono text-slate-500">
                  File aktif: <span className="text-[#2E8B57] font-bold">{codeFileTab}</span> •{' '}
                  {codeFileTab === 'code.gs' ? 'Spreadsheet & PDF Backend' : 'Modern Glassmorphic HTML & JS'}
                </div>

                <div className="flex items-center gap-2">
                  <button
                    onClick={() =>
                      handleCopyCode(
                        codeFileTab === 'code.gs' ? CODE_GS_SOURCE : INDEX_HTML_SOURCE,
                        codeFileTab
                      )
                    }
                    className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold shadow-sm transition-all"
                  >
                    {copyFeedback === codeFileTab ? (
                      <>
                        <Check className="w-4 h-4" />
                        <span>Tersalin!</span>
                      </>
                    ) : (
                      <>
                        <Copy className="w-4 h-4" />
                        <span>Salin {codeFileTab}</span>
                      </>
                    )}
                  </button>

                  <button
                    onClick={() =>
                      handleDownloadFile(
                        codeFileTab === 'code.gs' ? CODE_GS_SOURCE : INDEX_HTML_SOURCE,
                        codeFileTab
                      )
                    }
                    className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-900 text-white text-xs font-bold transition-all"
                  >
                    <Download className="w-4 h-4" />
                    <span>Unduh File</span>
                  </button>
                </div>
              </div>

              {/* Peringatan Masalah Layar Blank Putih */}
              <div className="mb-4 p-4 bg-gradient-to-r from-red-50 to-amber-50 border-2 border-red-300 rounded-2xl shadow-xs">
                <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
                  <div className="flex items-start gap-2.5">
                    <AlertCircle className="w-5 h-5 text-red-600 shrink-0 mt-0.5" />
                    <div>
                      <div className="font-extrabold text-red-950 text-xs sm:text-sm">
                        Layar Web App Muncul "Blank Putih"? Ini Solusinya!
                      </div>
                      <p className="text-xs text-red-800 leading-relaxed mt-0.5">
                        Paling sering terjadi karena Anda menyalin file <code>index.html</code> dari root editor (yang memanggil <code>src/main.tsx</code>). Yang benar: Klik tab <b>"2. index.html"</b> lalu klik tombol hijau <b>"Salin index.html"</b>.
                      </p>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => setIsTroubleshootOpen(true)}
                    className="px-3.5 py-1.5 bg-red-600 hover:bg-red-700 text-white rounded-xl text-xs font-bold shrink-0 transition-colors shadow-sm flex items-center gap-1"
                  >
                    <span>Buka Panduan Solusi</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>

              {/* Code Box with Syntax Display */}
              <div className="mb-2 p-2.5 bg-amber-50 border border-amber-200 rounded-xl text-xs text-amber-900 flex items-center justify-between">
                <span>⚠️ <strong>Penting:</strong> Kode di bawah adalah JavaScript Google Apps Script murni tanpa kata kunci <code>export</code>. Jangan menyalin dari file TypeScript!</span>
                <span className="font-mono text-[11px] bg-amber-200/70 px-2 py-0.5 rounded text-amber-950 font-bold">{codeFileTab}</span>
              </div>

              <div className="relative rounded-2xl bg-slate-950 p-4 font-mono text-xs text-slate-200 overflow-x-auto max-h-[500px] border border-slate-800 leading-relaxed">
                <pre>{codeFileTab === 'code.gs' ? CODE_GS_SOURCE : INDEX_HTML_SOURCE}</pre>
              </div>

              {/* Panduan Deploy Langkah demi Langkah */}
              <div className="mt-8 bg-gradient-to-br from-emerald-50 via-teal-50 to-white border border-emerald-300 rounded-3xl p-6 sm:p-8 shadow-sm">
                <div className="flex items-center gap-2.5 mb-4">
                  <div className="w-8 h-8 rounded-xl bg-[#2E8B57] text-white flex items-center justify-center font-bold text-sm">
                    <Check className="w-4 h-4 stroke-[3]" />
                  </div>
                  <div>
                    <h4 className="font-extrabold text-[#2E8B57] text-base sm:text-lg">
                      Tutorial Lengkap Cara Pasang di Google Apps Script (0 Sampai Siap Pakai)
                    </h4>
                    <p className="text-xs text-slate-500">Ikuti 6 langkah mudah berikut untuk menerbitkan formulir PMBM di Google Workspace Anda</p>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-4">
                  {/* Langkah 1 */}
                  <div className="bg-white p-4 rounded-2xl border border-emerald-100 shadow-xs">
                    <div className="flex items-center gap-2 mb-2 font-bold text-xs text-[#2E8B57]">
                      <span className="w-5 h-5 rounded-full bg-emerald-100 flex items-center justify-center text-[11px]">1</span>
                      <span>Siapkan Google Spreadsheet Baru</span>
                    </div>
                    <p className="text-xs text-slate-600 leading-relaxed">
                      Buka Google Drive atau <strong>sheets.google.com</strong>, buat Spreadsheet baru dan beri judul <code>PMBM MA Raudlatut Tholibin 2026</code>.
                    </p>
                  </div>

                  {/* Langkah 2 */}
                  <div className="bg-white p-4 rounded-2xl border border-emerald-100 shadow-xs">
                    <div className="flex items-center gap-2 mb-2 font-bold text-xs text-[#2E8B57]">
                      <span className="w-5 h-5 rounded-full bg-emerald-100 flex items-center justify-center text-[11px]">2</span>
                      <span>Buka Editor Apps Script</span>
                    </div>
                    <p className="text-xs text-slate-600 leading-relaxed">
                      Di dalam Spreadsheet tersebut, klik menu <strong>Ekstensi (Extensions)</strong> &gt; pilih <strong>Apps Script</strong>. Tab editor skrip baru akan terbuka.
                    </p>
                  </div>

                  {/* Langkah 3 */}
                  <div className="bg-white p-4 rounded-2xl border border-emerald-100 shadow-xs">
                    <div className="flex items-center gap-2 mb-2 font-bold text-xs text-[#2E8B57]">
                      <span className="w-5 h-5 rounded-full bg-emerald-100 flex items-center justify-center text-[11px]">3</span>
                      <span>Tempel Kode File 1: code.gs</span>
                    </div>
                    <p className="text-xs text-slate-600 leading-relaxed">
                      Klik tab <strong>1. code.gs</strong> di atas, klik tombol <strong>Salin code.gs</strong>, lalu hapus semua teks di file <code>Code.gs</code> di editor Google dan tempelkan. Simpan (Ctrl+S).
                    </p>
                  </div>

                  {/* Langkah 4 */}
                  <div className="bg-white p-4 rounded-2xl border border-emerald-100 shadow-xs">
                    <div className="flex items-center gap-2 mb-2 font-bold text-xs text-[#2E8B57]">
                      <span className="w-5 h-5 rounded-full bg-emerald-100 flex items-center justify-center text-[11px]">4</span>
                      <span>Buat File 2: index.html</span>
                    </div>
                    <p className="text-xs text-slate-600 leading-relaxed">
                      Di panel sebelah kiri editor Apps Script samping tulisan File, klik ikon <strong>+</strong> &gt; pilih <strong>HTML</strong> &gt; ketik nama <code>index</code> (tanpa .html). Lalu salin & tempel kode dari tab <strong>2. index.html</strong>. Simpan.
                    </p>
                  </div>

                  {/* Langkah 5 */}
                  <div className="bg-white p-4 rounded-2xl border border-emerald-100 shadow-xs">
                    <div className="flex items-center gap-2 mb-2 font-bold text-xs text-[#2E8B57]">
                      <span className="w-5 h-5 rounded-full bg-emerald-100 flex items-center justify-center text-[11px]">5</span>
                      <span>Deploy sebagai Web App (Aplikasi Web)</span>
                    </div>
                    <p className="text-xs text-slate-600 leading-relaxed">
                      Klik tombol biru <strong>Deploy (Terapkan)</strong> di kanan atas &gt; <strong>New deployment</strong> &gt; klik ikon gerigi &gt; pilih <strong>Web app</strong>. Atur <em>Who has access</em> ke <strong>Anyone (Siapa saja)</strong> &gt; klik <strong>Deploy</strong>.
                    </p>
                  </div>

                  {/* Langkah 6 */}
                  <div className="bg-white p-4 rounded-2xl border border-emerald-100 shadow-xs">
                    <div className="flex items-center gap-2 mb-2 font-bold text-xs text-[#2E8B57]">
                      <span className="w-5 h-5 rounded-full bg-emerald-100 flex items-center justify-center text-[11px]">6</span>
                      <span>Otorisasi Izin & Dapatkan Link</span>
                    </div>
                    <p className="text-xs text-slate-600 leading-relaxed">
                      Saat diminta izin, klik <em>Authorize access</em> &gt; pilih email Anda &gt; klik <em>Advanced (Lanjutan)</em> &gt; klik <em>Go to PMBM (unsafe)</em> &gt; klik <em>Allow (Izinkan)</em>. Salin URL link web yang muncul untuk disebarkan!
                    </p>
                  </div>
                </div>

                <div className="mt-4 p-3 bg-amber-50 border border-amber-200 rounded-xl text-xs text-amber-900 leading-relaxed">
                  💡 <strong>Catatan Otomatis:</strong> Folder Drive bernama <code>PMBM</code> dan sheet bernama <code>Sheet1</code> lengkap dengan header hijau emerald akan otomatis terbuat saat formulir pertama kali dijalankan.
                </div>
              </div>
            </div>
          </div>
        )}

        {/* =============================================================== */}
        {/* VIEW 3: SIMULASI DATABASE SPREADSHEET (Sheet1) & EXCEL EXPORT */}
        {/* =============================================================== */}
        {activeTab === 'database' && (
          <div className="space-y-6">
            <div className="bg-white/95 backdrop-blur-xl border border-white/40 rounded-3xl p-4 sm:p-8 shadow-2xl">
              {/* Header Tab */}
              <div className="flex flex-col lg:flex-row items-start lg:items-center justify-between gap-4 pb-6 border-b border-slate-200">
                <div>
                  <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-100 text-emerald-800 text-xs font-bold uppercase tracking-wider mb-2">
                    <Database className="w-3.5 h-3.5" />
                    Database Pendaftar & Sinkronisasi Spreadsheet
                  </div>
                  <h2 className="text-xl sm:text-2xl font-extrabold text-slate-900">
                    Rekapitulasi Data Pendaftar PMBM (Sheet1)
                  </h2>
                  <p className="text-slate-600 text-xs sm:text-sm mt-1">
                    Kelola dan unduh seluruh data formulir pendaftar dalam format Microsoft Excel (.csv / .xlsx) serta sinkronkan dengan Google Spreadsheet.
                  </p>
                </div>

                {/* Primary Action Buttons */}
                <div className="flex flex-wrap items-center gap-2 w-full lg:w-auto">
                  <button
                    type="button"
                    onClick={handleExportExcel}
                    className="flex-1 sm:flex-initial inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-bold shadow-md hover:shadow-lg transition-all"
                    title="Unduh seluruh baris data pendaftar ke file Excel (.csv UTF-8)"
                  >
                    <FileSpreadsheet className="w-4 h-4 text-emerald-200" />
                    <span>Unduh Excel (.csv)</span>
                  </button>

                  <button
                    type="button"
                    onClick={handleCopyForExcel}
                    className="flex-1 sm:flex-initial inline-flex items-center justify-center gap-1.5 px-3.5 py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold transition-all border border-slate-300"
                    title="Salin semua kolom untuk langsung di-paste di Microsoft Excel atau Google Sheets"
                  >
                    <Copy className="w-4 h-4 text-slate-500" />
                    <span>Salin Format Excel</span>
                  </button>

                  <button
                    type="button"
                    onClick={handleSyncWithSpreadsheet}
                    disabled={isSyncing}
                    className="flex-1 sm:flex-initial inline-flex items-center justify-center gap-1.5 px-3.5 py-2.5 rounded-xl bg-[#2E8B57] hover:bg-[#257347] text-white text-xs font-bold shadow-sm transition-all disabled:opacity-50"
                    title="Sinkronkan data dengan Google Spreadsheet / Apps Script Web App"
                  >
                    <RefreshCw className={`w-4 h-4 ${isSyncing ? 'animate-spin' : ''}`} />
                    <span>{isSyncing ? 'Menyinkronkan...' : 'Sinkronkan Sheet'}</span>
                  </button>

                  {schoolConfig.spreadsheetUrl && (
                    <a
                      href={schoolConfig.spreadsheetUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center justify-center gap-1.5 px-3.5 py-2.5 rounded-xl bg-teal-50 hover:bg-teal-100 text-teal-800 text-xs font-bold border border-teal-200 transition-all"
                    >
                      <ExternalLink className="w-4 h-4" />
                      <span>Buka Sheet</span>
                    </a>
                  )}

                  <button
                    type="button"
                    onClick={() => setActiveTab('form')}
                    className="inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-xl bg-amber-500 hover:bg-amber-600 text-white text-xs font-bold shadow-sm"
                  >
                    <span>+ Tambah Baru</span>
                  </button>
                </div>
              </div>

              {/* Sync Status Banner if active */}
              {syncFeedback && (
                <div className="mt-4 p-3 bg-emerald-50 border border-emerald-200 rounded-xl text-xs text-emerald-800 flex items-center gap-2 animate-in fade-in duration-200">
                  <RefreshCw className="w-4 h-4 animate-spin text-emerald-600 shrink-0" />
                  <span>{syncFeedback}</span>
                </div>
              )}

              {/* Search Bar & Summary Stats Bar */}
              <div className="mt-6 flex flex-col md:flex-row items-stretch md:items-center justify-between gap-4">
                {/* Search Box */}
                <div className="relative flex-1 max-w-md">
                  <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    value={dbSearch}
                    onChange={(e) => setDbSearch(e.target.value)}
                    placeholder="Cari nama, NISN, no. reg, sekolah, atau orang tua..."
                    className="w-full pl-10 pr-9 py-2 rounded-xl border border-slate-300 text-xs focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-600 outline-none transition-all"
                  />
                  {dbSearch && (
                    <button
                      type="button"
                      onClick={() => setDbSearch('')}
                      className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 p-1"
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>

                {/* Counters */}
                <div className="flex flex-wrap items-center gap-2 text-xs">
                  <span className="px-3 py-1.5 rounded-lg bg-slate-100 text-slate-700 font-semibold border border-slate-200">
                    Total: <strong className="text-slate-900">{registeredRows.length}</strong>
                  </span>
                  <span className="px-3 py-1.5 rounded-lg bg-blue-50 text-blue-700 font-semibold border border-blue-200">
                    Laki-laki: <strong>{registeredRows.filter((r) => r.jenisKelamin === 'Laki-laki').length}</strong>
                  </span>
                  <span className="px-3 py-1.5 rounded-lg bg-pink-50 text-pink-700 font-semibold border border-pink-200">
                    Perempuan: <strong>{registeredRows.filter((r) => r.jenisKelamin !== 'Laki-laki').length}</strong>
                  </span>
                </div>
              </div>

              {/* Data Display: Table for Tablets/Desktops & Card List for Mobile Phones */}
              {(() => {
                const filteredRows = registeredRows.filter((r) => {
                  if (!dbSearch.trim()) return true;
                  const q = dbSearch.toLowerCase();
                  return (
                    r.namaLengkap?.toLowerCase().includes(q) ||
                    r.nisn?.toLowerCase().includes(q) ||
                    r.noRegistrasi?.toLowerCase().includes(q) ||
                    r.sekolahAsal?.toLowerCase().includes(q) ||
                    r.namaAyah?.toLowerCase().includes(q) ||
                    r.namaIbu?.toLowerCase().includes(q)
                  );
                });

                if (filteredRows.length === 0) {
                  return (
                    <div className="mt-6 p-8 text-center bg-slate-50 border border-dashed border-slate-300 rounded-2xl">
                      <Database className="w-10 h-10 text-slate-300 mx-auto mb-2" />
                      <p className="text-sm font-bold text-slate-600">Tidak ada data pendaftar yang cocok.</p>
                      <p className="text-xs text-slate-400 mt-1">
                        {dbSearch ? 'Coba gunakan kata kunci pencarian lain.' : 'Belum ada data pendaftar masuk.'}
                      </p>
                    </div>
                  );
                }

                return (
                  <>
                    {/* 1. MOBILE CARD VIEW (Optimized for Android / Smartphones) */}
                    <div className="mt-6 space-y-3 md:hidden">
                      {filteredRows.map((row, idx) => (
                        <div
                          key={idx}
                          className="bg-white border border-slate-200 rounded-2xl p-4 shadow-xs space-y-3 hover:border-emerald-300 transition-colors"
                        >
                          <div className="flex items-center justify-between gap-2 border-b border-slate-100 pb-2.5">
                            <span className="px-2.5 py-1 rounded-md bg-emerald-50 text-[#2E8B57] font-bold font-mono text-xs">
                              {row.noRegistrasi}
                            </span>
                            <span className="text-[11px] font-mono text-slate-400">{row.timestamp}</span>
                          </div>

                          <div>
                            <div className="flex items-center gap-2">
                              <h3 className="font-bold text-slate-900 text-sm">{row.namaLengkap}</h3>
                              <span
                                className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                                  row.jenisKelamin === 'Laki-laki'
                                    ? 'bg-blue-100 text-blue-800'
                                    : 'bg-pink-100 text-pink-800'
                                }`}
                              >
                                {row.jenisKelamin === 'Laki-laki' ? 'L' : 'P'}
                              </span>
                            </div>
                            <div className="text-xs text-slate-500 font-mono mt-0.5">NISN: {row.nisn}</div>
                          </div>

                          <div className="grid grid-cols-2 gap-2 text-[11px] bg-slate-50 p-2.5 rounded-xl border border-slate-100">
                            <div>
                              <span className="text-slate-400 block text-[10px]">Asal Sekolah:</span>
                              <span className="font-semibold text-slate-700 line-clamp-1">{row.sekolahAsal}</span>
                            </div>
                            <div>
                              <span className="text-slate-400 block text-[10px]">Orang Tua:</span>
                              <span className="font-semibold text-slate-700 line-clamp-1">
                                {row.namaAyah} / {row.namaIbu}
                              </span>
                            </div>
                          </div>

                          <button
                            type="button"
                            onClick={() => generateRegistrationPDF(row, schoolConfig)}
                            className="w-full inline-flex items-center justify-center gap-1.5 py-2 px-3 rounded-xl bg-emerald-50 hover:bg-emerald-100 text-[#2E8B57] font-bold text-xs border border-emerald-200 transition-colors"
                          >
                            <Download className="w-3.5 h-3.5" />
                            <span>Unduh Bukti PDF Resmi</span>
                          </button>
                        </div>
                      ))}
                    </div>

                    {/* 2. TABLE VIEW (Optimized for Tablets, Laptops & Desktops) */}
                    <div className="hidden md:block overflow-x-auto mt-6 border border-slate-200 rounded-2xl">
                      <table className="w-full text-left text-xs border-collapse">
                        <thead>
                          <tr className="bg-[#2E8B57] text-white font-bold text-center">
                            <th className="p-3 border-r border-emerald-600 whitespace-nowrap">Timestamp</th>
                            <th className="p-3 border-r border-emerald-600 whitespace-nowrap">No. Registrasi</th>
                            <th className="p-3 border-r border-emerald-600 whitespace-nowrap">NISN</th>
                            <th className="p-3 border-r border-emerald-600 whitespace-nowrap">Nama Lengkap</th>
                            <th className="p-3 border-r border-emerald-600 whitespace-nowrap">L/P</th>
                            <th className="p-3 border-r border-emerald-600 whitespace-nowrap">Sekolah Asal</th>
                            <th className="p-3 border-r border-emerald-600 whitespace-nowrap">Nama Ayah</th>
                            <th className="p-3 border-r border-emerald-600 whitespace-nowrap">Nama Ibu Kandung</th>
                            <th className="p-3 whitespace-nowrap">Aksi Bukti</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-200">
                          {filteredRows.map((row, idx) => (
                            <tr key={idx} className="hover:bg-slate-50 transition-colors">
                              <td className="p-3 font-mono text-slate-500 whitespace-nowrap">{row.timestamp}</td>
                              <td className="p-3 font-bold text-[#2E8B57] whitespace-nowrap">{row.noRegistrasi}</td>
                              <td className="p-3 font-mono text-slate-700 whitespace-nowrap">{row.nisn}</td>
                              <td className="p-3 font-semibold text-slate-900 whitespace-nowrap">{row.namaLengkap}</td>
                              <td className="p-3 text-center whitespace-nowrap">
                                <span
                                  className={`inline-block px-2 py-0.5 rounded text-[11px] font-bold ${
                                    row.jenisKelamin === 'Laki-laki'
                                      ? 'bg-blue-100 text-blue-800'
                                      : 'bg-pink-100 text-pink-800'
                                  }`}
                                >
                                  {row.jenisKelamin === 'Laki-laki' ? 'L' : 'P'}
                                </span>
                              </td>
                              <td className="p-3 text-slate-700 whitespace-nowrap">{row.sekolahAsal}</td>
                              <td className="p-3 text-slate-700 whitespace-nowrap">{row.namaAyah}</td>
                              <td className="p-3 text-slate-700 whitespace-nowrap">{row.namaIbu}</td>
                              <td className="p-3 text-center whitespace-nowrap">
                                <button
                                  type="button"
                                  onClick={() => generateRegistrationPDF(row, schoolConfig)}
                                  className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-emerald-50 text-emerald-700 hover:bg-emerald-100 font-bold text-[11px] transition-colors"
                                  title="Unduh Kartu Bukti Pendaftaran PDF Resmi"
                                >
                                  <Download className="w-3 h-3" />
                                  <span>PDF</span>
                                </button>
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </>
                );
              })()}
            </div>
          </div>
        )}
      </main>

      {/* ================================================================= */}
      {/* MODAL KONFIRMASI SEBELUM KIRIM */}
      {/* ================================================================= */}
      {isConfirmOpen && (
        <div className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-lg w-full overflow-hidden shadow-2xl animate-in fade-in zoom-in-95 duration-150">
            <div className="bg-gradient-to-r from-emerald-50 to-teal-50 border-b border-emerald-100 p-5 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <AlertCircle className="w-5 h-5 text-[#2E8B57]" />
                <h4 className="font-extrabold text-base text-[#2E8B57]">Konfirmasi Data PMBM Sebelum Kirim</h4>
              </div>
              <button
                onClick={() => setIsConfirmOpen(false)}
                className="text-slate-400 hover:text-slate-600 p-1"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-6 text-sm text-slate-700 space-y-3 max-h-[70vh] overflow-y-auto">
              <p className="text-xs text-slate-500 mb-2">
                Mohon periksa kembali data calon murid sebelum dikirimkan secara resmi ke panitia PMBM:
              </p>

              <div className="divide-y divide-slate-100 text-xs">
                <div className="py-2 flex justify-between">
                  <span className="text-slate-500">Nomor Registrasi:</span>
                  <span className="font-bold text-[#2E8B57]">{noRegistrasi}</span>
                </div>
                <div className="py-2 flex justify-between">
                  <span className="text-slate-500">Nama Murid:</span>
                  <span className="font-bold text-slate-900">{namaLengkap}</span>
                </div>
                <div className="py-2 flex justify-between">
                  <span className="text-slate-500">NISN:</span>
                  <span className="font-mono text-slate-800">{nisn}</span>
                </div>
                <div className="py-2 flex justify-between">
                  <span className="text-slate-500">Jenis Kelamin:</span>
                  <span className="font-medium text-slate-800">{jenisKelamin}</span>
                </div>
                <div className="py-2 flex justify-between">
                  <span className="text-slate-500">TTL:</span>
                  <span className="font-medium text-slate-800">
                    {tempatLahir}, {tanggalLahir}
                  </span>
                </div>
                <div className="py-2 flex justify-between">
                  <span className="text-slate-500">Asal Sekolah:</span>
                  <span className="font-medium text-slate-800">{sekolahAsal}</span>
                </div>
                <div className="py-2 flex justify-between">
                  <span className="text-slate-500">Nama Ayah:</span>
                  <span className="font-medium text-slate-800">{namaAyah}</span>
                </div>
                <div className="py-2 flex justify-between">
                  <span className="text-slate-500">Nama Ibu Kandung:</span>
                  <span className="font-medium text-slate-800">{namaIbu}</span>
                </div>
                <div className="py-2 flex justify-between">
                  <span className="text-slate-500">Lampiran Pasfoto:</span>
                  <span className="font-medium text-emerald-700">
                    {fotoBase64 ? '✓ Dilampirkan' : 'Belum dilampirkan'}
                  </span>
                </div>
              </div>
            </div>

            <div className="bg-slate-50 border-t border-slate-200 p-4 flex gap-3">
              <button
                type="button"
                onClick={() => setIsConfirmOpen(false)}
                className="flex-1 py-3 px-4 rounded-xl border border-slate-300 font-bold text-sm text-slate-700 hover:bg-slate-100 transition-colors"
              >
                Periksa Ulang
              </button>
              <button
                type="button"
                onClick={handleExecuteSubmit}
                className="flex-1.5 py-3 px-4 rounded-xl bg-gradient-to-r from-[#2E8B57] to-[#3CB371] hover:from-[#267347] hover:to-[#2e8b57] text-white font-bold text-sm shadow-md transition-all"
              >
                YA, KIRIM DATA
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ================================================================= */}
      {/* LOADING OVERLAY SAAT SUBMIT (ANTI DOUBLE SUBMIT) */}
      {/* ================================================================= */}
      {isLoading && (
        <div className="fixed inset-0 z-50 bg-[#081810]/85 backdrop-blur-md flex flex-col items-center justify-center p-6 text-center">
          <div className="w-14 h-14 border-4 border-white/20 border-t-emerald-400 rounded-full animate-spin mb-4" />
          <h3 className="text-xl font-extrabold text-emerald-300 mb-1">Sedang Menyimpan Data PMBM...</h3>
          <p className="text-sm text-emerald-100/80 max-w-sm">
            Mohon tunggu sebentar, sistem sedang mencatat data pendaftaran dan menyiapkan Bukti Pendaftaran PDF resmi.
          </p>
        </div>
      )}

      {/* ================================================================= */}
      {/* MODAL BROSUR PMBM (HALAMAN 1 & 2 DUKUNGAN LENGKAP ZOOM & DOWNLOAD) */}
      {/* ================================================================= */}
      {isBrosurOpen && (
        <div
          className="fixed inset-0 z-50 bg-black/90 backdrop-blur-md flex items-center justify-center p-2 sm:p-4"
          onClick={() => {
            setIsBrosurOpen(false);
            setBrosurZoom(1);
          }}
        >
          <div
            className="bg-white rounded-3xl max-w-4xl w-full max-h-[94vh] overflow-hidden flex flex-col shadow-2xl animate-in fade-in zoom-in-95 duration-150"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Header Modal */}
            <div className="p-4 border-b border-slate-200 flex items-center justify-between bg-emerald-50">
              <div className="flex items-center gap-2">
                <BookOpen className="w-5 h-5 text-[#2E8B57]" />
                <h3 className="font-extrabold text-[#2E8B57] text-sm sm:text-base">
                  Brosur Informasi PMBM {schoolConfig.namaMadrasah}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => {
                  setIsBrosurOpen(false);
                  setBrosurZoom(1);
                }}
                className="text-slate-400 hover:text-slate-700 p-1 rounded-lg hover:bg-slate-200 transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Brosur Controls Toolbar */}
            <div className="bg-slate-100 px-3 sm:px-4 py-2 border-b border-slate-200 flex flex-wrap items-center justify-between gap-2">
              {/* Page Switcher */}
              <div className="flex items-center gap-1.5 bg-slate-200/70 p-1 rounded-xl">
                <button
                  type="button"
                  onClick={() => {
                    setActiveBrosurPage(1);
                    setBrosurZoom(1);
                  }}
                  className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all ${
                    activeBrosurPage === 1 ? 'bg-[#2E8B57] text-white shadow-xs' : 'text-slate-700 hover:bg-white/60'
                  }`}
                >
                  Brosur Halaman 1
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setActiveBrosurPage(2);
                    setBrosurZoom(1);
                  }}
                  className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all ${
                    activeBrosurPage === 2 ? 'bg-[#2E8B57] text-white shadow-xs' : 'text-slate-700 hover:bg-white/60'
                  }`}
                >
                  Brosur Halaman 2
                </button>
              </div>

              {/* Zoom & Download Tools */}
              <div className="flex items-center gap-1.5">
                {/* Zoom Out */}
                <button
                  type="button"
                  onClick={() => setBrosurZoom((z) => Math.max(0.5, Number((z - 0.25).toFixed(2))))}
                  className="p-1.5 bg-white hover:bg-slate-50 border border-slate-300 rounded-lg text-slate-700 hover:text-slate-900 transition-colors shadow-xs"
                  title="Perkecil Brosur"
                >
                  <ZoomOut className="w-4 h-4" />
                </button>

                {/* Zoom Display */}
                <span className="font-mono text-xs font-bold text-slate-700 px-2 py-1 bg-white border border-slate-200 rounded-lg min-w-[52px] text-center">
                  {Math.round(brosurZoom * 100)}%
                </span>

                {/* Zoom In */}
                <button
                  type="button"
                  onClick={() => setBrosurZoom((z) => Math.min(3, Number((z + 0.25).toFixed(2))))}
                  className="p-1.5 bg-white hover:bg-slate-50 border border-slate-300 rounded-lg text-slate-700 hover:text-slate-900 transition-colors shadow-xs"
                  title="Perbesar Brosur"
                >
                  <ZoomIn className="w-4 h-4" />
                </button>

                {/* Reset Zoom */}
                {brosurZoom !== 1 && (
                  <button
                    type="button"
                    onClick={() => setBrosurZoom(1)}
                    className="p-1.5 bg-slate-200 hover:bg-slate-300 rounded-lg text-slate-700 text-xs font-bold transition-colors"
                    title="Reset Ukuran Normal"
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                  </button>
                )}

                {/* Open Raw / Full Image */}
                <a
                  href={activeBrosurPage === 1 ? schoolConfig.brosur1Url : schoolConfig.brosur2Url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="p-1.5 bg-white hover:bg-slate-50 border border-slate-300 rounded-lg text-slate-700 hover:text-slate-900 transition-colors shadow-xs"
                  title="Buka Gambar Resolusi Asli di Tab Baru"
                >
                  <ExternalLink className="w-4 h-4" />
                </a>

                {/* Admin Mode Shortcut */}
                {isAdminLoggedIn && (
                  <button
                    type="button"
                    onClick={() => {
                      setIsBrosurOpen(false);
                      setIsEditDrawerOpen(true);
                    }}
                    className="text-xs text-amber-700 bg-amber-50 hover:bg-amber-100 px-2.5 py-1.5 rounded-lg border border-amber-200 font-semibold flex items-center gap-1 transition-colors"
                  >
                    <Edit3 className="w-3 h-3" />
                    <span>Ubah URL Brosur</span>
                  </button>
                )}
              </div>
            </div>

            {/* Brosur Viewport Container (Smooth Scroll & Pan when Zoomed) */}
            <div className="p-4 overflow-auto text-center bg-slate-950 flex-1 flex flex-col items-center justify-center min-h-[300px] max-h-[66vh]">
              <div className="max-w-full flex items-center justify-center transition-transform duration-150">
                <img
                  src={activeBrosurPage === 1 ? schoolConfig.brosur1Url : schoolConfig.brosur2Url}
                  alt={`Brosur PMBM Halaman ${activeBrosurPage}`}
                  style={{
                    transform: `scale(${brosurZoom})`,
                    transformOrigin: 'center center',
                    transition: 'transform 0.15s ease-out',
                  }}
                  className="max-w-full h-auto rounded-xl shadow-2xl object-contain max-h-[60vh] cursor-zoom-in"
                  onClick={() => setBrosurZoom((z) => (z < 2 ? Number((z + 0.5).toFixed(2)) : 1))}
                  title="Klik gambar untuk memperbesar"
                />
              </div>
              <p className="text-[11px] text-slate-400 mt-2">
                💡 Sentuh/klik gambar untuk memperbesar, atau geser (scroll) jika sudah diperbesar.
              </p>
            </div>

            {/* Footer Modal */}
            <div className="p-3 sm:p-4 bg-slate-50 border-t border-slate-200 flex flex-wrap justify-between items-center gap-2">
              <span className="text-xs text-slate-500 font-medium">
                MA Raudlatut Tholibin Pakis Tayu Pati &bull; Halaman {activeBrosurPage} dari 2
              </span>
              <div className="flex items-center gap-2">
                <a
                  href={activeBrosurPage === 1 ? schoolConfig.brosur1Url : schoolConfig.brosur2Url}
                  download={`Brosur_PMBM_Hal_${activeBrosurPage}.jpg`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs inline-flex items-center gap-1.5 shadow-sm transition-colors"
                >
                  <Download className="w-3.5 h-3.5" />
                  <span>Unduh Brosur</span>
                </a>
                <button
                  type="button"
                  onClick={() => {
                    setIsBrosurOpen(false);
                    setBrosurZoom(1);
                  }}
                  className="px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-900 text-white font-bold text-xs transition-colors"
                >
                  Tutup
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ================================================================= */}
      {/* MODAL LOGIN ADMIN / MODE EDIT */}
      {/* ================================================================= */}
      {isAdminModalOpen && (
        <div
          className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4"
          onClick={() => setIsAdminModalOpen(false)}
        >
          <div
            className="bg-white rounded-3xl max-w-sm w-full overflow-hidden shadow-2xl p-6"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2">
                <div className="w-9 h-9 rounded-xl bg-amber-100 text-amber-900 flex items-center justify-center font-bold">
                  <Lock className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="font-extrabold text-base text-slate-900">Masuk Mode Edit</h3>
                  <p className="text-xs text-slate-500">Akses khusus admin/panitia madrasah</p>
                </div>
              </div>
              <button onClick={() => setIsAdminModalOpen(false)} className="text-slate-400 hover:text-slate-600">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleAdminLogin} className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1 uppercase tracking-wider">
                  Username
                </label>
                <input
                  type="text"
                  required
                  value={adminUsername}
                  onChange={(e) => setAdminUsername(e.target.value)}
                  placeholder="Masukkan username"
                  className="w-full h-11 px-3.5 rounded-xl border border-slate-300 focus:border-[#2E8B57] focus:ring-2 focus:ring-emerald-100 outline-none text-sm"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1 uppercase tracking-wider">
                  Password
                </label>
                <input
                  type="password"
                  required
                  value={adminPassword}
                  onChange={(e) => setAdminPassword(e.target.value)}
                  placeholder="Masukkan password"
                  className="w-full h-11 px-3.5 rounded-xl border border-slate-300 focus:border-[#2E8B57] focus:ring-2 focus:ring-emerald-100 outline-none text-sm"
                />
              </div>

              {adminError && (
                <div className="p-2.5 bg-red-50 border border-red-200 rounded-xl text-xs text-red-600 font-medium">
                  {adminError}
                </div>
              )}

              <button
                type="submit"
                className="w-full h-11 rounded-xl bg-[#2E8B57] hover:bg-[#257347] text-white font-bold text-sm shadow-md transition-all flex items-center justify-center gap-2"
              >
                <Unlock className="w-4 h-4" />
                <span>Masuk ke Mode Edit</span>
              </button>
            </form>
          </div>
        </div>
      )}

      {/* ================================================================= */}
      {/* DRAWER / MODAL PENGATURAN KONTEN MADRASAH (MODE EDIT) */}
      {/* ================================================================= */}
      {isEditDrawerOpen && (
        <div
          className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4"
          onClick={() => setIsEditDrawerOpen(false)}
        >
          <div
            className="bg-white rounded-3xl max-w-xl w-full max-h-[92vh] overflow-hidden flex flex-col shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="p-5 border-b border-slate-200 bg-amber-50 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Settings className="w-5 h-5 text-amber-900" />
                <h3 className="font-extrabold text-base text-amber-950">
                  Pengaturan Konten & Identitas Madrasah
                </h3>
              </div>
              <button onClick={() => setIsEditDrawerOpen(false)} className="text-slate-400 hover:text-slate-600">
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-6 overflow-y-auto space-y-4 text-xs">
              <div>
                <label className="block font-bold text-slate-700 mb-1">Tagline Atas</label>
                <input
                  type="text"
                  value={draftConfig.tagline}
                  onChange={(e) => setDraftConfig({ ...draftConfig, tagline: e.target.value })}
                  className="w-full h-10 px-3 rounded-lg border border-slate-300 text-xs outline-none focus:border-emerald-600"
                />
              </div>

              <div>
                <label className="block font-bold text-slate-700 mb-1">Judul Utama Pendaftaran</label>
                <input
                  type="text"
                  value={draftConfig.judulUtama}
                  onChange={(e) => setDraftConfig({ ...draftConfig, judulUtama: e.target.value })}
                  className="w-full h-10 px-3 rounded-lg border border-slate-300 text-xs outline-none focus:border-emerald-600"
                />
              </div>

              <div>
                <label className="block font-bold text-slate-700 mb-1">Nama Madrasah / Sekolah</label>
                <input
                  type="text"
                  value={draftConfig.namaMadrasah}
                  onChange={(e) => setDraftConfig({ ...draftConfig, namaMadrasah: e.target.value })}
                  className="w-full h-10 px-3 rounded-lg border border-slate-300 text-xs outline-none focus:border-emerald-600"
                />
              </div>

              <div>
                <label className="block font-bold text-slate-700 mb-1">Alamat Lengkap Madrasah</label>
                <input
                  type="text"
                  value={draftConfig.alamatMadrasah}
                  onChange={(e) => setDraftConfig({ ...draftConfig, alamatMadrasah: e.target.value })}
                  className="w-full h-10 px-3 rounded-lg border border-slate-300 text-xs outline-none focus:border-emerald-600"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold text-slate-700 mb-1">Email / Kontak</label>
                  <input
                    type="text"
                    value={draftConfig.emailKontak}
                    onChange={(e) => setDraftConfig({ ...draftConfig, emailKontak: e.target.value })}
                    className="w-full h-10 px-3 rounded-lg border border-slate-300 text-xs outline-none focus:border-emerald-600"
                  />
                </div>
                <div>
                  <label className="block font-bold text-slate-700 mb-1">Prefix Nomor Registrasi</label>
                  <input
                    type="text"
                    value={draftConfig.prefixReg}
                    onChange={(e) => setDraftConfig({ ...draftConfig, prefixReg: e.target.value })}
                    className="w-full h-10 px-3 rounded-lg border border-slate-300 text-xs outline-none focus:border-emerald-600"
                  />
                </div>
              </div>

              <div className="pt-2 border-t border-slate-200">
                <h4 className="font-bold text-slate-800 mb-2 flex items-center gap-1.5">
                  <ImageIcon className="w-3.5 h-3.5 text-emerald-700" />
                  URL Gambar & Media
                </h4>

                <div className="space-y-3">
                  <div>
                    <label className="block text-[11px] font-semibold text-slate-600 mb-1">URL Logo Madrasah</label>
                    <input
                      type="text"
                      value={draftConfig.logoUrl}
                      onChange={(e) => setDraftConfig({ ...draftConfig, logoUrl: e.target.value })}
                      className="w-full h-9 px-3 rounded-lg border border-slate-300 text-xs outline-none focus:border-emerald-600"
                    />
                  </div>

                  <div>
                    <label className="block text-[11px] font-semibold text-slate-600 mb-1">URL Latar Belakang (Background)</label>
                    <input
                      type="text"
                      value={draftConfig.backgroundUrl}
                      onChange={(e) => setDraftConfig({ ...draftConfig, backgroundUrl: e.target.value })}
                      className="w-full h-9 px-3 rounded-lg border border-slate-300 text-xs outline-none focus:border-emerald-600"
                    />
                  </div>

                  <div>
                    <label className="block text-[11px] font-semibold text-slate-600 mb-1">URL Brosur Halaman 1</label>
                    <input
                      type="text"
                      value={draftConfig.brosur1Url}
                      onChange={(e) => setDraftConfig({ ...draftConfig, brosur1Url: e.target.value })}
                      className="w-full h-9 px-3 rounded-lg border border-slate-300 text-xs outline-none focus:border-emerald-600"
                    />
                  </div>

                  <div>
                    <label className="block text-[11px] font-semibold text-slate-600 mb-1">URL Brosur Halaman 2</label>
                    <input
                      type="text"
                      value={draftConfig.brosur2Url}
                      onChange={(e) => setDraftConfig({ ...draftConfig, brosur2Url: e.target.value })}
                      className="w-full h-9 px-3 rounded-lg border border-slate-300 text-xs outline-none focus:border-emerald-600"
                    />
                  </div>
                </div>
              </div>

              {/* INTEGRASI GOOGLE SPREADSHEET & APPS SCRIPT */}
              <div className="pt-2 border-t border-slate-200">
                <h4 className="font-bold text-slate-800 mb-2 flex items-center gap-1.5">
                  <FileSpreadsheet className="w-3.5 h-3.5 text-emerald-700" />
                  Integrasi Google Spreadsheet & Apps Script
                </h4>

                <div className="space-y-3">
                  <div>
                    <label className="block text-[11px] font-semibold text-slate-600 mb-1">
                      URL Web App Google Apps Script (Exec)
                    </label>
                    <input
                      type="text"
                      value={draftConfig.gasWebAppUrl || ''}
                      onChange={(e) => setDraftConfig({ ...draftConfig, gasWebAppUrl: e.target.value })}
                      placeholder="https://script.google.com/macros/s/.../exec"
                      className="w-full h-9 px-3 rounded-lg border border-slate-300 text-xs outline-none focus:border-emerald-600 font-mono"
                    />
                    <p className="text-[10px] text-slate-400 mt-1">
                      Dapatkan URL ini setelah klik <strong>Deploy &gt; New deployment &gt; Web app (Anyone)</strong> di Apps Script.
                    </p>
                  </div>

                  <div>
                    <label className="block text-[11px] font-semibold text-slate-600 mb-1">
                      URL Google Spreadsheet Pendaftar (Sheet1)
                    </label>
                    <input
                      type="text"
                      value={draftConfig.spreadsheetUrl || ''}
                      onChange={(e) => setDraftConfig({ ...draftConfig, spreadsheetUrl: e.target.value })}
                      placeholder="https://docs.google.com/spreadsheets/d/.../edit"
                      className="w-full h-9 px-3 rounded-lg border border-slate-300 text-xs outline-none focus:border-emerald-600 font-mono"
                    />
                    <p className="text-[10px] text-slate-400 mt-1">
                      Link file Google Sheets Anda. Tombol &quot;Buka Sheet&quot; dan &quot;Unduh Rekap&quot; akan langsung terhubung ke spreadsheet ini.
                    </p>
                  </div>

                  {draftConfig.gasWebAppUrl && (
                    <div className="p-2.5 bg-emerald-50 border border-emerald-200 rounded-xl flex items-center justify-between">
                      <span className="text-[11px] text-emerald-800 font-medium">Sinkronisasi otomatis aktif saat form dikirim</span>
                      <button
                        type="button"
                        onClick={handleSyncWithSpreadsheet}
                        className="px-2.5 py-1 rounded-lg bg-[#2E8B57] text-white text-[11px] font-bold hover:bg-[#257347] transition-colors"
                      >
                        Uji Sinkronisasi Sekarang
                      </button>
                    </div>
                  )}
                </div>
              </div>
            </div>

            <div className="p-4 bg-slate-50 border-t border-slate-200 flex justify-between items-center gap-2">
              <button
                type="button"
                onClick={handleResetDefaultConfig}
                className="px-3 py-2 text-xs font-semibold text-red-600 hover:bg-red-50 rounded-lg transition-colors flex items-center gap-1"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>Reset Bawaan</span>
              </button>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setIsEditDrawerOpen(false)}
                  className="px-4 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-200 rounded-lg"
                >
                  Batal
                </button>
                <button
                  type="button"
                  onClick={handleSaveConfig}
                  className="px-5 py-2 text-xs font-bold text-white bg-[#2E8B57] hover:bg-[#257347] rounded-lg shadow-md flex items-center gap-1.5"
                >
                  <Save className="w-3.5 h-3.5" />
                  <span>Simpan Perubahan</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ================================================================= */}
      {/* MODAL SOLUSI LAYAR BLANK PUTIH APPS SCRIPT */}
      {/* ================================================================= */}
      {isTroubleshootOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md animate-in fade-in duration-200"
          onClick={() => setIsTroubleshootOpen(false)}
        >
          <div
            className="bg-white rounded-3xl max-w-2xl w-full max-h-[90vh] overflow-y-auto shadow-2xl border border-emerald-300 p-6 sm:p-8"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-4 pb-4 border-b border-slate-200">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-2xl bg-amber-100 text-amber-700 flex items-center justify-center font-bold shrink-0">
                  <AlertCircle className="w-6 h-6 text-amber-600" />
                </div>
                <div>
                  <h3 className="text-lg sm:text-xl font-extrabold text-slate-900">
                    Solusi Cepat: Layar Blank Putih di Apps Script
                  </h3>
                  <p className="text-xs text-slate-500">
                    Berikut 5 penyebab layar putih kosong dan langkah mudah memperbaikinya dalam 1 menit:
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setIsTroubleshootOpen(false)}
                className="p-1.5 text-slate-400 hover:text-slate-700 rounded-lg hover:bg-slate-100"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="space-y-4 py-4 text-xs sm:text-sm text-slate-700">
              {/* Solusi 1 */}
              <div className="p-4 rounded-2xl bg-red-50 border border-red-200">
                <div className="font-extrabold text-red-900 flex items-center gap-2 mb-1">
                  <span className="w-5 h-5 rounded-full bg-red-200 text-red-800 flex items-center justify-center text-xs">1</span>
                  Penyebab #1: Anda Menyalin File index.html yang Salah (Paling Sering Terjadi)
                </div>
                <p className="text-slate-600 leading-relaxed text-xs">
                  File <code>/index.html</code> di root proyek Vite adalah pembungkus React yang memanggil <code>src/main.tsx</code>. Karena di server Google Apps Script tidak ada file <code>main.tsx</code>, peramban menjadi putih polos tanpa konten apapun.
                </p>
                <div className="mt-2.5 p-2 bg-white rounded-xl border border-red-200 text-xs font-semibold text-emerald-800 flex flex-wrap items-center justify-between gap-2">
                  <span>✅ <strong>Solusi:</strong> Salin file frontend lengkap dari tombol di bawah:</span>
                  <button
                    type="button"
                    onClick={() => handleCopyCode(INDEX_HTML_SOURCE, 'index.html')}
                    className="px-3 py-1.5 bg-[#2E8B57] hover:bg-[#257347] text-white rounded-lg font-bold text-xs flex items-center gap-1.5 shadow-sm"
                  >
                    <Copy className="w-3.5 h-3.5" />
                    <span>{copyFeedback === 'index.html' ? 'Tersalin!' : 'Salin index.html yang Benar'}</span>
                  </button>
                </div>
              </div>

              {/* Solusi 2 */}
              <div className="p-4 rounded-2xl bg-amber-50 border border-amber-200">
                <div className="font-extrabold text-amber-900 flex items-center gap-2 mb-1">
                  <span className="w-5 h-5 rounded-full bg-amber-200 text-amber-800 flex items-center justify-center text-xs">2</span>
                  Penyebab #2: Belum Membuat File 'index' di Google Apps Script
                </div>
                <p className="text-slate-600 leading-relaxed text-xs">
                  Google Apps Script membutuhkan file HTML terpisah bernama <code>index</code> agar fungsi <code>doGet()</code> dapat menampilkannya ke pengunjung.
                </p>
                <p className="text-amber-900 font-semibold text-xs mt-1">
                  👉 <strong>Cara:</strong> Di editor Apps Script sebelah kiri samping tulisan <b>Files</b>, klik tanda <b>+</b> &gt; pilih <b>HTML</b> &gt; ketik nama <code>index</code> (tanpa .html). Lalu tempel kode index.html.
                </p>
              </div>

              {/* Solusi 3 */}
              <div className="p-4 rounded-2xl bg-blue-50 border border-blue-200">
                <div className="font-extrabold text-blue-900 flex items-center gap-2 mb-1">
                  <span className="w-5 h-5 rounded-full bg-blue-200 text-blue-800 flex items-center justify-center text-xs">3</span>
                  Penyebab #3: Konflik Multi-Akun Google di Google Chrome
                </div>
                <p className="text-slate-600 leading-relaxed text-xs">
                  Jika peramban Chrome Anda sedang login lebih dari satu akun Google (misal akun pribadi dan akun madrasah), Google Apps Script sering menampilkan layar putih kosong (<i>about:blank</i>) karena sistem otorisasi Google bingung.
                </p>
                <p className="text-blue-900 font-semibold text-xs mt-1">
                  👉 <strong>Solusi Mudah:</strong> Salin link Web App Anda, buka di <strong>Jendela Penyamaran (Incognito Window / Ctrl+Shift+N)</strong> atau di profil Chrome baru.
                </p>
              </div>

              {/* Solusi 4 */}
              <div className="p-4 rounded-2xl bg-emerald-50 border border-emerald-200">
                <div className="font-extrabold text-[#2E8B57] flex items-center gap-2 mb-1">
                  <span className="w-5 h-5 rounded-full bg-emerald-200 text-emerald-800 flex items-center justify-center text-xs">4</span>
                  Penyebab #4: Klik Tombol "Jalankan" (Run) di Editor Apps Script
                </div>
                <p className="text-slate-600 leading-relaxed text-xs">
                  Tombol "Jalankan" pada fungsi <code>doGet</code> di editor Apps Script <strong>hanya menjalankan log di belakang layar</strong>, bukan untuk membuka web.
                </p>
                <p className="text-[#2E8B57] font-semibold text-xs mt-1">
                  👉 <strong>Solusi:</strong> Klik tombol biru <strong>Deploy (Terapkan)</strong> di kanan atas &gt; pilih <strong>New deployment</strong> &gt; pilih jenis <strong>Web app</strong> &gt; Who has access: <strong>Anyone (Siapa saja)</strong> &gt; klik Deploy &gt; buka link URL Web App yang muncul.
                </p>
              </div>

              {/* Solusi 5 */}
              <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200">
                <div className="font-extrabold text-slate-800 flex items-center gap-2 mb-1">
                  <span className="w-5 h-5 rounded-full bg-slate-200 text-slate-800 flex items-center justify-center text-xs">5</span>
                  Penyebab #5: Setiap Ada Perubahan Kode, Wajib Deploy "New version"
                </div>
                <p className="text-slate-600 leading-relaxed text-xs">
                  Di Google Apps Script, jika Anda mengedit kode tapi tidak membuat versi baru saat Deploy, link web lama akan tetap memuat kode lama.
                </p>
                <p className="text-slate-800 font-semibold text-xs mt-1">
                  👉 <strong>Cara:</strong> Klik <b>Deploy</b> &gt; <b>Manage deployments</b> &gt; klik ikon <b>Pensil (Edit)</b> &gt; pada Version pilih <b>New version</b> &gt; klik <b>Deploy</b>.
                </p>
              </div>
            </div>

            <div className="pt-4 border-t border-slate-200 flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => handleCopyCode(CODE_GS_SOURCE, 'code.gs')}
                  className="px-3.5 py-2 bg-slate-800 hover:bg-slate-900 text-white rounded-xl font-bold text-xs flex items-center gap-1.5 shadow-sm"
                >
                  <Copy className="w-3.5 h-3.5" />
                  <span>{copyFeedback === 'code.gs' ? 'Tersalin!' : 'Salin 1. code.gs'}</span>
                </button>

                <button
                  type="button"
                  onClick={() => handleCopyCode(INDEX_HTML_SOURCE, 'index.html')}
                  className="px-3.5 py-2 bg-[#2E8B57] hover:bg-[#257347] text-white rounded-xl font-bold text-xs flex items-center gap-1.5 shadow-sm"
                >
                  <Copy className="w-3.5 h-3.5" />
                  <span>{copyFeedback === 'index.html' ? 'Tersalin!' : 'Salin 2. index.html'}</span>
                </button>
              </div>

              <button
                type="button"
                onClick={() => setIsTroubleshootOpen(false)}
                className="px-5 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl font-semibold text-xs"
              >
                Tutup Panduan
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ================================================================= */}
      {/* FOOTER */}
      {/* ================================================================= */}
      <footer className="text-center py-6 text-xs text-emerald-200/70">
        © 2026 {schoolConfig.namaMadrasah}. Sistem PMBM Online Modern berbasis Google Apps Script & Google Spreadsheet.
      </footer>
    </div>
  );
}
