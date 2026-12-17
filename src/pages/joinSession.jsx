import { ChevronLeft, Moon, Sun } from 'lucide-react';
import { Link } from 'react-router-dom';
import SessionInvites from '../components/SessionInvites';
import { useSessionInvites } from '../hooks/useSessionInvites';
import { THEMES, iconButton, useDarkMode } from '../theme/appTheme';

/** The student's tutoring sessions: live ones to join and upcoming ones. */
const JoinSession = () => {
  const [darkMode, setDarkMode] = useDarkMode();
  const { invites, loading, error, joining, join } = useSessionInvites();

  return (
    <div style={THEMES[darkMode ? 'dark' : 'light']} className="min-h-screen bg-[var(--bg)] font-['Inter',system-ui,sans-serif] text-[var(--ink)]">
      <header className="border-b border-[var(--line)] bg-[var(--surface)]">
        <div className="mx-auto flex max-w-[1200px] items-center justify-between gap-4 px-4 py-3.5 sm:px-6">
          <Link to="/dashboard" className={iconButton} aria-label="Back to dashboard">
            <ChevronLeft className="h-[22px] w-[22px]" aria-hidden="true" />
          </Link>
          <button type="button" className={iconButton} onClick={() => setDarkMode((d) => !d)} aria-label={darkMode ? 'Switch to light mode' : 'Switch to dark mode'}>
            {darkMode ? <Sun className="h-5 w-5" aria-hidden="true" /> : <Moon className="h-5 w-5" aria-hidden="true" />}
          </button>
        </div>
      </header>
      <main className="mx-auto flex max-w-[1200px] flex-col gap-5 px-4 pb-14 pt-9 sm:px-6">
        <div>
          <h1 className="m-0 text-[32px] font-extrabold leading-tight tracking-tight sm:text-[40px]">Tutoring sessions</h1>
          <p className="m-0 mt-2 text-[17px] text-[var(--muted)]">When your tutor invites you to a live session, it shows up here.</p>
        </div>
        {error && <p role="alert" className="m-0 rounded-xl bg-[var(--danger-soft)] px-3 py-2 text-sm font-medium text-[var(--danger)]">{error}</p>}
        {loading ? (
          <p className="m-0 text-[var(--muted)]">Loading…</p>
        ) : invites.length === 0 ? (
          !error && <p className="m-0 rounded-[18px] border border-dashed border-[var(--line)] p-6 text-[var(--muted)]">No sessions right now. Check back when your tutor sends an invite.</p>
        ) : (
          <SessionInvites invites={invites} joining={joining} onJoin={join} />
        )}
      </main>
    </div>
  );
};

export default JoinSession;
