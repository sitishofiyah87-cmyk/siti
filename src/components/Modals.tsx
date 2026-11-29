import { Check, Copy, Download, Share2, X } from 'lucide-react';
import { useState } from 'react';
import { copyShareLink, downloadStandaloneHtml } from '../utils/shareHtml';

interface ConfirmModalProps {
  open: boolean;
  title: string;
  message: string;
  onCancel: () => void;
  onConfirm: () => void;
}

export function ConfirmModal({ open, title, message, onCancel, onConfirm }: ConfirmModalProps) {
  if (!open) return null;
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/80 p-4">
      <div className="cockpit-panel rounded-2xl max-w-md w-full p-6 border-cyan-400/50 text-center">
        <div className="w-14 h-14 mx-auto mb-3 rounded-full bg-cyan-500/20 border border-cyan-400/50 flex items-center justify-center text-2xl">
          🚀
        </div>
        <h3 className="font-display text-lg font-bold text-cyan-300 mb-2">{title}</h3>
        <p className="text-sm text-slate-300 mb-6 leading-relaxed">{message}</p>
        <div className="flex gap-3 justify-center">
          <button
            type="button"
            onClick={onCancel}
            className="btn-outline-neon px-5 py-2.5 rounded-xl text-sm font-semibold whitespace-nowrap shrink-0 cursor-pointer"
          >
            Batal
          </button>
          <button
            type="button"
            onClick={onConfirm}
            className="btn-neon px-5 py-2.5 rounded-xl text-sm font-bold text-white whitespace-nowrap shrink-0 cursor-pointer"
          >
            Ya, Lanjutkan
          </button>
        </div>
      </div>
    </div>
  );
}

interface ProfileModalProps {
  open: boolean;
  onClose: () => void;
}

export function ProfileModal({ open, onClose }: ProfileModalProps) {
  if (!open) return null;
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/85 p-4">
      <div className="cockpit-panel rounded-3xl max-w-lg w-full p-6 sm:p-7 relative border-cyan-400/50">
        <button
          type="button"
          onClick={onClose}
          className="absolute top-4 right-4 w-9 h-9 rounded-full bg-slate-800/90 hover:bg-cyan-500/25 border border-cyan-400/30 flex items-center justify-center text-cyan-200 transition cursor-pointer"
          aria-label="Tutup Profil"
        >
          <X className="w-4 h-4" />
        </button>
        <div className="flex items-center gap-4 mb-5">
          <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-cyan-500/30 to-purple-600/30 border border-cyan-400/50 flex items-center justify-center text-3xl shrink-0">
            👩‍🚀
          </div>
          <div>
            <span className="text-xs font-display tracking-wider text-cyan-300">
              Profil Pengembang MPI
            </span>
            <h3 className="font-display text-xl font-bold text-white">
              Petualangan Planet Luar Angkasa
            </h3>
          </div>
        </div>
        <div className="space-y-3 text-sm text-slate-200 bg-slate-900/75 p-4 rounded-2xl border border-cyan-400/20">
          <div className="flex justify-between gap-2 border-b border-slate-700/60 pb-2">
            <span className="text-slate-400">Mata Pelajaran</span>
            <span className="font-semibold text-right">Ilmu Pengetahuan Alam (IPA)</span>
          </div>
          <div className="flex justify-between gap-2 border-b border-slate-700/60 pb-2">
            <span className="text-slate-400">Sasaran Peserta Didik</span>
            <span className="font-semibold text-right">SMP / MTs Kelas VII (Usia 11–13 Tahun)</span>
          </div>
          <div className="flex justify-between gap-2 border-b border-slate-700/60 pb-2">
            <span className="text-slate-400">Materi Pokok</span>
            <span className="font-semibold text-right">Bab VII: Bumi dan Tata Surya (8 Planet)</span>
          </div>
          <div className="flex justify-between gap-2 border-b border-slate-700/60 pb-2">
            <span className="text-slate-400">Sumber Materi Utama</span>
            <span className="font-semibold text-right">
              Buku IPA SMP/MTs Kelas VII (Edisi Revisi) &amp; Science Focus 1
            </span>
          </div>
          <div className="flex justify-between gap-2">
            <span className="text-slate-400">Teknologi MPI</span>
            <span className="font-semibold text-cyan-300 text-right">
              React, TypeScript, Tailwind CSS, Three.js 3D &amp; Web Audio API
            </span>
          </div>
        </div>
        <p className="text-xs text-slate-400 mt-4 leading-relaxed">
          Dirancang dengan pendekatan eksplorasi game edukatif 3D untuk menumbuhkan rasa ingin tahu,
          kemandirian, ketelitian, dan tanggung jawab siswa saat menjelajahi karakteristik
          planet-planet di Tata Surya.
        </p>
        <div className="mt-5 flex justify-end">
          <button
            type="button"
            onClick={onClose}
            className="btn-neon px-6 py-2.5 rounded-xl font-bold text-sm text-white whitespace-nowrap shrink-0 cursor-pointer"
          >
            Tutup Panel
          </button>
        </div>
      </div>
    </div>
  );
}

interface ShareModalProps {
  open: boolean;
  onClose: () => void;
  onNotify: (msg: string, type?: 'info' | 'success' | 'warn') => void;
}

export function ShareModal({ open, onClose, onNotify }: ShareModalProps) {
  const [copied, setCopied] = useState(false);
  const [downloading, setDownloading] = useState(false);

  if (!open) return null;

  const shareUrl = typeof window !== 'undefined' ? window.location.href : '';

  const handleCopy = async () => {
    const ok = await copyShareLink();
    if (ok) {
      setCopied(true);
      onNotify('Tautan berhasil disalin! Siap dibagikan ke siswa.', 'success');
      setTimeout(() => setCopied(false), 2500);
    } else {
      onNotify('Gagal menyalin otomatis. Salin alamat URL dari kolom di atas.', 'warn');
    }
  };

  const handleDownload = async () => {
    setDownloading(true);
    const ok = await downloadStandaloneHtml();
    setDownloading(false);
    if (ok) {
      onNotify('File HTML berhasil diunduh! Bisa langsung dibuka atau dikirim via WhatsApp/Classroom.', 'success');
    } else {
      onNotify('Gagal mengunduh file HTML.', 'warn');
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/85 p-4">
      <div className="cockpit-panel rounded-3xl max-w-lg w-full p-6 sm:p-7 relative border-cyan-400/50">
        <button
          type="button"
          onClick={onClose}
          className="absolute top-4 right-4 w-9 h-9 rounded-full bg-slate-800/90 hover:bg-cyan-500/25 border border-cyan-400/30 flex items-center justify-center text-cyan-200 transition cursor-pointer"
          aria-label="Tutup Panel Bagikan"
        >
          <X className="w-4 h-4" />
        </button>

        <div className="flex items-center gap-3.5 mb-5">
          <div className="w-12 h-12 rounded-2xl bg-cyan-500/20 border border-cyan-400/50 flex items-center justify-center text-cyan-300 shrink-0">
            <Share2 className="w-6 h-6" />
          </div>
          <div>
            <div className="text-xs font-display tracking-wider text-cyan-300">
              Bagikan ke Siswa
            </div>
            <h3 className="font-display text-lg sm:text-xl font-bold text-white">
              Tautan Web &amp; Unduh File HTML
            </h3>
          </div>
        </div>

        <div className="space-y-4">
          <div className="bg-slate-900/80 border border-cyan-400/25 rounded-2xl p-4">
            <label className="block text-xs font-bold text-cyan-200 mb-2">
              1. Bagikan Tautan Aplikasi (Online)
            </label>
            <div className="flex gap-2">
              <input
                type="text"
                readOnly
                value={shareUrl}
                onFocus={(e) => e.target.select()}
                className="flex-1 min-w-0 px-3 py-2.5 rounded-xl bg-slate-950 border border-slate-700 text-xs text-slate-200 focus:outline-none"
              />
              <button
                type="button"
                onClick={handleCopy}
                className="btn-neon px-4 py-2.5 rounded-xl text-xs font-bold text-white flex items-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer"
              >
                {copied ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
                {copied ? 'Tersalin' : 'Salin Link'}
              </button>
            </div>
            <p className="text-[11px] text-slate-400 mt-2">
              Tempel tautan ini ke grup WhatsApp kelas, Google Classroom, atau LMS sekolah agar siswa bisa langsung membuka di HP/laptop.
            </p>
          </div>

          <div className="bg-slate-900/80 border border-emerald-400/30 rounded-2xl p-4">
            <div className="text-xs font-bold text-emerald-300 mb-1.5">
              2. Unduh File HTML Tunggal (.html)
            </div>
            <p className="text-xs text-slate-300 mb-3 leading-relaxed">
              Unduh versi 1 file HTML mandiri untuk dibagikan langsung sebagai dokumen via WhatsApp, Google Drive, atau dibuka langsung di browser.
            </p>
            <button
              type="button"
              onClick={handleDownload}
              disabled={downloading}
              className="w-full py-3 px-4 rounded-xl bg-emerald-600 hover:bg-emerald-500 border border-emerald-400/60 text-white font-display font-bold text-xs sm:text-sm flex items-center justify-center gap-2 transition cursor-pointer disabled:opacity-60"
            >
              <Download className="w-4 h-4" />
              {downloading ? 'Menyiapkan File HTML...' : 'Unduh Petualangan-Planet-IPA-VII.html'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
