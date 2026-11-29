import { useCallback, useMemo, useRef, useState } from 'react';
import { KaptenAstroSvg } from './components/KaptenAstroSvg';
import { ConfirmModal, ProfileModal, ShareModal } from './components/Modals';
import { RankBadgeSvg } from './components/RankBadgeSvg';
import { SpaceCanvas3D, type SceneMode, type SpaceCanvas3DHandle } from './components/SpaceCanvas3D';
import { EVALUATION_QUESTIONS, PLANETS_DATA } from './data/planets';
import { playSoundEffect, type SoundEffectType } from './utils/audio';

type PageId =
  | 'cover'
  | 'dashboard'
  | 'petunjuk'
  | 'tujuan'
  | 'peta'
  | 'materi'
  | 'misi'
  | 'evaluasi'
  | 'hasil';

interface ToastItem {
  id: number;
  message: string;
  type: 'info' | 'success' | 'warn';
}

export default function App() {
  const canvasRef = useRef<SpaceCanvas3DHandle>(null);

  const [studentName, setStudentName] = useState('Astronaut Muda');
  const [nameInput, setNameInput] = useState('');
  const [currentPage, setCurrentPage] = useState<PageId>('cover');
  const [score, setScore] = useState(0);
  const [audioEnabled, setAudioEnabled] = useState(true);
  const [rotationPaused, setRotationPaused] = useState(false);

  const [completedMissions, setCompletedMissions] = useState<Record<string, boolean>>({});
  const [missionCorrectTotal, setMissionCorrectTotal] = useState(0);
  const [missionWrongTotal, setMissionWrongTotal] = useState(0);

  // Material & Active Mission states
  const [currentPlanetIndex, setCurrentPlanetIndex] = useState(0);
  const [missionStep, setMissionStep] = useState(0);
  const [missionSelected, setMissionSelected] = useState<number | null>(null);
  const [missionChecked, setMissionChecked] = useState(false);
  const [missionDoneView, setMissionDoneView] = useState(false);
  const [missionDoneMsg, setMissionDoneMsg] = useState('');

  // Evaluation states
  const [evalIndex, setEvalIndex] = useState(0);
  const [evalSelected, setEvalSelected] = useState<number | null>(null);
  const [evalChecked, setEvalChecked] = useState(false);
  const [evalCorrect, setEvalCorrect] = useState(0);
  const [evalWrong, setEvalWrong] = useState(0);
  const [evalCompleted, setEvalCompleted] = useState(false);

  // Modals & Toasts
  const [toasts, setToasts] = useState<ToastItem[]>([]);
  const [profileOpen, setProfileOpen] = useState(false);
  const [shareOpen, setShareOpen] = useState(false);
  const [confirmState, setConfirmState] = useState<{
    open: boolean;
    title: string;
    message: string;
    onConfirm: (() => void) | null;
  }>({ open: false, title: '', message: '', onConfirm: null });

  const playSound = useCallback(
    (type: SoundEffectType) => {
      playSoundEffect(type, audioEnabled);
    },
    [audioEnabled],
  );

  const showToast = useCallback((message: string, type: 'info' | 'success' | 'warn' = 'info') => {
    const id = Date.now() + Math.random();
    setToasts((prev) => [...prev, { id, message, type }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((item) => item.id !== id));
    }, 2600);
  }, []);

  const navigateTo = useCallback(
    (page: PageId) => {
      playSound('warp');
      setCurrentPage(page);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    },
    [playSound],
  );

  const handleToggleAudio = () => {
    const next = !audioEnabled;
    setAudioEnabled(next);
    if (next) {
      playSoundEffect('click', true);
    }
    showToast(next ? 'Efek suara diaktifkan' : 'Efek suara dinonaktifkan');
  };

  const handleStartAdventure = () => {
    const finalName = nameInput.trim() || 'Astronaut Muda';
    setStudentName(finalName);
    playSound('complete');
    showToast(`Selamat bertugas, ${finalName}!`, 'success');
    navigateTo('dashboard');
  };

  const openMaterial = (index: number) => {
    playSound('click');
    setCurrentPlanetIndex(index);
    navigateTo('materi');
  };

  const openMission = (index: number) => {
    playSound('click');
    setCurrentPlanetIndex(index);
    setMissionStep(0);
    setMissionSelected(null);
    setMissionChecked(false);
    setMissionDoneView(false);
    navigateTo('misi');
  };

  const handleSelectMissionOption = (idx: number) => {
    if (missionChecked) return;
    playSound('click');
    setMissionSelected(idx);
  };

  const handleCheckMission = () => {
    if (missionSelected === null) {
      showToast('Pilih salah satu jawaban terlebih dahulu ya!', 'warn');
      return;
    }
    if (missionChecked) return;
    setMissionChecked(true);

    const qData = PLANETS_DATA[currentPlanetIndex].mission.questions[missionStep];
    if (missionSelected === qData.answer) {
      playSound('correct');
      setScore((s) => s + 15);
      setMissionCorrectTotal((c) => c + 1);
    } else {
      playSound('wrong');
      setMissionWrongTotal((w) => w + 1);
    }
  };

  const handleNextMissionStep = () => {
    playSound('click');
    if (missionStep === 0) {
      setMissionStep(1);
      setMissionSelected(null);
      setMissionChecked(false);
      return;
    }

    const planet = PLANETS_DATA[currentPlanetIndex];
    const wasDone = !!completedMissions[planet.id];
    if (!wasDone) {
      setCompletedMissions((prev) => ({ ...prev, [planet.id]: true }));
      setScore((s) => s + 20);
    }
    playSound('complete');
    setMissionDoneMsg(
      wasDone
        ? `Kamu telah berhasil menuntaskan ulang misi eksplorasi planet ${planet.name}!`
        : `Hebat, ${studentName}! Misi planet ${planet.name} selesai dan kamu meraih bonus +20 poin!`,
    );
    setMissionDoneView(true);
  };

  const handleSelectEvalOption = (idx: number) => {
    if (evalChecked) return;
    playSound('click');
    setEvalSelected(idx);
  };

  const handleCheckEval = () => {
    if (evalSelected === null) {
      showToast('Silakan pilih jawaban A, B, C, atau D terlebih dahulu!', 'warn');
      return;
    }
    if (evalChecked) return;
    setEvalChecked(true);

    const qData = EVALUATION_QUESTIONS[evalIndex];
    if (evalSelected === qData.answer) {
      playSound('correct');
      setEvalCorrect((c) => c + 1);
      setScore((s) => s + 10);
    } else {
      playSound('wrong');
      setEvalWrong((w) => w + 1);
    }
  };

  const handleNextEval = () => {
    playSound('click');
    if (evalIndex < EVALUATION_QUESTIONS.length - 1) {
      setEvalIndex((i) => i + 1);
      setEvalSelected(null);
      setEvalChecked(false);
    } else {
      setEvalCompleted(true);
      playSound('complete');
      navigateTo('hasil');
    }
  };

  const confirmRestartEval = () => {
    playSound('click');
    setConfirmState({
      open: true,
      title: 'Ulangi Evaluasi?',
      message: 'Apakah kamu ingin mengulang 10 soal evaluasi dari soal nomor 1?',
      onConfirm: () => {
        setEvalIndex(0);
        setEvalSelected(null);
        setEvalChecked(false);
        setEvalCorrect(0);
        setEvalWrong(0);
        setEvalCompleted(false);
        setConfirmState((prev) => ({ ...prev, open: false }));
        showToast('Evaluasi dimulai ulang dari Soal 1!');
      },
    });
  };

  const confirmResetAll = () => {
    playSound('click');
    setConfirmState({
      open: true,
      title: 'Ulangi Seluruh Petualangan?',
      message: 'Skor, status 8 misi planet, dan hasil evaluasi akan direset ke awal. Lanjutkan?',
      onConfirm: () => {
        setScore(0);
        setCompletedMissions({});
        setMissionCorrectTotal(0);
        setMissionWrongTotal(0);
        setEvalIndex(0);
        setEvalSelected(null);
        setEvalChecked(false);
        setEvalCorrect(0);
        setEvalWrong(0);
        setEvalCompleted(false);
        setConfirmState((prev) => ({ ...prev, open: false }));
        showToast('Petualangan direset! Selamat menjelajah kembali', 'success');
        navigateTo('cover');
      },
    });
  };

  const sceneMode: SceneMode = useMemo(() => {
    if (currentPage === 'cover') return 'cover';
    if (currentPage === 'peta') return 'peta';
    if (currentPage === 'materi' || currentPage === 'misi') return 'focus';
    return 'ambient';
  }, [currentPage]);

  const doneMissionsCount = Object.keys(completedMissions).length;
  const activePlanet = PLANETS_DATA[currentPlanetIndex];
  const activeMissionQuestion = activePlanet.mission.questions[missionStep];
  const activeEvalQuestion = EVALUATION_QUESTIONS[evalIndex];

  const resultsSummary = useMemo(() => {
    const totalCorrect = missionCorrectTotal + evalCorrect;
    const totalWrong = missionWrongTotal + evalWrong;
    const totalAnswered = totalCorrect + totalWrong;
    const percent = totalAnswered > 0 ? Math.round((totalCorrect / totalAnswered) * 100) : 0;

    if (percent >= 85) {
      return {
        totalCorrect,
        totalWrong,
        percent,
        rank: 'Komandan Galaksi (Lencana Emas)',
        desc: 'Luar biasa! Pemahamanmu tentang 8 planet di Tata Surya sangat mendalam dan akurat.',
        primaryCol: '#f59e0b',
        accentCol: '#fef08a',
        iconEmoji: '👑',
      };
    }
    if (percent >= 70) {
      return {
        totalCorrect,
        totalWrong,
        percent,
        rank: 'Kapten Bintang (Lencana Perak)',
        desc: 'Hebat! Kamu sudah menguasai sebagian besar karakteristik planet Terestrial dan Jovian.',
        primaryCol: '#94a3b8',
        accentCol: '#f1f5f9',
        iconEmoji: '⭐',
      };
    }
    if (percent >= 50) {
      return {
        totalCorrect,
        totalWrong,
        percent,
        rank: 'Penjelajah Kosmik (Lencana Perunggu)',
        desc: 'Bagus! Terus jelajahi materi planet 3D untuk meningkatkan ketepatan jawabanmu.',
        primaryCol: '#d97706',
        accentCol: '#fed7aa',
        iconEmoji: '🚀',
      };
    }
    return {
      totalCorrect,
      totalWrong,
      percent,
      rank: 'Kadet Luar Angkasa (Lencana Semangat Belajar)',
      desc: 'Jangan menyerah seperti ilmuwan Asaph Hall! Pelajari lagi materi planet dan coba misi berikutnya.',
      primaryCol: '#38bdf8',
      accentCol: '#bae6fd',
      iconEmoji: '🌟',
    };
  }, [missionCorrectTotal, missionWrongTotal, evalCorrect, evalWrong]);

  const letters = ['A', 'B', 'C', 'D'];

  return (
    <div className="min-h-screen text-slate-100 selection:bg-cyan-400 selection:text-slate-950">
      {/* 3D WebGL Background Scene */}
      <SpaceCanvas3D
        ref={canvasRef}
        sceneMode={sceneMode}
        planetIndex={currentPlanetIndex}
        rotationPaused={rotationPaused}
        onSelectPlanetFromOrbit={(idx) => openMaterial(idx)}
      />

      {/* Toast Container */}
      <div className="fixed bottom-5 right-5 z-50 flex flex-col gap-2 max-w-xs w-full pointer-events-none">
        {toasts.map((t) => {
          const borderClass =
            t.type === 'success'
              ? 'border-emerald-400/70 text-emerald-200'
              : t.type === 'warn'
                ? 'border-amber-400/70 text-amber-200'
                : 'border-cyan-400/60 text-cyan-100';
          return (
            <div
              key={t.id}
              className={`cockpit-panel ${borderClass} px-4 py-2.5 rounded-2xl text-xs font-semibold shadow-lg`}
            >
              {t.message}
            </div>
          );
        })}
      </div>

      {/* Modals */}
      <ConfirmModal
        open={confirmState.open}
        title={confirmState.title}
        message={confirmState.message}
        onCancel={() => {
          playSound('click');
          setConfirmState((prev) => ({ ...prev, open: false }));
        }}
        onConfirm={() => {
          playSound('click');
          confirmState.onConfirm?.();
        }}
      />
      <ProfileModal
        open={profileOpen}
        onClose={() => {
          playSound('click');
          setProfileOpen(false);
        }}
      />
      <ShareModal
        open={shareOpen}
        onClose={() => {
          playSound('click');
          setShareOpen(false);
        }}
        onNotify={showToast}
      />

      {/* Top HUD Bar */}
      <header className="fixed top-0 left-0 right-0 z-40 px-3 sm:px-5 py-2.5 pointer-events-none">
        <div className="max-w-7xl mx-auto flex items-center justify-between gap-2">
          {currentPage !== 'cover' && (
            <div className="flex items-center gap-2 sm:gap-3 cockpit-panel px-3 py-1.5 rounded-2xl pointer-events-auto">
              <button
                type="button"
                onClick={() => navigateTo('dashboard')}
                className="flex items-center gap-2 hover:text-cyan-300 transition cursor-pointer"
                title="Ke Menu Utama"
              >
                <span className="w-8 h-8 rounded-xl bg-gradient-to-br from-cyan-500 to-purple-600 flex items-center justify-center text-base shadow shrink-0">
                  🚀
                </span>
                <div className="hidden sm:block text-left leading-tight">
                  <div className="font-display text-[11px] font-bold text-cyan-300 tracking-wider">
                    ASTRO-HUD
                  </div>
                  <div className="text-xs font-semibold text-white truncate max-w-[130px]">
                    {studentName}
                  </div>
                </div>
              </button>
              <div className="h-6 w-px bg-cyan-400/25 hidden sm:block" />
              <div className="flex items-center gap-2 text-xs tabular-nums">
                <span className="px-2.5 py-1 rounded-xl bg-amber-500/15 border border-amber-400/40 text-amber-300 font-bold flex items-center gap-1 whitespace-nowrap shrink-0">
                  <span>⭐</span>
                  <span>{score}</span>
                </span>
                <span className="px-2.5 py-1 rounded-xl bg-emerald-500/15 border border-emerald-400/40 text-emerald-300 font-bold hidden md:flex items-center gap-1 whitespace-nowrap shrink-0">
                  <span>🪐</span>
                  <span>{doneMissionsCount}/8</span>
                </span>
              </div>
            </div>
          )}

          <div className="ml-auto flex items-center gap-2 pointer-events-auto">
            {currentPage !== 'cover' && (
              <>
                <button
                  type="button"
                  onClick={() => navigateTo('peta')}
                  className="cockpit-panel hover:border-cyan-400 px-3 py-2 rounded-xl text-xs font-bold text-cyan-200 transition flex items-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <span>🗺️</span>
                  <span className="hidden sm:inline">Peta</span>
                </button>
                <button
                  type="button"
                  onClick={() => navigateTo('dashboard')}
                  className="cockpit-panel hover:border-cyan-400 px-3 py-2 rounded-xl text-xs font-bold text-slate-200 transition flex items-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <span>🏠</span>
                  <span className="hidden sm:inline">Menu</span>
                </button>
              </>
            )}
            <button
              type="button"
              onClick={() => {
                playSound('click');
                setShareOpen(true);
              }}
              className="cockpit-panel hover:border-emerald-400 px-3 py-2 rounded-xl text-xs font-bold text-emerald-300 flex items-center gap-1.5 transition whitespace-nowrap shrink-0 cursor-pointer"
              title="Bagikan Link atau Unduh File HTML"
            >
              <span>📤</span>
              <span className="hidden sm:inline">Bagikan HTML</span>
            </button>
            <button
              type="button"
              onClick={handleToggleAudio}
              className="cockpit-panel hover:border-cyan-400 px-3 py-2 rounded-xl text-xs font-bold text-cyan-300 flex items-center gap-1.5 transition whitespace-nowrap shrink-0 cursor-pointer"
              title="Aktifkan / Nonaktifkan Suara"
            >
              <span>{audioEnabled ? '🔊' : '🔇'}</span>
              <span className="hidden sm:inline">
                {audioEnabled ? 'Suara Aktif' : 'Suara Nonaktif'}
              </span>
            </button>
          </div>
        </div>
      </header>

      {/* Camera 3D Controls (only on Peta & Materi) */}
      {(currentPage === 'peta' || currentPage === 'materi') && (
        <div className="fixed bottom-4 left-4 z-30 flex flex-wrap items-center gap-1.5 cockpit-panel p-2 rounded-2xl pointer-events-auto">
          <button
            type="button"
            onClick={() => {
              playSound('click');
              canvasRef.current?.zoom(-1);
            }}
            className="w-9 h-9 rounded-xl bg-slate-800/80 hover:bg-cyan-500/25 border border-cyan-400/30 text-cyan-200 font-bold text-base flex items-center justify-center transition cursor-pointer"
            title="Perbesar (Zoom In)"
          >
            +
          </button>
          <button
            type="button"
            onClick={() => {
              playSound('click');
              canvasRef.current?.zoom(1);
            }}
            className="w-9 h-9 rounded-xl bg-slate-800/80 hover:bg-cyan-500/25 border border-cyan-400/30 text-cyan-200 font-bold text-base flex items-center justify-center transition cursor-pointer"
            title="Perkecil (Zoom Out)"
          >
            −
          </button>
          <button
            type="button"
            onClick={() => {
              playSound('click');
              canvasRef.current?.resetCamera();
            }}
            className="px-2.5 h-9 rounded-xl bg-slate-800/80 hover:bg-cyan-500/25 border border-cyan-400/30 text-cyan-200 font-semibold text-xs flex items-center justify-center transition whitespace-nowrap shrink-0 cursor-pointer"
            title="Reset Kamera"
          >
            ↺ Reset
          </button>
          <button
            type="button"
            onClick={() => {
              playSound('click');
              setRotationPaused((p) => !p);
            }}
            className="px-2.5 h-9 rounded-xl bg-slate-800/80 hover:bg-cyan-500/25 border border-cyan-400/30 text-amber-300 font-semibold text-xs flex items-center justify-center transition whitespace-nowrap shrink-0 cursor-pointer"
            title="Jeda / Putar Rotasi"
          >
            {rotationPaused ? '▶ Putar' : '⏸ Jeda'}
          </button>
        </div>
      )}

      {/* Main Content Pages */}
      <main className="relative z-10 min-h-screen w-full pointer-events-none">
        {/* HALAMAN 1: COVER */}
        {currentPage === 'cover' && (
          <section className="page-fade-in min-h-screen flex items-center justify-center px-4 py-16">
            <div className="max-w-4xl w-full grid grid-cols-1 md:grid-cols-12 gap-6 items-center pointer-events-auto">
              <div className="md:col-span-5 flex flex-col items-center">
                <div className="relative animate-float w-48 h-48 sm:w-56 sm:h-56 flex items-center justify-center">
                  <div className="absolute inset-0 rounded-full bg-cyan-500/15 blur-2xl" />
                  <KaptenAstroSvg />
                </div>
                <div className="cockpit-panel px-4 py-2.5 rounded-2xl text-center -mt-2 max-w-xs">
                  <p className="text-xs text-cyan-300 font-bold">Kapten Astro:</p>
                  <p className="text-xs text-slate-200 mt-0.5">
                    &ldquo;Halo Astronaut Muda! Siap menjelajahi 8 planet di Tata Surya kita?&rdquo;
                  </p>
                </div>
              </div>

              <div className="md:col-span-7 cockpit-panel rounded-3xl p-6 sm:p-8 text-center md:text-left">
                <div className="text-xs font-semibold tracking-wide text-cyan-300 mb-3">
                  Media Pembelajaran Interaktif 3D · IPA SMP Kelas VII
                </div>
                <h1 className="font-display text-3xl sm:text-4xl lg:text-5xl font-black tracking-tight text-white title-glow leading-tight mb-3 text-balance">
                  PETUALANGAN PLANET{' '}
                  <span className="text-transparent bg-clip-text bg-gradient-to-r from-cyan-300 via-sky-400 to-purple-400">
                    LUAR ANGKASA
                  </span>
                </h1>
                <p className="text-sm sm:text-base text-slate-300 mb-6 leading-relaxed">
                  Jelajahi keajaiban Tata Surya secara interaktif dalam tampilan 3D! Amati planet
                  Terestrial &amp; Jovian, selesaikan misi luar angkasa, kumpulkan poin, dan raih
                  lencana Astronaut terbaikmu.
                </p>

                <div className="mb-5 text-left">
                  <label
                    htmlFor="student-name-input"
                    className="block text-xs font-bold tracking-wider text-cyan-300 mb-2"
                  >
                    Identitas Astronaut Muda
                  </label>
                  <input
                    id="student-name-input"
                    type="text"
                    maxLength={32}
                    value={nameInput}
                    onChange={(e) => setNameInput(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') handleStartAdventure();
                    }}
                    placeholder="Masukkan Nama Astronaut Muda..."
                    className="w-full px-4 py-3.5 rounded-2xl bg-slate-900/90 border border-cyan-400/40 focus:border-cyan-300 focus:outline-none focus:ring-2 focus:ring-cyan-400/30 text-white placeholder-slate-400 text-sm sm:text-base font-medium transition"
                  />
                </div>

                <div className="flex flex-col sm:flex-row gap-3">
                  <button
                    type="button"
                    onClick={handleStartAdventure}
                    className="btn-neon flex-1 px-6 py-4 rounded-2xl font-display font-bold text-sm sm:text-base text-white tracking-wide flex items-center justify-center gap-2 whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    <span>🚀</span>
                    <span>MULAI PETUALANGAN</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => navigateTo('petunjuk')}
                    className="btn-outline-neon px-6 py-4 rounded-2xl font-display font-bold text-sm text-cyan-200 flex items-center justify-center gap-2 whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    <span>📘</span>
                    <span>PETUNJUK</span>
                  </button>
                </div>
              </div>
            </div>
          </section>
        )}

        {/* HALAMAN 2: DASHBOARD */}
        {currentPage === 'dashboard' && (
          <section className="page-fade-in min-h-screen pt-20 pb-12 px-4">
            <div className="max-w-6xl mx-auto pointer-events-auto">
              <div className="cockpit-panel rounded-3xl p-5 sm:p-6 mb-6 flex flex-col lg:flex-row items-center justify-between gap-5">
                <div className="flex items-center gap-4 text-center sm:text-left flex-col sm:flex-row">
                  <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-cyan-500/25 to-purple-600/30 border border-cyan-400/50 flex items-center justify-center text-3xl shrink-0 animate-float">
                    👨‍🚀
                  </div>
                  <div>
                    <div className="text-xs font-display tracking-wider text-cyan-300">
                      Pusat Kendali Pesawat Luar Angkasa
                    </div>
                    <h2 className="font-display text-xl sm:text-2xl font-extrabold text-white mt-0.5">
                      Selamat Datang, <span className="text-cyan-300">{studentName}</span>!
                    </h2>
                    <p className="text-xs sm:text-sm text-slate-300 mt-1">
                      Kapten Astro siap memandumu. Pilih menu di bawah untuk memulai eksplorasi
                      planet-planet Tata Surya!
                    </p>
                  </div>
                </div>

                <div className="grid grid-cols-3 gap-2.5 w-full lg:w-auto shrink-0 tabular-nums">
                  <div className="bg-slate-900/80 border border-amber-400/35 rounded-2xl px-3.5 py-2.5 text-center">
                    <div className="text-[11px] text-slate-400">Skor Saat Ini</div>
                    <div className="font-display text-lg sm:text-xl font-black text-amber-300">
                      {score}
                    </div>
                  </div>
                  <div className="bg-slate-900/80 border border-emerald-400/35 rounded-2xl px-3.5 py-2.5 text-center">
                    <div className="text-[11px] text-slate-400">Misi Selesai</div>
                    <div className="font-display text-lg sm:text-xl font-black text-emerald-300">
                      {doneMissionsCount} / 8
                    </div>
                  </div>
                  <div className="bg-slate-900/80 border border-purple-400/35 rounded-2xl px-3.5 py-2.5 text-center">
                    <div className="text-[11px] text-slate-400">Evaluasi</div>
                    <div className="font-display text-xs sm:text-sm font-bold text-purple-300 mt-1">
                      {evalCompleted ? 'Selesai ✓' : 'Belum'}
                    </div>
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                <button
                  type="button"
                  onClick={() => navigateTo('petunjuk')}
                  className="cockpit-card rounded-3xl p-5 text-left group flex flex-col justify-between cursor-pointer"
                >
                  <div>
                    <div className="w-12 h-12 rounded-2xl bg-sky-500/20 border border-sky-400/40 flex items-center justify-center text-2xl mb-4 group-hover:scale-110 transition">
                      📘
                    </div>
                    <h3 className="font-display text-lg font-bold text-white mb-1">
                      Petunjuk Penggunaan
                    </h3>
                    <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
                      Pelajari cara menggerakkan kamera 3D, memilih planet, menjalankan misi, dan
                      mengumpulkan poin.
                    </p>
                  </div>
                  <div className="mt-4 text-xs font-bold text-cyan-300 flex items-center gap-1">
                    Buka Panduan <span>→</span>
                  </div>
                </button>

                <button
                  type="button"
                  onClick={() => navigateTo('tujuan')}
                  className="cockpit-card rounded-3xl p-5 text-left group flex flex-col justify-between cursor-pointer"
                >
                  <div>
                    <div className="w-12 h-12 rounded-2xl bg-cyan-500/20 border border-cyan-400/40 flex items-center justify-center text-2xl mb-4 group-hover:scale-110 transition">
                      🎯
                    </div>
                    <h3 className="font-display text-lg font-bold text-white mb-1">
                      Tujuan Pembelajaran
                    </h3>
                    <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
                      Lihat target pencapaian belajarmu dalam tampilan panel hologram 3D futuristik.
                    </p>
                  </div>
                  <div className="mt-4 text-xs font-bold text-cyan-300 flex items-center gap-1">
                    Lihat Hologram <span>→</span>
                  </div>
                </button>

                <button
                  type="button"
                  onClick={() => openMaterial(0)}
                  className="cockpit-card rounded-3xl p-5 text-left group flex flex-col justify-between cursor-pointer"
                >
                  <div>
                    <div className="w-12 h-12 rounded-2xl bg-indigo-500/20 border border-indigo-400/40 flex items-center justify-center text-2xl mb-4 group-hover:scale-110 transition">
                      🪐
                    </div>
                    <h3 className="font-display text-lg font-bold text-white mb-1">
                      Materi Pembelajaran
                    </h3>
                    <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
                      Amati 8 planet secara 3D 360°, pelajari data fisik, karakteristik utama, dan
                      fakta sains menarik.
                    </p>
                  </div>
                  <div className="mt-4 text-xs font-bold text-cyan-300 flex items-center gap-1">
                    Eksplorasi Planet <span>→</span>
                  </div>
                </button>

                <button
                  type="button"
                  onClick={() => navigateTo('peta')}
                  className="cockpit-card rounded-3xl p-5 text-left group flex flex-col justify-between border-cyan-400/50 cursor-pointer"
                >
                  <div>
                    <div className="flex items-center justify-between mb-4">
                      <div className="w-12 h-12 rounded-2xl bg-emerald-500/20 border border-emerald-400/40 flex items-center justify-center text-2xl group-hover:scale-110 transition">
                        🗺️
                      </div>
                      <span className="text-[11px] font-bold text-emerald-300">Misi Utama</span>
                    </div>
                    <h3 className="font-display text-lg font-bold text-white mb-1">
                      Peta Petualangan
                    </h3>
                    <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
                      Lihat simulasi Tata Surya 3D, pilih planet tujuanmu, dan selesaikan 8 misi
                      eksplorasi!
                    </p>
                  </div>
                  <div className="mt-4 text-xs font-bold text-emerald-300 flex items-center gap-1">
                    Masuk Peta 3D <span>→</span>
                  </div>
                </button>

                <button
                  type="button"
                  onClick={() => navigateTo('evaluasi')}
                  className="cockpit-card rounded-3xl p-5 text-left group flex flex-col justify-between cursor-pointer"
                >
                  <div>
                    <div className="w-12 h-12 rounded-2xl bg-purple-500/20 border border-purple-400/40 flex items-center justify-center text-2xl mb-4 group-hover:scale-110 transition">
                      📝
                    </div>
                    <h3 className="font-display text-lg font-bold text-white mb-1">
                      Evaluasi Pembelajaran
                    </h3>
                    <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
                      Uji pemahamanmu dengan 10 soal pilihan ganda bertingkat dari Mudah, Sedang,
                      hingga Sulit.
                    </p>
                  </div>
                  <div className="mt-4 text-xs font-bold text-purple-300 flex items-center gap-1">
                    Mulai Evaluasi <span>→</span>
                  </div>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    playSound('click');
                    setProfileOpen(true);
                  }}
                  className="cockpit-card rounded-3xl p-5 text-left group flex flex-col justify-between cursor-pointer"
                >
                  <div>
                    <div className="w-12 h-12 rounded-2xl bg-amber-500/20 border border-amber-400/40 flex items-center justify-center text-2xl mb-4 group-hover:scale-110 transition">
                      👩‍🚀
                    </div>
                    <h3 className="font-display text-lg font-bold text-white mb-1">
                      Profil Pengembang
                    </h3>
                    <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
                      Informasi pengembang MPI, kurikulum IPA SMP Kelas VII, dan sumber materi
                      ilmiah.
                    </p>
                  </div>
                  <div className="mt-4 text-xs font-bold text-amber-300 flex items-center gap-1">
                    Lihat Profil <span>→</span>
                  </div>
                </button>
              </div>

              <div className="mt-6 flex flex-wrap items-center justify-between gap-3 cockpit-panel rounded-2xl px-5 py-3.5">
                <p className="text-xs sm:text-sm text-slate-300">
                  Ingin melihat laporan skor, lencana astronaut, atau membagikan media ini ke siswa?
                </p>
                <div className="flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      playSound('click');
                      setShareOpen(true);
                    }}
                    className="btn-outline-neon px-4 py-2 rounded-xl text-xs sm:text-sm font-bold text-emerald-300 border-emerald-400/40 whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    📤 Bagikan / Unduh HTML
                  </button>
                  <button
                    type="button"
                    onClick={() => navigateTo('hasil')}
                    className="btn-outline-neon px-4 py-2 rounded-xl text-xs sm:text-sm font-bold text-cyan-200 whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    🏆 Laporan Hasil
                  </button>
                </div>
              </div>
            </div>
          </section>
        )}

        {/* HALAMAN 3: PETUNJUK */}
        {currentPage === 'petunjuk' && (
          <section className="page-fade-in min-h-screen pt-20 pb-12 px-4">
            <div className="max-w-5xl mx-auto pointer-events-auto">
              <div className="text-center mb-6">
                <span className="text-xs font-display tracking-wider text-cyan-300">
                  Panduan Astronaut Muda
                </span>
                <h2 className="font-display text-2xl sm:text-3xl font-extrabold text-white title-glow mt-1">
                  PETUNJUK PERMAINAN
                </h2>
                <p className="text-sm text-slate-300 mt-1">
                  Ikuti 6 langkah mudah berikut untuk menjalankan misi eksplorasi luar angkasamu!
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 mb-7">
                {[
                  {
                    num: '1',
                    icon: '🖱️',
                    title: 'Amati & Putar Planet 3D',
                    desc: 'Geser (drag) layar dengan mouse atau jarimu pada halaman Materi & Peta untuk memutar planet 360°. Gunakan tombol + / − untuk memperbesar atau memperkecil.',
                  },
                  {
                    num: '2',
                    icon: '🗺️',
                    title: 'Pilih Planet di Peta',
                    desc: 'Buka Peta Petualangan untuk melihat 8 planet yang mengorbit Matahari. Klik planet di orbit 3D atau pilih kartu planet tujuanmu.',
                  },
                  {
                    num: '3',
                    icon: '📖',
                    title: 'Pelajari Materi Planet',
                    desc: 'Baca kategori planet (Terestrial / Jovian), data fisik lengkap, karakteristik utama, serta kotak Tahukah Kamu? sebelum memulai misi.',
                  },
                  {
                    num: '4',
                    icon: '🚀',
                    title: 'Jalankan Misi Planet',
                    desc: 'Setiap planet memiliki 2 tantangan seru. Pilih jawaban yang tepat lalu klik Periksa Jawaban. Selesaikan keduanya agar planet bertanda Misi Selesai ✓.',
                  },
                  {
                    num: '5',
                    icon: '📝',
                    title: 'Kerjakan Evaluasi Akhir',
                    desc: 'Uji kemampuanmu dengan 10 soal pilihan ganda bertingkat (Mudah, Sedang, Sulit). Setiap jawaban langsung menampilkan umpan balik dan penjelasan ilmiah.',
                  },
                  {
                    num: '6',
                    icon: '🏅',
                    title: 'Kumpulkan Poin & Lencana',
                    desc: 'Dapatkan +15 poin per tantangan misi benar, bonus +20 poin per planet selesai, dan +10 poin per soal evaluasi benar untuk meraih Lencana Komandan Galaksi!',
                  },
                ].map((step) => (
                  <div key={step.num} className="cockpit-card rounded-2xl p-5">
                    <div className="flex items-center gap-3 mb-3">
                      <span className="w-9 h-9 rounded-xl bg-cyan-500/25 border border-cyan-400/50 font-display font-bold text-cyan-300 flex items-center justify-center">
                        {step.num}
                      </span>
                      <span className="text-2xl">{step.icon}</span>
                    </div>
                    <h3 className="font-display font-bold text-white text-sm mb-1.5">
                      {step.title}
                    </h3>
                    <p className="text-xs text-slate-300 leading-relaxed">{step.desc}</p>
                  </div>
                ))}
              </div>

              <div className="flex flex-wrap justify-center gap-3">
                <button
                  type="button"
                  onClick={() => navigateTo('dashboard')}
                  className="btn-outline-neon px-6 py-3 rounded-2xl font-display font-bold text-sm whitespace-nowrap shrink-0 cursor-pointer"
                >
                  ← Kembali ke Menu
                </button>
                <button
                  type="button"
                  onClick={() => navigateTo('peta')}
                  className="btn-neon px-7 py-3 rounded-2xl font-display font-bold text-sm text-white whitespace-nowrap shrink-0 cursor-pointer"
                >
                  🗺️ Mulai Eksplorasi
                </button>
              </div>
            </div>
          </section>
        )}

        {/* HALAMAN 4: TUJUAN PEMBELAJARAN */}
        {currentPage === 'tujuan' && (
          <section className="page-fade-in min-h-screen pt-20 pb-12 px-4">
            <div className="max-w-4xl mx-auto pointer-events-auto">
              <div className="hologram-panel rounded-3xl p-6 sm:p-8">
                <div className="hologram-scanline" />
                <div className="relative z-10">
                  <div className="flex flex-wrap items-center justify-between gap-2 border-b border-cyan-400/35 pb-4 mb-6">
                    <div>
                      <div className="text-xs font-display tracking-wider text-cyan-300">
                        Proyeksi Hologram · IPA SMP Kelas VII
                      </div>
                      <h2 className="font-display text-2xl sm:text-3xl font-extrabold text-white title-glow mt-1">
                        TUJUAN PEMBELAJARAN
                      </h2>
                    </div>
                    <span className="text-cyan-200 text-xs font-display font-bold">
                      Bab VII: Bumi &amp; Tata Surya
                    </span>
                  </div>

                  <p className="text-sm sm:text-base text-cyan-100 mb-5 leading-relaxed">
                    Setelah menyelesaikan petualangan eksplorasi 3D ini, peserta didik diharapkan
                    mampu:
                  </p>

                  <div className="space-y-3.5 mb-7">
                    {[
                      {
                        idx: '01',
                        title: 'Memahami Konsep Sistem Tata Surya & Pengelompokan Planet',
                        desc: 'Memahami kedudukan Matahari dan 8 planet serta membedakan kelompok Planet Terestrial (batuan/kuno) dan Planet Jovian (gas raksasa) berdasarkan ukuran dan zat penyusunnya.',
                      },
                      {
                        idx: '02',
                        title: 'Mengidentifikasi Karakteristik Setiap Planet',
                        desc: 'Mengenali massa, diameter, kandungan atmosfer, gravitasi, suhu permukaan, periode rotasi, jarak (SA), periode revolusi, serta jumlah satelit dan cincin dari Merkurius hingga Neptunus.',
                      },
                      {
                        idx: '03',
                        title: 'Menjelaskan Fenomena Ilmiah & Faktor Pendukung Kehidupan',
                        desc: 'Menjelaskan alasan Venus lebih panas dari Merkurius akibat efek atmosfer, gerak retrograde, keunikan 6 faktor pendukung kehidupan di Bumi, hingga warna merah berkarat Mars.',
                      },
                      {
                        idx: '04',
                        title: 'Menyelesaikan Misi & Menumbuhkan Sikap Ilmiah',
                        desc: 'Menjawab tantangan misi dan evaluasi secara mandiri, teliti, penuh rasa ingin tahu, serta pantang menyerah seperti kisah ilmuwan Asaph Hall.',
                      },
                    ].map((goal) => (
                      <div
                        key={goal.idx}
                        className="flex items-start gap-3.5 bg-slate-950/65 border border-cyan-400/30 rounded-2xl p-4"
                      >
                        <span className="w-8 h-8 rounded-xl bg-cyan-500/25 border border-cyan-300/60 font-display font-bold text-cyan-200 flex items-center justify-center shrink-0">
                          {goal.idx}
                        </span>
                        <div>
                          <h4 className="font-bold text-white text-sm sm:text-base">{goal.title}</h4>
                          <p className="text-xs sm:text-sm text-slate-300 mt-0.5">{goal.desc}</p>
                        </div>
                      </div>
                    ))}
                  </div>

                  <div className="flex flex-wrap justify-between gap-3">
                    <button
                      type="button"
                      onClick={() => navigateTo('dashboard')}
                      className="btn-outline-neon px-5 py-3 rounded-2xl font-display font-bold text-sm whitespace-nowrap shrink-0 cursor-pointer"
                    >
                      ← Kembali
                    </button>
                    <button
                      type="button"
                      onClick={() => navigateTo('peta')}
                      className="btn-neon px-6 py-3 rounded-2xl font-display font-bold text-sm text-white whitespace-nowrap shrink-0 cursor-pointer"
                    >
                      Lanjut ke Peta Petualangan →
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </section>
        )}

        {/* HALAMAN 5: PETA PETUALANGAN */}
        {currentPage === 'peta' && (
          <section className="page-fade-in min-h-screen pt-16 pb-20 px-3 sm:px-5">
            <div className="max-w-7xl mx-auto">
              <div className="cockpit-panel rounded-2xl p-4 mb-4 pointer-events-auto flex flex-col md:flex-row md:items-center justify-between gap-3">
                <div>
                  <div className="text-xs font-display tracking-wider text-cyan-300">
                    Simulasi Tata Surya 3D Interaktif
                  </div>
                  <h2 className="font-display text-xl sm:text-2xl font-extrabold text-white">
                    PETA PETUALANGAN PLANET
                  </h2>
                  <p className="text-xs text-slate-300">
                    Geser layar latar 3D untuk memutar orbit Tata Surya, klik planet di orbit atau
                    pilih kartu di bawah!
                  </p>
                </div>
                <div className="w-full md:w-72 tabular-nums">
                  <div className="flex justify-between text-xs font-bold mb-1">
                    <span className="text-cyan-200">Progres Eksplorasi Misi</span>
                    <span className="text-emerald-300">{doneMissionsCount} dari 8 planet</span>
                  </div>
                  <div className="w-full h-3 rounded-full bg-slate-800 border border-cyan-400/30 overflow-hidden">
                    <div
                      className="h-full bg-gradient-to-r from-cyan-400 to-emerald-400 transition-all duration-500"
                      style={{ width: `${(doneMissionsCount / 8) * 100}%` }}
                    />
                  </div>
                </div>
              </div>

              <div className="h-44 sm:h-56 md:h-64 w-full pointer-events-none flex items-end justify-center pb-2">
                <div className="px-3.5 py-1.5 rounded-full bg-slate-950/75 border border-cyan-400/25 text-[11px] text-cyan-200">
                  Drag area ruang angkasa untuk memutar simulasi 3D · Klik planet di orbit untuk
                  membuka materi
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5 pointer-events-auto mb-6">
                {PLANETS_DATA.map((p, idx) => {
                  const isDone = !!completedMissions[p.id];
                  return (
                    <div
                      key={p.id}
                      className={`cockpit-card rounded-2xl p-4 flex flex-col justify-between ${
                        isDone ? 'border-emerald-400/55' : ''
                      }`}
                    >
                      <div>
                        <div className="flex items-center justify-between gap-2 mb-2.5">
                          <div className="flex items-center gap-2.5">
                            <span
                              className="w-9 h-9 rounded-full shrink-0 shadow-inner border border-white/25"
                              style={{
                                background: `radial-gradient(circle at 30% 30%, #ffffff55, ${p.colorHex} 60%, #020617 100%)`,
                              }}
                            />
                            <div>
                              <div className="font-display font-bold text-white text-sm">
                                {p.order}. {p.name}
                              </div>
                              <div className="text-[11px] text-cyan-300/90">{p.shortCat}</div>
                            </div>
                          </div>
                          <span
                            className={`text-[11px] font-bold whitespace-nowrap shrink-0 ${
                              isDone ? 'text-emerald-300' : 'text-slate-400'
                            }`}
                          >
                            {isDone ? 'Misi Selesai ✓' : 'Belum Selesai'}
                          </span>
                        </div>
                        <p className="text-[11px] text-slate-300 line-clamp-2 mb-3">{p.tagline}</p>
                      </div>
                      <div className="grid grid-cols-2 gap-2">
                        <button
                          type="button"
                          onClick={() => openMaterial(idx)}
                          className="btn-outline-neon py-2 px-2 rounded-xl text-[11px] font-bold text-center whitespace-nowrap cursor-pointer"
                        >
                          📖 Materi
                        </button>
                        <button
                          type="button"
                          onClick={() => openMission(idx)}
                          className="btn-neon py-2 px-2 rounded-xl text-[11px] font-bold text-white text-center whitespace-nowrap cursor-pointer"
                        >
                          {isDone ? '↺ Ulangi Misi' : '🚀 Mulai Misi'}
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>

              <div className="flex flex-wrap items-center justify-between gap-3 pointer-events-auto">
                <button
                  type="button"
                  onClick={() => navigateTo('dashboard')}
                  className="btn-outline-neon px-5 py-3 rounded-2xl font-display font-bold text-xs sm:text-sm whitespace-nowrap shrink-0 cursor-pointer"
                >
                  ← Kembali ke Menu Utama
                </button>
                <button
                  type="button"
                  onClick={() => navigateTo('evaluasi')}
                  className="btn-neon px-6 py-3 rounded-2xl font-display font-bold text-xs sm:text-sm text-white whitespace-nowrap shrink-0 cursor-pointer"
                >
                  📝 Ke Evaluasi Akhir →
                </button>
              </div>
            </div>
          </section>
        )}

        {/* HALAMAN 6: MATERI PEMBELAJARAN */}
        {currentPage === 'materi' && (
          <section className="page-fade-in min-h-screen pt-16 pb-20 px-3 sm:px-5">
            <div className="max-w-7xl mx-auto">
              <div className="cockpit-panel rounded-2xl p-2.5 mb-4 pointer-events-auto overflow-x-auto">
                <div className="flex items-center gap-1.5 min-w-max">
                  {PLANETS_DATA.map((item, idx) => {
                    const active = idx === currentPlanetIndex;
                    return (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => openMaterial(idx)}
                        className={`px-3 py-1.5 rounded-xl text-xs font-bold transition flex items-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer ${
                          active
                            ? 'bg-cyan-500/30 border border-cyan-300 text-white shadow'
                            : 'bg-slate-900/70 border border-transparent text-slate-300 hover:border-cyan-400/40'
                        }`}
                      >
                        <span
                          className="w-2.5 h-2.5 rounded-full"
                          style={{ background: item.colorHex }}
                        />
                        {item.name}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-start">
                <div className="lg:col-span-5 h-64 sm:h-72 lg:h-[520px] flex flex-col justify-between pointer-events-none">
                  <div className="inline-flex items-center gap-2 self-start px-3 py-1.5 rounded-xl bg-slate-950/75 border border-cyan-400/35">
                    <span className="text-xs font-semibold text-cyan-200">
                      Drag layar untuk memutar planet 360°
                    </span>
                  </div>
                  <div className="hidden lg:block self-start px-3.5 py-2 rounded-2xl bg-slate-950/75 border border-cyan-400/25">
                    <div className="font-display text-xs font-bold text-cyan-300">
                      Planet ke-{activePlanet.order} · {activePlanet.name}
                    </div>
                    <div className="text-[11px] text-slate-300">Model 3D Prosedural WebGL</div>
                  </div>
                </div>

                <div className="lg:col-span-7 cockpit-panel rounded-3xl p-5 sm:p-6 pointer-events-auto">
                  <div className="flex flex-wrap items-start justify-between gap-3 border-b border-cyan-400/25 pb-4 mb-4">
                    <div>
                      <div className="text-xs font-semibold text-cyan-300 mb-1">
                        {activePlanet.category}
                      </div>
                      <h2 className="font-display text-2xl sm:text-3xl font-black text-white title-glow">
                        {activePlanet.name.toUpperCase()}
                      </h2>
                      <p className="text-xs sm:text-sm text-cyan-200/90 mt-0.5">
                        {activePlanet.tagline}
                      </p>
                    </div>
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() =>
                          openMaterial(
                            (currentPlanetIndex - 1 + PLANETS_DATA.length) % PLANETS_DATA.length,
                          )
                        }
                        className="btn-outline-neon px-3 py-2 rounded-xl text-xs font-bold whitespace-nowrap shrink-0 cursor-pointer"
                      >
                        ← Sebelumnya
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          openMaterial((currentPlanetIndex + 1) % PLANETS_DATA.length)
                        }
                        className="btn-outline-neon px-3 py-2 rounded-xl text-xs font-bold whitespace-nowrap shrink-0 cursor-pointer"
                      >
                        Selanjutnya →
                      </button>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 mb-4 tabular-nums">
                    {activePlanet.stats.map((s) => (
                      <div
                        key={s.label}
                        className="bg-slate-900/80 border border-cyan-400/20 rounded-xl p-2.5"
                      >
                        <div className="text-[10px] text-cyan-300/85 font-semibold">{s.label}</div>
                        <div className="text-xs font-bold text-white mt-0.5 leading-snug">
                          {s.val}
                        </div>
                      </div>
                    ))}
                  </div>

                  <div className="bg-slate-900/75 border border-cyan-400/20 rounded-2xl p-4 mb-3.5">
                    <h3 className="font-display text-xs font-bold text-cyan-300 tracking-wider mb-1.5">
                      🔬 Karakteristik Utama
                    </h3>
                    <p className="text-xs sm:text-sm text-slate-200 leading-relaxed">
                      {activePlanet.description}
                    </p>
                  </div>

                  <div className="bg-gradient-to-r from-amber-500/15 to-purple-500/15 border border-amber-400/40 rounded-2xl p-4 mb-5">
                    <h3 className="font-display text-xs font-bold text-amber-300 tracking-wider mb-1">
                      💡 Tahukah Kamu?
                    </h3>
                    <p className="text-xs sm:text-sm text-amber-100/95 leading-relaxed">
                      {activePlanet.funFact}
                    </p>
                  </div>

                  <div className="flex flex-wrap gap-2.5 justify-between items-center">
                    <div className="flex gap-2">
                      <button
                        type="button"
                        onClick={() => navigateTo('dashboard')}
                        className="btn-outline-neon px-4 py-2.5 rounded-xl text-xs font-bold whitespace-nowrap shrink-0 cursor-pointer"
                      >
                        ← Kembali
                      </button>
                      <button
                        type="button"
                        onClick={() => navigateTo('peta')}
                        className="btn-outline-neon px-4 py-2.5 rounded-xl text-xs font-bold whitespace-nowrap shrink-0 cursor-pointer"
                      >
                        🗺️ Peta Petualangan
                      </button>
                    </div>
                    <button
                      type="button"
                      onClick={() => openMission(currentPlanetIndex)}
                      className="btn-neon px-5 py-2.5 rounded-xl font-display font-bold text-xs sm:text-sm text-white whitespace-nowrap shrink-0 cursor-pointer"
                    >
                      {completedMissions[activePlanet.id]
                        ? '↺ Ulangi Misi Planet Ini'
                        : '🚀 Mulai Misi Planet Ini'}
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </section>
        )}

        {/* HALAMAN 7: MISI PETUALANGAN */}
        {currentPage === 'misi' && (
          <section className="page-fade-in min-h-screen pt-16 pb-16 px-3 sm:px-5">
            <div className="max-w-5xl mx-auto">
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-center">
                <div className="lg:col-span-4 h-44 sm:h-52 lg:h-96 pointer-events-none flex items-end lg:items-center justify-center">
                  <div className="cockpit-panel px-4 py-2 rounded-2xl text-center">
                    <div className="font-display text-xs font-bold text-cyan-300">
                      Misi {activePlanet.name}
                    </div>
                    <div className="text-xs text-slate-200 mt-0.5 tabular-nums">
                      Tantangan {missionStep + 1} dari 2
                    </div>
                  </div>
                </div>

                <div className="lg:col-span-8 cockpit-panel rounded-3xl p-5 sm:p-7 pointer-events-auto">
                  <div className="flex flex-wrap items-center justify-between gap-2 border-b border-cyan-400/25 pb-4 mb-4">
                    <div>
                      <span className="text-xs font-display tracking-wider text-amber-300">
                        Misi Eksplorasi Luar Angkasa
                      </span>
                      <h2 className="font-display text-xl sm:text-2xl font-extrabold text-white mt-0.5">
                        {activePlanet.mission.title}
                      </h2>
                    </div>
                    <button
                      type="button"
                      onClick={() => openMaterial(currentPlanetIndex)}
                      className="btn-outline-neon px-3 py-1.5 rounded-xl text-xs font-bold whitespace-nowrap shrink-0 cursor-pointer"
                    >
                      📖 Baca Materi
                    </button>
                  </div>

                  <div className="bg-cyan-500/10 border border-cyan-400/30 rounded-2xl p-3.5 mb-4 text-xs sm:text-sm text-cyan-100">
                    <b>🎯 Tujuan Misi:</b> {activePlanet.mission.objective}
                  </div>

                  {!missionDoneView ? (
                    <div>
                      <div className="flex items-center justify-between mb-2 tabular-nums">
                        <span className="text-xs font-bold text-purple-300">
                          Tantangan {missionStep + 1} / 2
                        </span>
                        <span className="text-xs font-bold text-amber-300">+15 Poin / Benar</span>
                      </div>
                      <p className="text-sm sm:text-base font-bold text-white mb-4 leading-relaxed">
                        {activeMissionQuestion.q}
                      </p>

                      <div className="space-y-2.5 mb-5">
                        {activeMissionQuestion.options.map((opt, idx) => {
                          const isSelected = missionSelected === idx;
                          const isCorrectOpt = idx === activeMissionQuestion.answer;
                          let styleClass =
                            'bg-slate-900/80 border-cyan-400/25 hover:border-cyan-300';
                          if (missionChecked) {
                            if (isCorrectOpt) {
                              styleClass = 'border-emerald-400 bg-emerald-500/25';
                            } else if (isSelected) {
                              styleClass = 'border-rose-400 bg-rose-500/25';
                            }
                          } else if (isSelected) {
                            styleClass = 'border-cyan-300 bg-cyan-500/20 ring-2 ring-cyan-400/40';
                          }

                          return (
                            <button
                              key={idx}
                              type="button"
                              onClick={() => handleSelectMissionOption(idx)}
                              className={`w-full text-left p-3.5 rounded-2xl border transition flex items-start gap-3 text-xs sm:text-sm cursor-pointer ${styleClass}`}
                            >
                              <span className="w-7 h-7 rounded-lg bg-slate-800 border border-cyan-400/35 font-display font-bold text-cyan-300 flex items-center justify-center shrink-0">
                                {letters[idx]}
                              </span>
                              <span className="text-slate-100 pt-0.5 leading-snug">{opt}</span>
                            </button>
                          );
                        })}
                      </div>

                      {missionChecked && (
                        <div
                          className={`rounded-2xl p-4 mb-4 text-xs sm:text-sm leading-relaxed border ${
                            missionSelected === activeMissionQuestion.answer
                              ? 'bg-emerald-500/20 border-emerald-400/60 text-emerald-100'
                              : 'bg-rose-500/20 border-rose-400/60 text-rose-100'
                          }`}
                        >
                          <b
                            className={
                              missionSelected === activeMissionQuestion.answer
                                ? 'text-emerald-300'
                                : 'text-rose-300'
                            }
                          >
                            {missionSelected === activeMissionQuestion.answer
                              ? '✅ Jawaban Benar! (+15 Poin)'
                              : '❌ Kurang Tepat!'}
                          </b>
                          <br />
                          {activeMissionQuestion.explanation}
                        </div>
                      )}

                      <div className="flex flex-wrap items-center justify-between gap-3">
                        <button
                          type="button"
                          onClick={() => navigateTo('peta')}
                          className="btn-outline-neon px-4 py-2.5 rounded-xl text-xs font-bold whitespace-nowrap shrink-0 cursor-pointer"
                        >
                          ← Kembali ke Peta
                        </button>
                        <div className="flex gap-2">
                          {!missionChecked ? (
                            <button
                              type="button"
                              onClick={handleCheckMission}
                              className="btn-neon px-5 py-2.5 rounded-xl font-display font-bold text-xs sm:text-sm text-white whitespace-nowrap shrink-0 cursor-pointer"
                            >
                              ✓ Periksa Jawaban
                            </button>
                          ) : (
                            <button
                              type="button"
                              onClick={handleNextMissionStep}
                              className="btn-neon px-5 py-2.5 rounded-xl font-display font-bold text-xs sm:text-sm text-white whitespace-nowrap shrink-0 cursor-pointer"
                            >
                              {missionStep === 0 ? 'Lanjut Tantangan 2 →' : 'Selesaikan Misi ✓'}
                            </button>
                          )}
                        </div>
                      </div>
                    </div>
                  ) : (
                    <div className="text-center py-4">
                      <div className="w-16 h-16 mx-auto mb-3 rounded-full bg-emerald-500/20 border-2 border-emerald-400 flex items-center justify-center text-3xl">
                        🎉
                      </div>
                      <h3 className="font-display text-2xl font-extrabold text-emerald-300 mb-1">
                        MISI PLANET SELESAI!
                      </h3>
                      <p className="text-sm text-slate-200 mb-5">{missionDoneMsg}</p>
                      <div className="flex flex-wrap justify-center gap-3">
                        <button
                          type="button"
                          onClick={() => navigateTo('peta')}
                          className="btn-outline-neon px-5 py-3 rounded-2xl font-display font-bold text-xs sm:text-sm whitespace-nowrap shrink-0 cursor-pointer"
                        >
                          🗺️ Kembali ke Peta
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            if (currentPlanetIndex < PLANETS_DATA.length - 1) {
                              openMaterial(currentPlanetIndex + 1);
                            } else {
                              navigateTo('evaluasi');
                            }
                          }}
                          className="btn-neon px-6 py-3 rounded-2xl font-display font-bold text-xs sm:text-sm text-white whitespace-nowrap shrink-0 cursor-pointer"
                        >
                          {currentPlanetIndex < PLANETS_DATA.length - 1
                            ? `🚀 Lanjut ke ${PLANETS_DATA[currentPlanetIndex + 1].name} →`
                            : '📝 Lanjut ke Evaluasi Akhir →'}
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            </div>
          </section>
        )}

        {/* HALAMAN 8: EVALUASI PEMBELAJARAN */}
        {currentPage === 'evaluasi' && (
          <section className="page-fade-in min-h-screen pt-20 pb-14 px-4">
            <div className="max-w-3xl mx-auto pointer-events-auto">
              <div className="cockpit-panel rounded-3xl p-5 sm:p-7">
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-cyan-400/25 pb-4 mb-5">
                  <div>
                    <span className="text-xs font-display tracking-wider text-purple-300">
                      Evaluasi Akhir Tata Surya
                    </span>
                    <h2 className="font-display text-xl sm:text-2xl font-extrabold text-white mt-0.5">
                      UJI KOMPETENSI ASTRONAUT
                    </h2>
                  </div>
                  <div className="flex items-center gap-3 text-xs font-bold tabular-nums">
                    <span
                      className={
                        activeEvalQuestion.level === 'Mudah'
                          ? 'text-emerald-300'
                          : activeEvalQuestion.level === 'Sedang'
                            ? 'text-amber-300'
                            : 'text-rose-300'
                      }
                    >
                      Tingkat: {activeEvalQuestion.level}
                    </span>
                    <span className="text-slate-500">·</span>
                    <span className="font-display text-cyan-200">
                      Soal {evalIndex + 1} / {EVALUATION_QUESTIONS.length}
                    </span>
                  </div>
                </div>

                <div className="w-full h-2.5 rounded-full bg-slate-800 mb-5 overflow-hidden">
                  <div
                    className="h-full bg-gradient-to-r from-cyan-400 via-purple-400 to-pink-400 transition-all duration-300"
                    style={{
                      width: `${((evalIndex + 1) / EVALUATION_QUESTIONS.length) * 100}%`,
                    }}
                  />
                </div>

                <p className="text-sm sm:text-base font-bold text-white mb-5 leading-relaxed">
                  {evalIndex + 1}. {activeEvalQuestion.q}
                </p>

                <div className="space-y-2.5 mb-5">
                  {activeEvalQuestion.options.map((opt, idx) => {
                    const isSelected = evalSelected === idx;
                    const isCorrectOpt = idx === activeEvalQuestion.answer;
                    let styleClass = 'bg-slate-900/80 border-cyan-400/25 hover:border-cyan-300';
                    if (evalChecked) {
                      if (isCorrectOpt) {
                        styleClass = 'border-emerald-400 bg-emerald-500/25';
                      } else if (isSelected) {
                        styleClass = 'border-rose-400 bg-rose-500/25';
                      }
                    } else if (isSelected) {
                      styleClass = 'border-cyan-300 bg-cyan-500/20 ring-2 ring-cyan-400/40';
                    }

                    return (
                      <button
                        key={idx}
                        type="button"
                        onClick={() => handleSelectEvalOption(idx)}
                        className={`w-full text-left p-3.5 rounded-2xl border transition flex items-start gap-3 text-xs sm:text-sm cursor-pointer ${styleClass}`}
                      >
                        <span className="w-7 h-7 rounded-lg bg-slate-800 border border-cyan-400/35 font-display font-bold text-cyan-300 flex items-center justify-center shrink-0">
                          {letters[idx]}
                        </span>
                        <span className="text-slate-100 pt-0.5 leading-snug">{opt}</span>
                      </button>
                    );
                  })}
                </div>

                {evalChecked && (
                  <div
                    className={`rounded-2xl p-4 mb-5 text-xs sm:text-sm leading-relaxed border ${
                      evalSelected === activeEvalQuestion.answer
                        ? 'bg-emerald-500/20 border-emerald-400/60 text-emerald-100'
                        : 'bg-rose-500/20 border-rose-400/60 text-rose-100'
                    }`}
                  >
                    <b
                      className={
                        evalSelected === activeEvalQuestion.answer
                          ? 'text-emerald-300'
                          : 'text-rose-300'
                      }
                    >
                      {evalSelected === activeEvalQuestion.answer
                        ? '✅ Tepat Sekali! (+10 Poin)'
                        : '❌ Belum Tepat!'}
                    </b>
                    <br />
                    {activeEvalQuestion.explanation}
                  </div>
                )}

                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div className="flex gap-2">
                    <button
                      type="button"
                      onClick={() => navigateTo('dashboard')}
                      className="btn-outline-neon px-4 py-2.5 rounded-xl text-xs font-bold whitespace-nowrap shrink-0 cursor-pointer"
                    >
                      ← Menu
                    </button>
                    <button
                      type="button"
                      onClick={confirmRestartEval}
                      className="btn-outline-neon px-4 py-2.5 rounded-xl text-xs font-bold text-amber-200 whitespace-nowrap shrink-0 cursor-pointer"
                    >
                      ↺ Ulangi
                    </button>
                  </div>
                  <div className="flex gap-2">
                    {!evalChecked ? (
                      <button
                        type="button"
                        onClick={handleCheckEval}
                        className="btn-neon px-5 py-2.5 rounded-xl font-display font-bold text-xs sm:text-sm text-white whitespace-nowrap shrink-0 cursor-pointer"
                      >
                        ✓ Periksa Jawaban
                      </button>
                    ) : (
                      <button
                        type="button"
                        onClick={handleNextEval}
                        className="btn-neon px-5 py-2.5 rounded-xl font-display font-bold text-xs sm:text-sm text-white whitespace-nowrap shrink-0 cursor-pointer"
                      >
                        {evalIndex < EVALUATION_QUESTIONS.length - 1
                          ? 'Selanjutnya →'
                          : 'Selesai & Lihat Hasil 🏆'}
                      </button>
                    )}
                  </div>
                </div>
              </div>
            </div>
          </section>
        )}

        {/* HALAMAN 9: HASIL PETUALANGAN */}
        {currentPage === 'hasil' && (
          <section className="page-fade-in min-h-screen pt-20 pb-14 px-4">
            <div className="max-w-3xl mx-auto pointer-events-auto">
              <div className="cockpit-panel rounded-3xl p-6 sm:p-8 text-center border-cyan-400/50 relative overflow-hidden">
                <div className="text-cyan-300 font-display text-xs font-bold tracking-wider mb-2">
                  Laporan Akhir Misi Luar Angkasa
                </div>
                <h2 className="font-display text-2xl sm:text-3xl font-black text-white title-glow mb-1">
                  HASIL PETUALANGAN
                </h2>
                <p className="text-sm text-slate-300 mb-6">
                  Astronaut: <span className="font-bold text-cyan-300">{studentName}</span>
                </p>

                <div className="w-32 h-32 mx-auto mb-3 flex items-center justify-center">
                  <RankBadgeSvg
                    primaryColor={resultsSummary.primaryCol}
                    accentColor={resultsSummary.accentCol}
                    iconEmoji={resultsSummary.iconEmoji}
                  />
                </div>
                <div className="font-display text-xl sm:text-2xl font-black text-amber-300 mb-1">
                  {resultsSummary.rank}
                </div>
                <p className="text-xs sm:text-sm text-slate-300 max-w-md mx-auto mb-6">
                  {resultsSummary.desc}
                </p>

                <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 mb-7 text-left tabular-nums">
                  <div className="bg-slate-900/80 border border-cyan-400/25 rounded-2xl p-3.5 text-center">
                    <div className="text-[11px] text-slate-400">Misi Diselesaikan</div>
                    <div className="font-display text-xl font-black text-emerald-300 mt-0.5">
                      {doneMissionsCount} / 8
                    </div>
                  </div>
                  <div className="bg-slate-900/80 border border-cyan-400/25 rounded-2xl p-3.5 text-center">
                    <div className="text-[11px] text-slate-400">Total Jawaban Benar</div>
                    <div className="font-display text-xl font-black text-cyan-300 mt-0.5">
                      {resultsSummary.totalCorrect}
                    </div>
                  </div>
                  <div className="bg-slate-900/80 border border-cyan-400/25 rounded-2xl p-3.5 text-center">
                    <div className="text-[11px] text-slate-400">Total Jawaban Salah</div>
                    <div className="font-display text-xl font-black text-rose-400 mt-0.5">
                      {resultsSummary.totalWrong}
                    </div>
                  </div>
                  <div className="bg-slate-900/80 border border-amber-400/35 rounded-2xl p-3.5 text-center">
                    <div className="text-[11px] text-slate-400">Skor Akhir</div>
                    <div className="font-display text-xl font-black text-amber-300 mt-0.5">
                      {score}
                    </div>
                  </div>
                  <div className="bg-slate-900/80 border border-purple-400/35 rounded-2xl p-3.5 text-center col-span-2">
                    <div className="text-[11px] text-slate-400">Persentase Keberhasilan</div>
                    <div className="font-display text-xl font-black text-purple-300 mt-0.5">
                      {resultsSummary.percent}%
                    </div>
                  </div>
                </div>

                <div className="flex flex-wrap justify-center gap-3">
                  <button
                    type="button"
                    onClick={confirmResetAll}
                    className="btn-outline-neon px-6 py-3.5 rounded-2xl font-display font-bold text-xs sm:text-sm text-rose-200 border-rose-400/50 hover:bg-rose-500/20 whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    ↺ ULANGI PETUALANGAN
                  </button>
                  <button
                    type="button"
                    onClick={() => navigateTo('dashboard')}
                    className="btn-neon px-7 py-3.5 rounded-2xl font-display font-bold text-xs sm:text-sm text-white whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    🏠 KEMBALI KE MENU UTAMA
                  </button>
                </div>
              </div>
            </div>
          </section>
        )}
      </main>
    </div>
  );
}
