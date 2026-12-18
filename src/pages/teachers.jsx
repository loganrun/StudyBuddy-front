import { useCallback, useEffect, useMemo, useState } from 'react';
import { ChevronLeft, GraduationCap, Moon, Sun } from 'lucide-react';
import { useDispatch, useSelector } from 'react-redux';
import { Link } from 'react-router-dom';
import { apiClient, errorMessage } from '../api/client';
import EndedTeachers from '../components/EndedTeachers';
import SubjectRequest from '../components/SubjectRequest';
import Modal, { ErrorText, secondaryButton } from '../components/tutor/Modal';
import { useOnReturn } from '../hooks/useOnReturn';
import { useSubmit } from '../hooks/useSubmit';
import { accountFlagsChanged } from '../reducers/authReducer';
import { THEMES, iconButton, useDarkMode } from '../theme/appTheme';
import { shortDate } from '../utils/dates';

const dangerButton = 'h-11 rounded-xl bg-[var(--danger)] px-4 text-[15px] font-semibold text-[var(--surface)] disabled:opacity-50';

/** "My teachers": who can see the student's activity, with a way to remove each. */
const Teachers = () => {
  const dispatch = useDispatch();
  const token = useSelector((state) => state.auth.user?.token);
  const under13 = useSelector((state) => state.auth.user?.payload?.user?.under13);
  const api = useMemo(() => apiClient(token), [token]);
  const [darkMode, setDarkMode] = useDarkMode();
  const [teachers, setTeachers] = useState(null); // null until loaded
  const [waiting, setWaiting] = useState([]); // accepted, but a parent still has to approve
  const [ended, setEnded] = useState([]); // connections their organization ended lately
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const [removing, setRemoving] = useState(null); // the teacher being confirmed

  const load = useCallback(async () => {
    try {
      const { data } = await api.get('/teachers');
      setTeachers(data.teachers);
      setWaiting(data.awaitingParent || []);
      setEnded(data.ended || []);
      setError('');
    } catch (err) {
      setError(errorMessage(err, 'Couldn’t load your teachers.'));
    }
  }, [api]);

  useEffect(() => { load(); }, [load]);
  useOnReturn(load);

  const isWaiting = (teacher) => !teacher.connectedAt;

  // An under-13 whose school gave the consent needs a teacher from that school.
  const mayLock = (teacher) =>
    under13 && teacher.organization && !teachers.some((t) => t.id !== teacher.id && t.organization?.id === teacher.organization.id);

  const { busy, error: removeError, setError: setRemoveError, run } = useSubmit(async (teacher) => {
    try {
      await api.delete(`/teachers/${teacher.id}`);
    } catch (err) {
      // Already gone, e.g. the teacher ended it meanwhile: same result.
      if (err.response?.data?.code !== 'teacher_not_found') throw new Error(errorMessage(err, 'Couldn’t remove this teacher.'));
    }
    setRemoving(null);
    setNotice(isWaiting(teacher) ? `You took back your yes to ${teacher.tutor.name}.` : `${teacher.tutor.name} can no longer see your activity.`);
    await load();
    if (mayLock(teacher)) {
      // If it did lock, this shows the locked screen. If not known, the server still refuses changes.
      await api.get('/auth').then(({ data }) => dispatch(accountFlagsChanged(data))).catch(() => {});
    }
  });

  const onRequestAnswered = async (message) => {
    await load();
    setNotice(message);
  };

  const askRemove = (teacher) => {
    setNotice('');
    setRemoveError('');
    setRemoving(teacher);
  };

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
          <h1 className="m-0 text-[32px] font-extrabold leading-tight tracking-tight sm:text-[40px]">My teachers</h1>
          <p className="m-0 mt-2 max-w-[680px] text-[17px] text-[var(--muted)]">
            Teachers you’re connected to can see your name, email, grade, streak and when you were last active. They can also see your notebooks in the subjects listed: their names, and the titles of notes and homework in them.
          </p>
        </div>

        <ErrorText>{error}</ErrorText>
        <EndedTeachers ended={ended} />
        {notice && <p role="status" className="m-0 rounded-xl bg-[var(--accent-soft)] px-4 py-2.5 text-[15px] text-[var(--accent-ink)]">{notice}</p>}

        {!teachers && !error && <p className="m-0 text-[var(--muted)]">Loading…</p>}
        {teachers?.length === 0 && waiting.length === 0 && (
          <p className="m-0 rounded-[18px] border border-dashed border-[var(--line)] p-6 text-[var(--muted)]">You’re not connected to any teachers. When one invites you, the invite shows up on your dashboard.</p>
        )}
        {waiting.length > 0 && (
          <section aria-labelledby="waiting-heading" className="flex flex-col gap-3">
            <h2 id="waiting-heading" className="m-0 text-[22px] font-extrabold">Waiting for your parent</h2>
            <p className="m-0 max-w-[680px] text-[15px] text-[var(--muted)]">We emailed your parent to ask about these teachers. They can’t see your activity until your parent says yes.</p>
            <ul className="m-0 list-none rounded-[18px] border border-[var(--line)] bg-[var(--surface)] p-0">
              {waiting.map((t) => (
                <li key={t.id} className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2 border-b border-[var(--line)] px-5 py-3 last:border-b-0">
                  <div className="min-w-0">
                    <h3 className="m-0 break-words text-[17px] font-bold">{t.tutor.name}</h3>
                    <p className="m-0 text-sm text-[var(--muted)]">{t.subjects.join(', ') || 'All subjects'} · Your parent can answer until {shortDate(t.expiresAt)}</p>
                  </div>
                  <button type="button" className="h-11 px-1 text-[15px] font-semibold text-[var(--danger)]" onClick={() => askRemove(t)} aria-label={`Take back your yes to ${t.tutor.name}`}>
                    Take back
                  </button>
                </li>
              ))}
            </ul>
          </section>
        )}
        {teachers?.length > 0 && (
          <ul className="m-0 grid list-none gap-4 p-0 [grid-template-columns:repeat(auto-fill,minmax(min(320px,100%),1fr))]">
            {teachers.map((t) => (
              <li key={t.id} className="flex flex-col gap-4 rounded-[18px] border border-[var(--line)] bg-[var(--surface)] p-5">
                <div className="flex items-center gap-3">
                  <span className="grid h-11 w-11 flex-none place-items-center rounded-xl bg-[var(--accent-soft)] text-[var(--accent-ink)]">
                    <GraduationCap className="h-6 w-6" aria-hidden="true" />
                  </span>
                  <div className="min-w-0">
                    <h2 className="m-0 break-words text-[17px] font-bold leading-snug">{t.tutor.name}</h2>
                    <p className="m-0 text-sm text-[var(--muted)]">{t.organization?.name || 'Independent teacher'}</p>
                  </div>
                </div>
                <dl className="m-0 flex flex-col gap-2 text-[15px]">
                  <div>
                    <dt className="text-[13px] text-[var(--muted)]">Subjects</dt>
                    <dd className="m-0 font-semibold">{t.subjects.join(', ') || 'All subjects'}</dd>
                  </div>
                  <div>
                    <dt className="text-[13px] text-[var(--muted)]">Connected since</dt>
                    <dd className="m-0 font-semibold">{shortDate(t.connectedAt)}</dd>
                  </div>
                </dl>
                {t.pendingSubjects.length > 0 && <SubjectRequest teacher={t} onAnswered={onRequestAnswered} />}
                <button type="button" className="mt-auto h-11 self-start px-1 text-[15px] font-semibold text-[var(--danger)]" onClick={() => askRemove(t)} aria-label={`Remove ${t.tutor.name}`}>
                  Remove teacher
                </button>
              </li>
            ))}
          </ul>
        )}
      </main>

      {removing && (
        <Modal title={isWaiting(removing) ? `Take back your yes to ${removing.tutor.name}?` : `Remove ${removing.tutor.name}?`} labelId="remove-teacher-title" onClose={() => setRemoving(null)}>
          <p className="m-0 text-[15px]">
            {isWaiting(removing)
              ? 'You won’t be connected, even if your parent says yes later. They can send you a new invite.'
              : 'They’ll stop seeing your activity right away, and you’ll leave any live sessions they’ve planned with you. Your notebooks aren’t affected. They can send you a new invite later.'}
          </p>
          {mayLock(removing) && (
            <p className="m-0 rounded-xl bg-[var(--flame-soft)] px-4 py-3 text-[15px] text-[var(--flame-ink)]">
              If you joined through {removing.organization.name}, your account will lock until a parent approves it.
            </p>
          )}
          <ErrorText>{removeError}</ErrorText>
          <div className="flex justify-end gap-2.5">
            <button type="button" className={secondaryButton} onClick={() => setRemoving(null)}>Keep</button>
            <button type="button" className={dangerButton} onClick={(e) => run(e, removing)} disabled={busy}>{busy ? 'Saving…' : isWaiting(removing) ? 'Yes, take back' : 'Yes, remove'}</button>
          </div>
        </Modal>
      )}
    </div>
  );
};

export default Teachers;
