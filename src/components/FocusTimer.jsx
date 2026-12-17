import { useEffect, useRef, useState } from 'react';
import { Coffee, Pause, Play, RotateCcw } from 'lucide-react';

const START_DELAY_MS = 10000;
const RING_R = 15;
const RING_C = 2 * Math.PI * RING_R;

// Focus length by grade: 15 min up to grade 5, 25 min for 6 to 9, else 30.
const focusSecondsForGrade = (grade) => {
  const n = typeof grade === 'number' ? grade : String(grade ?? '').trim().toLowerCase();
  if (n === 'k') return 15 * 60;
  const num = Number(n);
  if (n !== '' && !Number.isNaN(num)) {
    if (num <= 5) return 15 * 60;
    if (num <= 9) return 25 * 60;
  }
  return 30 * 60;
};

const formatTime = (s) => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;

/**
 * Compact study timer for the study page's top bar. Starts counting down
 * 10 seconds after the page opens (or when the student presses play), then shows a break reminder when time is up.
 */
const FocusTimer = ({ grade }) => {
  const total = focusSecondsForGrade(grade);
  const [timeLeft, setTimeLeft] = useState(total);
  const [running, setRunning] = useState(false);
  const [started, setStarted] = useState(false);
  const [showBreak, setShowBreak] = useState(false);
  const startRef = useRef(null);
  const breakButtonRef = useRef(null);

  const scheduleStart = () => {
    clearTimeout(startRef.current);
    startRef.current = setTimeout(() => {
      setRunning(true);
      setStarted(true);
    }, START_DELAY_MS);
  };

  useEffect(() => {
    setTimeLeft(total);
    scheduleStart();
    return () => clearTimeout(startRef.current);
  }, [total]);

  useEffect(() => {
    if (!running) return undefined;
    const id = setInterval(() => {
      setTimeLeft((prev) => {
        if (prev <= 1) {
          setRunning(false);
          setShowBreak(true);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(id);
  }, [running]);

  useEffect(() => {
    if (showBreak) breakButtonRef.current?.focus();
  }, [showBreak]);

  const reset = () => {
    setRunning(false);
    setStarted(false);
    setShowBreak(false);
    setTimeLeft(total);
    scheduleStart();
  };

  const togglePause = () => {
    if (!started) {
      // Start now instead of waiting for the delay.
      clearTimeout(startRef.current);
      setStarted(true);
      setRunning(true);
      return;
    }
    setRunning((r) => !r);
  };

  const done = (total - timeLeft) / total;
  const label = !started ? 'Ready' : running ? 'Focus' : 'Paused';
  const minutes = Math.floor(timeLeft / 60);
  const seconds = timeLeft % 60;

  return (
    <>
      <div
        role="timer"
        aria-label={`Study timer, ${minutes} minutes ${seconds} seconds left, ${label.toLowerCase()}`}
        className="flex h-11 flex-none items-center gap-1 rounded-xl border border-[var(--line)] bg-[var(--surface)] pl-3 pr-1"
      >
        <svg width="26" height="26" viewBox="0 0 36 36" aria-hidden="true" className="flex-none">
          <circle cx="18" cy="18" r={RING_R} fill="none" stroke="var(--chip)" strokeWidth="4" />
          <circle
            cx="18" cy="18" r={RING_R} fill="none" stroke="var(--accent)" strokeWidth="4" strokeLinecap="round"
            strokeDasharray={`${(RING_C * done).toFixed(2)} ${RING_C.toFixed(2)}`}
            transform="rotate(-90 18 18)"
          />
        </svg>
        <span className="ml-1 hidden text-sm text-[var(--muted)] sm:inline">{label}</span>
        <span className="mx-1 text-[17px] font-bold tabular-nums" aria-hidden="true">{formatTime(timeLeft)}</span>
        <button
          type="button"
          onClick={togglePause}
          aria-label={running ? 'Pause timer' : 'Start timer'}
          className="grid h-9 w-9 place-items-center rounded-lg text-[var(--muted)] transition-colors hover:bg-[var(--hover)] hover:text-[var(--ink)]"
        >
          {running ? <Pause className="h-[18px] w-[18px]" aria-hidden="true" /> : <Play className="h-[18px] w-[18px]" aria-hidden="true" />}
        </button>
        <button
            type="button"
            onClick={reset}
            aria-label="Restart timer"
            className="hidden h-9 w-9 place-items-center rounded-lg text-[var(--muted)] transition-colors hover:bg-[var(--hover)] hover:text-[var(--ink)] sm:grid"
          >
            <RotateCcw className="h-[18px] w-[18px]" aria-hidden="true" />
          </button>
      </div>

      {showBreak && (
        <div className="fixed inset-0 z-50 grid place-items-center bg-[var(--overlay)] p-5">
          <div
            role="alertdialog"
            aria-modal="true"
            aria-labelledby="break-title"
            aria-describedby="break-desc"
            className="w-full max-w-sm rounded-2xl border border-[var(--line)] bg-[var(--surface)] p-7 text-center text-[var(--ink)] shadow-2xl"
          >
            <span className="mx-auto mb-4 grid h-14 w-14 place-items-center rounded-2xl bg-[var(--accent-soft)] text-[var(--accent-ink)]">
              <Coffee className="h-7 w-7" aria-hidden="true" />
            </span>
            <h2 id="break-title" className="m-0 text-2xl font-extrabold">Time for a brain break</h2>
            <p id="break-desc" className="mb-6 mt-2 text-base text-[var(--muted)]">
              Great focus! Stand up, stretch and get some water, then come back for another round.
            </p>
            <button
              ref={breakButtonRef}
              type="button"
              onClick={reset}
              className="inline-flex h-12 items-center justify-center rounded-xl bg-[var(--accent)] px-6 text-base font-semibold text-white transition-colors hover:bg-[var(--accent-hover)]"
            >
              Start a new round
            </button>
          </div>
        </div>
      )}
    </>
  );
};

export default FocusTimer;
