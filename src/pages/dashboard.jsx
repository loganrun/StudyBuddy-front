import { useEffect, useMemo, useState } from 'react';
import {
  ArrowRight,
  Brain,
  Check,
  Clock,
  FileText,
  Flame,
  GraduationCap,
  LogOut,
  Moon,
  MoreHorizontal,
  Pencil,
  Plus,
  Search,
  Settings,
  Sun,
  Trash2,
  Video,
} from 'lucide-react';
import { useDispatch, useSelector } from 'react-redux';
import { Link, useNavigate } from 'react-router-dom';
import DeleteConfirmationDialog from '../components/DeleteConfirmationDialog';
import NotebookDialog from '../components/NotebookDialog';
import SettingsPanel from '../components/SettingsPanel';
import SubjectRequestNotice from '../components/SubjectRequestNotice';
import TeacherInvites from '../components/TeacherInvites';
import { getSubjectIcon } from '../utils/subjectIcons';
import { useDashboardStreak } from '../hooks/useDashboardStreak';
import { useSessionInvites } from '../hooks/useSessionInvites';
import SessionInvites from '../components/SessionInvites';
import { deleteNotebook, logoutSuccess, logoutError } from '../reducers/authReducer';
import { THEMES, subjectColor, iconButton, primaryButton, useDarkMode } from '../theme/appTheme';

const DAY_LETTERS = ['S', 'M', 'T', 'W', 'T', 'F', 'S'];

const startOfDay = (d) => new Date(d.getFullYear(), d.getMonth(), d.getDate());

// Whole calendar days between a date and today (0 = today), or null.
const daysAgo = (value) => {
  if (!value) return null;
  const then = new Date(value);
  if (Number.isNaN(then.getTime())) return null;
  return Math.round((startOfDay(new Date()) - startOfDay(then)) / 86400000);
};

const describeDays = (d) => {
  if (d === null) return 'Not opened yet';
  if (d <= 0) return 'Today';
  if (d === 1) return 'Yesterday';
  if (d < 7) return `${d} days ago`;
  if (d < 14) return 'Last week';
  if (d < 60) return `${Math.floor(d / 7)} weeks ago`;
  return `${Math.floor(d / 30)} months ago`;
};

const greetingFor = (hour) => (hour < 12 ? 'Good morning' : hour < 18 ? 'Good afternoon' : 'Good evening');

const StudentDashboard = () => {
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const user = useSelector((state) => state.auth.user.payload.user);

  const [darkMode, setDarkMode] = useDarkMode();
  const sessionInvites = useSessionInvites();
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [notebookForm, setNotebookForm] = useState(null); // { notebook } to edit, {} to create
  const [showDeleteDialog, setShowDeleteDialog] = useState(false);
  const [notebookToDelete, setNotebookToDelete] = useState(null);
  const [isDeleting, setIsDeleting] = useState(false);
  const [openMenuId, setOpenMenuId] = useState(null);
  const [query, setQuery] = useState('');
  const [sort, setSort] = useState('recent');

  // Close a notebook's options menu on outside click or Escape.
  useEffect(() => {
    if (!openMenuId) return;
    const close = (e) => {
      if (e.type === 'keydown' && e.key !== 'Escape') return;
      if (e.type === 'mousedown' && e.target.closest?.('[data-notebook-menu]')) return;
      setOpenMenuId(null);
    };
    document.addEventListener('mousedown', close);
    document.addEventListener('keydown', close);
    return () => {
      document.removeEventListener('mousedown', close);
      document.removeEventListener('keydown', close);
    };
  }, [openMenuId]);

  const streak = useDashboardStreak({
    userId: user.id,
    current: user.currentStreak,
    longest: user.longestStreak,
    lastStudyDate: user.lastActivityDate,
  });

  const notebooks = useMemo(
    () =>
      (user.notebooks || []).map((nb) => {
        const days = daysAgo(nb.lastActivityDate);
        const noteCount = Array.isArray(nb.notes) ? nb.notes.length : 0;
        return {
          raw: nb,
          _id: nb._id,
          name: nb.name,
          subject: nb.subject,
          Icon: getSubjectIcon(nb.subject),
          color: subjectColor(nb.subject),
          days,
          when: describeDays(days),
          noteCount,
          notesLabel: `${noteCount} ${noteCount === 1 ? 'note' : 'notes'}`,
          currentStreak: nb.currentStreak || 0,
          createdAt: nb.createdAt,
        };
      }),
    [user.notebooks]
  );

  const visibleNotebooks = useMemo(() => {
    const needle = query.trim().toLowerCase();
    const list = notebooks.filter(
      (nb) => !needle || `${nb.name} ${nb.subject}`.toLowerCase().includes(needle)
    );
    const rank = (d) => (d === null ? Infinity : d);
    if (sort === 'recent') list.sort((a, b) => rank(a.days) - rank(b.days));
    if (sort === 'az') list.sort((a, b) => a.name.localeCompare(b.name));
    if (sort === 'subject') list.sort((a, b) => a.subject.localeCompare(b.subject) || a.name.localeCompare(b.name));
    return list;
  }, [notebooks, query, sort]);

  // The notebook to resume: most recently studied, else the newest one.
  const resume = useMemo(() => {
    const studied = notebooks.filter((nb) => nb.days !== null).sort((a, b) => a.days - b.days);
    if (studied.length) return { nb: studied[0], studied: true };
    const newest = [...notebooks].sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))[0];
    return newest ? { nb: newest, studied: false } : null;
  }, [notebooks]);

  const totalNotes = notebooks.reduce((sum, nb) => sum + nb.noteCount, 0);

  // Last 7 days; a day is checked when it falls inside the current streak.
  const week = useMemo(() => {
    const lastDays = daysAgo(streak.lastStudyDate);
    const today = startOfDay(new Date());
    return Array.from({ length: 7 }, (_, i) => {
      const offset = 6 - i;
      const date = new Date(today.getFullYear(), today.getMonth(), today.getDate() - offset);
      const lit = lastDays !== null && streak.current > 0 && offset >= lastDays && offset < lastDays + streak.current;
      return { key: offset, letter: DAY_LETTERS[date.getDay()], lit, isToday: offset === 0, date };
    });
  }, [streak]);

  const now = new Date();
  const initials = `${user.firstName?.[0] || ''}${user.lastName?.[0] || ''}`.toUpperCase();
  const gradeLabel = user.grade !== undefined && user.grade !== null && user.grade !== '' ? `Grade ${user.grade}. ` : '';

  const openNotebook = (nb) => {
    const raw = nb.raw;
    navigate('/study', {
      state: {
        subject: raw.subject,
        name: raw.name,
        url: raw.url || '',
        transcript: raw.transcript || '',
        date: new Date(raw.createdAt).toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' }),
        _id: raw._id,
        notes: raw.notes || [],
        homework: raw.homework || [],
        owner: raw.owner,
        userId: user.id,
        currentStreak: raw.currentStreak || 0,
        longestStreak: raw.longestStreak || 0,
        lastActivityDate: raw.lastActivityDate || null,
      },
    });
  };

  const editNotebook = (nb) => {
    setOpenMenuId(null);
    setNotebookForm({ notebook: nb.raw });
  };

  const askDelete = (nb) => {
    setOpenMenuId(null);
    setNotebookToDelete(nb);
    setShowDeleteDialog(true);
  };

  const handleDeleteConfirm = async () => {
    if (!notebookToDelete) return;
    setIsDeleting(true);
    try {
      // TODO: Add API call to delete notebook from backend
      dispatch(deleteNotebook(notebookToDelete._id));
      setShowDeleteDialog(false);
      setNotebookToDelete(null);
    } catch (error) {
      console.error('Error deleting notebook:', error);
    } finally {
      setIsDeleting(false);
    }
  };

  const handleDeleteCancel = () => {
    setShowDeleteDialog(false);
    setNotebookToDelete(null);
    setIsDeleting(false);
  };

  const handleLogout = () => {
    try {
      dispatch(logoutSuccess());
      navigate('/');
    } catch (error) {
      dispatch(logoutError({ error }));
    }
  };

  return (
    <div
      style={THEMES[darkMode ? 'dark' : 'light']}
      className="min-h-screen bg-[var(--bg)] font-['Inter',system-ui,sans-serif] text-[var(--ink)]"
    >
      {/* Header */}
      <header className="border-b border-[var(--line)] bg-[var(--surface)]">
        <div className="mx-auto flex max-w-[1200px] flex-wrap items-center justify-between gap-4 px-4 py-3.5 sm:px-6">
          <Link to="/dashboard" className="flex items-center gap-2.5 text-[var(--ink)] no-underline">
            <span className="grid h-10 w-10 place-items-center rounded-xl bg-[var(--accent)]">
              <Brain className="h-6 w-6 text-white" aria-hidden="true" />
            </span>
            <span className="text-xl font-extrabold tracking-tight">Study Buddy</span>
          </Link>

          <nav aria-label="Account" className="flex flex-wrap items-center gap-2">
            <Link to="/joinsession" className={`${primaryButton} h-11 px-[18px] text-[15px]`}>
              <Video className="h-[18px] w-[18px]" aria-hidden="true" />
              Join a tutoring session
            </Link>
            <Link
              to="/teachers"
              className="inline-flex h-11 items-center gap-2 rounded-xl border border-[var(--line)] bg-[var(--surface)] px-4 text-[15px] font-semibold text-[var(--ink)] no-underline transition-colors hover:bg-[var(--hover)] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent)]"
            >
              <GraduationCap className="h-[18px] w-[18px]" aria-hidden="true" />
              My teachers
            </Link>
            <button
              type="button"
              onClick={() => setDarkMode((d) => !d)}
              aria-label={darkMode ? 'Switch to light mode' : 'Switch to dark mode'}
              className={iconButton}
            >
              {darkMode ? <Sun className="h-5 w-5" aria-hidden="true" /> : <Moon className="h-5 w-5" aria-hidden="true" />}
            </button>
            <button type="button" onClick={() => setIsMenuOpen((o) => !o)} aria-label="Settings" className={iconButton}>
              <Settings className="h-5 w-5" aria-hidden="true" />
            </button>
            {initials && (
              <span
                title={`${user.firstName || ''} ${user.lastName || ''}`.trim()}
                className="grid h-11 w-11 place-items-center rounded-full bg-[var(--accent-soft)] text-[15px] font-bold text-[var(--accent-ink)]"
              >
                {initials}
              </span>
            )}
            <button type="button" onClick={handleLogout} aria-label="Log out" className={iconButton}>
              <LogOut className="h-5 w-5" aria-hidden="true" />
            </button>
          </nav>
        </div>
      </header>

      <SettingsPanel
        isOpen={isMenuOpen}
        onClose={() => setIsMenuOpen(false)}
        darkMode={darkMode}
        onDarkModeChange={setDarkMode}
        showBackgroundSelection={false}
      />

      <main className="mx-auto flex max-w-[1200px] flex-col gap-10 px-4 pb-14 pt-9 sm:px-6">
        {/* Greeting, resume and streak */}
        <section className="flex flex-wrap items-stretch gap-5">
          <div className="flex min-w-0 flex-[999_1_560px] flex-col gap-5">
            <div>
              <p className="mb-1.5 text-[15px] text-[var(--muted)]">
                {now.toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' })}
              </p>
              <h1 className="text-[clamp(32px,5vw,44px)] font-extrabold leading-[1.08] tracking-tight">
                {greetingFor(now.getHours())}
                {user.firstName ? `, ${user.firstName}` : ''}
              </h1>
              <p className="mt-2.5 text-[17px] text-[var(--muted)]">
                {gradeLabel}Pick a notebook to keep studying, or join your tutor.
              </p>
            </div>

            {resume ? (
              <div className="flex flex-1 flex-wrap items-center gap-[18px] rounded-[20px] border border-[var(--line)] bg-[var(--surface)] p-5">
                <span
                  className="grid h-[72px] w-[72px] flex-none place-items-center rounded-[18px]"
                  style={{ background: resume.nb.color }}
                >
                  <resume.nb.Icon className="h-[34px] w-[34px] text-white" aria-hidden="true" />
                </span>
                <div className="min-w-0 flex-[1_1_240px]">
                  <p className="text-sm font-semibold text-[var(--accent-ink)]">
                    {resume.studied ? 'Pick up where you left off' : 'Ready to start?'}
                  </p>
                  <p className="mb-0.5 mt-1 text-[21px] font-bold leading-tight">{resume.nb.name}</p>
                  <p className="text-sm text-[var(--muted)]">
                    {resume.nb.subject} · {resume.nb.notesLabel}
                    {resume.studied ? ` · Studied ${resume.nb.when.toLowerCase()}` : ''}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => openNotebook(resume.nb)}
                  className={`${primaryButton} h-12 px-[22px] text-base`}
                >
                  {resume.studied ? 'Resume' : 'Start'}
                  <ArrowRight className="h-[18px] w-[18px]" aria-hidden="true" />
                </button>
              </div>
            ) : (
              <div className="flex flex-1 flex-wrap items-center gap-[18px] rounded-[20px] border border-[var(--line)] bg-[var(--surface)] p-5">
                <div className="min-w-0 flex-[1_1_240px]">
                  <p className="text-[21px] font-bold leading-tight">Make your first notebook</p>
                  <p className="mt-1 text-sm text-[var(--muted)]">
                    A notebook holds your notes and study tools for one class or topic.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setNotebookForm({})}
                  className={`${primaryButton} h-12 px-[22px] text-base`}
                >
                  <Plus className="h-[18px] w-[18px]" aria-hidden="true" />
                  New notebook
                </button>
              </div>
            )}
          </div>

          <div className="flex min-w-0 flex-[1_1_340px] flex-col gap-[18px] rounded-[20px] border border-[var(--line)] bg-[var(--surface)] p-[22px]">
            <div className="flex items-center gap-3.5">
              <span className="grid h-[52px] w-[52px] flex-none place-items-center rounded-[14px] bg-[var(--flame-soft)] text-[var(--flame)]">
                <Flame className="h-7 w-7" aria-hidden="true" />
              </span>
              <div className="min-w-0 flex-1">
                <p className="text-sm text-[var(--muted)]">Study streak</p>
                <p className="text-[34px] font-extrabold leading-[1.1] tracking-tight">
                  {streak.current} {streak.current === 1 ? 'day' : 'days'}
                </p>
              </div>
              <p className="text-right text-sm text-[var(--muted)]">
                Best
                <br />
                <strong className="text-base text-[var(--ink)]">
                  {streak.longest} {streak.longest === 1 ? 'day' : 'days'}
                </strong>
              </p>
            </div>

            <ol className="grid grid-cols-7 gap-1.5" aria-label="Last 7 days">
              {week.map((d) => (
                <li key={d.key} className="flex flex-col items-center gap-1.5">
                  <span
                    className={`grid h-[34px] w-[34px] place-items-center rounded-full text-white ${
                      d.lit ? 'bg-[var(--flame)]' : 'bg-[var(--dot-off)]'
                    }`}
                  >
                    {d.lit && <Check className="h-4 w-4" strokeWidth={3} aria-hidden="true" />}
                    <span className="sr-only">
                      {d.date.toLocaleDateString('en-US', { weekday: 'long' })}: {d.lit ? 'studied' : 'not studied'}
                    </span>
                  </span>
                  <span className={`text-[13px] text-[var(--muted)] ${d.isToday ? 'font-extrabold' : 'font-medium'}`} aria-hidden="true">
                    {d.letter}
                  </span>
                </li>
              ))}
            </ol>

            <div className="flex gap-3 border-t border-[var(--line)] pt-4">
              <div className="flex-1">
                <p className="text-[28px] font-extrabold leading-[1.1]">{notebooks.length}</p>
                <p className="mt-0.5 text-sm text-[var(--muted)]">{notebooks.length === 1 ? 'Notebook' : 'Notebooks'}</p>
              </div>
              <div className="flex-1">
                <p className="text-[28px] font-extrabold leading-[1.1]">{totalNotes}</p>
                <p className="mt-0.5 text-sm text-[var(--muted)]">Notes taken</p>
              </div>
            </div>
          </div>
        </section>

        <SubjectRequestNotice />
        <TeacherInvites />

        {/* Tutoring session invites (only when there are any) */}
        {(sessionInvites.invites.length > 0 || (sessionInvites.error && !sessionInvites.loading)) && (
          <section className="flex flex-col gap-4" aria-labelledby="sessions-heading">
            <h2 id="sessions-heading" className="m-0 text-[26px] font-extrabold tracking-tight">Tutoring sessions</h2>
            {sessionInvites.error && (
              <p role="alert" className="m-0 rounded-xl bg-[var(--danger-soft)] px-3 py-2 text-sm font-medium text-[var(--danger)]">{sessionInvites.error}</p>
            )}
            <SessionInvites invites={sessionInvites.invites} joining={sessionInvites.joining} onJoin={sessionInvites.join} />
          </section>
        )}

        {/* Notebooks */}
        <section className="flex flex-col gap-5" aria-labelledby="notebooks-heading">
          <div className="flex flex-wrap items-center justify-between gap-3.5">
            <h2 id="notebooks-heading" className="text-[26px] font-extrabold tracking-tight">
              My notebooks
            </h2>
            {notebooks.length > 0 && (
              <div className="flex flex-wrap gap-2.5">
                <label
                  htmlFor="nb-search"
                  className="flex h-11 w-[260px] max-w-full items-center gap-2 rounded-xl border border-[var(--line)] bg-[var(--surface)] px-3.5 text-[var(--muted)] focus-within:border-[var(--accent)]"
                >
                  <Search className="h-[18px] w-[18px] flex-none" aria-hidden="true" />
                  <span className="sr-only">Search notebooks</span>
                  <input
                    id="nb-search"
                    type="search"
                    value={query}
                    onChange={(e) => setQuery(e.target.value)}
                    placeholder="Search notebooks"
                    className="min-w-0 flex-1 border-0 bg-transparent p-0 text-base text-[var(--ink)] placeholder:text-[var(--muted)] focus:outline-none focus:ring-0"
                  />
                </label>
                <label
                  htmlFor="nb-sort"
                  className="flex h-11 items-center gap-1 rounded-xl border border-[var(--line)] bg-[var(--surface)] pl-3.5 text-sm text-[var(--muted)] focus-within:border-[var(--accent)]"
                >
                  Sort
                  <select
                    id="nb-sort"
                    value={sort}
                    onChange={(e) => setSort(e.target.value)}
                    className="h-10 cursor-pointer border-0 bg-transparent py-0 pl-1 pr-8 text-base font-semibold text-[var(--ink)] focus:ring-0"
                  >
                    <option value="recent">Recently studied</option>
                    <option value="az">Name, A to Z</option>
                    <option value="subject">Subject</option>
                  </select>
                </label>
              </div>
            )}
          </div>

          <div className="grid grid-cols-[repeat(auto-fill,minmax(250px,1fr))] gap-5">
            {visibleNotebooks.map((nb) => (
              <div key={nb._id} className="relative min-w-0">
                <button
                  type="button"
                  onClick={() => openNotebook(nb)}
                  className="flex h-full w-full flex-col overflow-hidden rounded-[20px] border border-[var(--line)] bg-[var(--surface)] p-0 text-left text-[var(--ink)] transition hover:-translate-y-0.5 hover:shadow-lg focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent)] motion-reduce:transition-none motion-reduce:hover:translate-y-0"
                >
                  <span
                    className="relative flex h-[104px] w-full flex-col justify-between overflow-hidden p-4 text-white"
                    style={{ background: nb.color }}
                  >
                    <nb.Icon className="h-[30px] w-[30px]" aria-hidden="true" />
                    <span className="text-[13px] font-semibold">{nb.subject}</span>
                    <nb.Icon
                      className="absolute -bottom-[26px] -right-[14px] h-28 w-28 opacity-20"
                      strokeWidth={1.5}
                      aria-hidden="true"
                    />
                  </span>
                  <span className="flex w-full flex-1 flex-col gap-2.5 px-4 pb-[18px] pt-4">
                    <span className="text-[17px] font-bold leading-[1.3]">{nb.name}</span>
                    <span className="flex flex-wrap gap-x-3.5 gap-y-1.5 text-[13px] text-[var(--muted)]">
                      <span className="inline-flex items-center gap-1.5">
                        <FileText className="h-3.5 w-3.5" aria-hidden="true" />
                        {nb.notesLabel}
                      </span>
                      <span className="inline-flex items-center gap-1.5">
                        <Clock className="h-3.5 w-3.5" aria-hidden="true" />
                        {nb.when}
                      </span>
                    </span>
                    {nb.currentStreak > 1 && (
                      <span className="inline-flex items-center gap-1.5 self-start rounded-full bg-[var(--flame-soft)] px-2.5 py-1 text-[13px] font-semibold text-[var(--flame-ink)]">
                        <Flame className="h-3.5 w-3.5" aria-hidden="true" />
                        {nb.currentStreak}-day streak
                      </span>
                    )}
                  </span>
                </button>

                <div data-notebook-menu className="absolute right-2 top-2">
                  <button
                    type="button"
                    onClick={() => setOpenMenuId((id) => (id === nb._id ? null : nb._id))}
                    aria-label={`Options for ${nb.name}`}
                    aria-haspopup="menu"
                    aria-expanded={openMenuId === nb._id}
                    className="grid h-11 w-11 place-items-center rounded-xl bg-white/15 text-white transition-colors hover:bg-white/25 focus-visible:outline focus-visible:outline-2 focus-visible:outline-white"
                  >
                    <MoreHorizontal className="h-5 w-5" strokeWidth={2.5} aria-hidden="true" />
                  </button>
                  {openMenuId === nb._id && (
                    <div
                      role="menu"
                      className="absolute right-0 top-12 z-20 min-w-[190px] rounded-xl border border-[var(--line)] bg-[var(--surface)] p-1.5 shadow-xl"
                    >
                      <button
                        type="button"
                        role="menuitem"
                        autoFocus
                        onClick={() => editNotebook(nb)}
                        className="flex h-11 w-full items-center gap-2.5 rounded-lg px-3 text-left text-[15px] font-medium text-[var(--ink)] hover:bg-[var(--hover)] focus:bg-[var(--hover)] focus:outline-none"
                      >
                        <Pencil className="h-[18px] w-[18px]" aria-hidden="true" />
                        Edit notebook
                      </button>
                      <button
                        type="button"
                        role="menuitem"
                        onClick={() => askDelete(nb)}
                        className="flex h-11 w-full items-center gap-2.5 rounded-lg px-3 text-left text-[15px] font-medium text-[var(--danger)] hover:bg-[var(--danger-soft)] focus:bg-[var(--danger-soft)] focus:outline-none"
                      >
                        <Trash2 className="h-[18px] w-[18px]" aria-hidden="true" />
                        Delete notebook
                      </button>
                    </div>
                  )}
                </div>
              </div>
            ))}

            <button
              type="button"
              onClick={() => setNotebookForm({})}
              className="flex min-h-[220px] flex-col items-center justify-center gap-3 rounded-[20px] border-2 border-dashed border-[var(--line)] bg-transparent p-5 text-center text-[var(--ink)] transition-colors hover:border-[var(--accent)] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent)]"
            >
              <span className="grid h-14 w-14 place-items-center rounded-2xl bg-[var(--accent-soft)] text-[var(--accent-ink)]">
                <Plus className="h-7 w-7" strokeWidth={2.5} aria-hidden="true" />
              </span>
              <span className="text-[17px] font-bold">New notebook</span>
              <span className="max-w-[200px] text-sm text-[var(--muted)]">Start one for a class, a book or a test</span>
            </button>
          </div>

          {notebooks.length > 0 && visibleNotebooks.length === 0 && (
            <p className="text-base text-[var(--muted)]">No notebooks match “{query}”.</p>
          )}
        </section>
      </main>

      {notebookForm && <NotebookDialog notebook={notebookForm.notebook} onClose={() => setNotebookForm(null)} />}
      <DeleteConfirmationDialog
        isOpen={showDeleteDialog}
        onClose={handleDeleteCancel}
        onConfirm={handleDeleteConfirm}
        notebookName={notebookToDelete?.name || ''}
        isDeleting={isDeleting}
      />
    </div>
  );
};

export default StudentDashboard;
