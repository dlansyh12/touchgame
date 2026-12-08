// Next, React
import { FC, useState } from 'react';
import pkg from '../../../package.json';

// ❌ DO NOT EDIT ANYTHING ABOVE THIS LINE

export const HomeView: FC = () => {
  return (
    <div className="flex min-h-screen flex-col bg-black text-white">
      {/* HEADER – fake Scrolly feed tabs */}
      <header className="flex items-center justify-center border-b border-white/10 py-3">
        <div className="flex items-center gap-2 rounded-full bg-white/5 px-2 py-1 text-[11px]">
          <button className="rounded-full bg-slate-900 px-3 py-1 font-semibold text-white">
            Feed
          </button>
          <button className="rounded-full px-3 py-1 text-slate-400">
            Casino
          </button>
          <button className="rounded-full px-3 py-1 text-slate-400">
            Kids
          </button>
        </div>
      </header>

      {/* MAIN – central game area (phone frame) */}
      <main className="flex flex-1 items-center justify-center px-4 py-3">
        <div className="relative aspect-[9/16] w-full max-w-sm overflow-hidden rounded-3xl border border-white/10 bg-gradient-to-b from-slate-900 via-slate-950 to-slate-900 shadow-[0_0_40px_rgba(56,189,248,0.35)]">
          {/* Fake “feed card” top bar inside the phone */}
          <div className="flex items-center justify-between px-3 py-2 text-[10px] text-slate-400">
            <span className="rounded-full bg-white/5 px-2 py-1 text-[9px] uppercase tracking-wide">
              Scrolly Game
            </span>
            <span className="text-[9px] opacity-70">#NoCodeJam</span>
          </div>

          {/* The game lives INSIDE this phone frame */}
          <div className="flex h-[calc(100%-26px)] flex-col items-center justify-start px-3 pb-3 pt-1">
            <GameSandbox />
          </div>
        </div>
      </main>

      {/* FOOTER – tiny version text */}
      <footer className="flex h-5 items-center justify-center border-t border-white/10 px-2 text-[9px] text-slate-500">
        <span>Scrolly · v{pkg.version}</span>
      </footer>
    </div>
  );
};

// ✅ THIS IS THE ONLY PART YOU EDIT FOR THE JAM
// Replace this entire GameSandbox component with the one AI generates.
// Keep the name `GameSandbox` and the `FC` type.

const GameSandbox: FC = () => {
  const [score, setScore] = useState(0);
  const [gameOver, setGameOver] = useState(false);
  const [started, setStarted] = useState(false);

  const [targetPos, setTargetPos] = useState(50);
  const [zoneSize, setZoneSize] = useState(36);
  const [hitFlash, setHitFlash] = useState(false);
  const [feedback, setFeedback] = useState('');

  const [failPlayed, setFailPlayed] = useState(false);
  const [tapped, setTapped] = useState(false);
  const [bgmReady, setBgmReady] = useState(false);

  // TIME BAR
  const [timeFill, setTimeFill] = useState(0);
  const [ticking, setTicking] = useState(false);
  const [timeFailLocked, setTimeFailLocked] = useState(false);

  // ✅ STABLE DIFFICULTY (ANTI RANDOM)
  const [difficultyLevel, setDifficultyLevel] = useState(0);

  const feedbackWords = ['Perfect!', 'Good!', 'Nice!', 'Great!', 'Wow!'];

  const [bgmInstance] = useState<HTMLAudioElement | null>(
    typeof Audio !== 'undefined' ? new Audio('/sounds/bgm.mp3') : null
  );

  /* ================= BGM ================= */
  const setupAndPlayBgm = () => {
    if (!bgmInstance || bgmReady) return;
    bgmInstance.volume = 0.05;
    bgmInstance.loop = false;
    bgmInstance.onended = () => {
      if (!gameOver) bgmInstance.play().catch(() => {});
    };
    bgmInstance.play().catch(() => {});
    setBgmReady(true);
  };

  /* ================= FAIL ================= */
  const playFailSound = () => {
    if (failPlayed || typeof Audio === 'undefined') return;
    setFailPlayed(true);
    const failSound = new Audio(
      `/sounds/fail${Math.floor(Math.random() * 5) + 1}.mp3`
    );
    failSound.volume = 0.15;
    failSound.play().catch(() => {});
  };

  const endGame = () => {
    if (gameOver) return;
    setGameOver(true);
    playFailSound();
  };

  const resetGame = () => {
    setScore(0);
    setDifficultyLevel(0);
    setGameOver(false);
    setStarted(false);
    setTargetPos(50);
    setZoneSize(36);
    setHitFlash(false);
    setFeedback('');
    setFailPlayed(false);
    setTapped(false);
    setBgmReady(false);
    setTimeFill(0);
    setTicking(false);
    setTimeFailLocked(false);
  };

  /* ================= TIME BAR (CONSISTENT) ================= */
  if (started && !gameOver && !ticking && !timeFailLocked) {
    setTicking(true);
    setTimeout(() => {
      setTimeFill((t) => {
        if (timeFailLocked || gameOver) return t;

        let speed = 0.2;
        if (difficultyLevel === 1) speed = 0.35;
        if (difficultyLevel === 2) speed = 0.5;
        if (difficultyLevel === 3) speed = 0.75;

        const next = t + speed;

        if (next >= 100) {
          setTimeFailLocked(true);
          endGame();
          return 100;
        }
        return next;
      });
      setTicking(false);
    }, 80);
  }

  /* ================= TAP ================= */
  const handleTap = (e: any) => {
    if (e.type === 'touchstart') e.preventDefault();
    if (gameOver || tapped) return;

    setTapped(true);

    if (!started) {
      setStarted(true);
      setupAndPlayBgm();
    }

    const rect = e.currentTarget.getBoundingClientRect();
    const clientX =
      e.touches && e.touches[0] ? e.touches[0].clientX : e.clientX;
    const tapPercent = ((clientX - rect.left) / rect.width) * 100;

    const min = targetPos - zoneSize / 2;
    const max = targetPos + zoneSize / 2;

    if (tapPercent >= min && tapPercent <= max) {
      setScore((s) => {
        const nextScore = s + 1;

        // ✅ Difficulty naik HANYA saat threshold lewat
        if (nextScore >= 10 && difficultyLevel < 1) setDifficultyLevel(1);
        if (nextScore >= 25 && difficultyLevel < 2) setDifficultyLevel(2);
        if (nextScore >= 50 && difficultyLevel < 3) setDifficultyLevel(3);

        return nextScore;
      });

      setZoneSize((z) => Math.max(18, z - 1.4));
      setTargetPos(8 + Math.random() * 84);

      setTimeFill((t) => Math.max(0, t - 16));

      const word =
        feedbackWords[Math.floor(Math.random() * feedbackWords.length)];
      setFeedback(word);
      setTimeout(() => setFeedback(''), 700);

      setHitFlash(true);
      setTimeout(() => setHitFlash(false), 140);

      if (typeof Audio !== 'undefined') {
        const tap = new Audio('/sounds/tap.mp3');
        tap.volume = 0.15;
        tap.play().catch(() => {});
      }
    } else {
      endGame();
    }

    setTimeout(() => setTapped(false), 90);
  };

  return (
    <div className="relative flex h-full w-full flex-col items-center justify-center overflow-hidden bg-gradient-to-b from-[#0b0f1a] via-[#0a0d14] to-black p-4">
      <div className="pointer-events-none absolute -top-32 left-1/2 h-96 w-96 -translate-x-1/2 rounded-full bg-emerald-400/10 blur-3xl" />
      <div className="pointer-events-none absolute bottom-0 right-0 h-72 w-72 rounded-full bg-indigo-500/10 blur-3xl" />

      <div className="mb-3 text-[11px] tracking-[0.35em] text-slate-400">
        SCORE <span className="ml-1 font-semibold text-white">{score}</span>
      </div>

      {/* TIME BAR */}
      {started && !gameOver && (
        <div className="mb-3 w-full max-w-md">
          <div className="relative h-2 w-full overflow-hidden rounded-full bg-slate-800">
            <div
              className="absolute top-0 bottom-0 bg-gradient-to-r from-red-500 via-orange-400 to-red-500 transition-all"
              style={{
                left: `${50 - timeFill / 2}%`,
                right: `${50 - timeFill / 2}%`,
              }}
            />
          </div>
        </div>
      )}

      {/* GAME AREA */}
      <div
        className="relative w-full max-w-md"
        onClick={handleTap}
        onTouchStart={handleTap}
      >
        <div
          className={`relative flex h-56 w-full items-center justify-center rounded-[30px] bg-gradient-to-br from-[#121826] via-[#0f1422] to-black shadow-[0_20px_60px_rgba(0,0,0,0.6)] transition-transform active:scale-[0.985] ${
            hitFlash ? 'ring-4 ring-emerald-400/60' : ''
          }`}
        >
          <div className="absolute inset-0 rounded-[30px] bg-gradient-to-br from-white/5 to-transparent" />

          {hitFlash && (
            <div className="pointer-events-none absolute inset-0 rounded-[30px] bg-emerald-400/20 animate-ping" />
          )}

          <div
            className="absolute top-0 h-full rounded-2xl bg-gradient-to-b from-emerald-300 via-emerald-400 to-emerald-600 shadow-[0_0_28px_rgba(16,185,129,0.45)] transition-all duration-200"
            style={{
              width: `${zoneSize}%`,
              left: `${targetPos - zoneSize / 2}%`,
            }}
          />

          <div className="pointer-events-none absolute h-full w-[2px] bg-white/30" />

          {!started && !gameOver && (
            <span className="relative z-10 text-sm font-semibold tracking-[0.15em] text-white/90">
              TAP TO START
            </span>
          )}

          {feedback && (
            <span className="absolute top-4 text-sm font-bold text-emerald-400 drop-shadow-md animate-fade">
              {feedback}
            </span>
          )}
        </div>
      </div>

      {!gameOver && (
        <div className="mt-4 text-[11px] tracking-wide text-slate-400 text-center">
          Stay fast — don’t let the bar fill
        </div>
      )}

      {gameOver && (
        <div className="absolute inset-0 flex flex-col items-center justify-center gap-3 bg-black/70 backdrop-blur-sm">
          <div className="text-lg font-bold tracking-widest text-red-400">
            GAME OVER
          </div>
          <div className="text-sm font-semibold text-white">
            SCORE: {score}
          </div>
          <button
            onClick={resetGame}
            className="mt-2 rounded-full bg-white px-3 py-1.5 text-xs font-semibold tracking-widest text-black transition hover:bg-slate-100 active:scale-95"
          >
            PLAY AGAIN
          </button>
        </div>
      )}

      <style jsx>{`
        .animate-fade {
          animation: fade 0.7s forwards;
        }
        @keyframes fade {
          0% {
            opacity: 1;
            transform: translateY(0);
          }
          100% {
            opacity: 0;
            transform: translateY(-10px);
          }
        }
      `}</style>
    </div>
  );
};