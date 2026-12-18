import { useCallback, useEffect, useState } from 'react';
import PropTypes from 'prop-types';
import { ChevronLeft, FileText, Upload } from 'lucide-react';
import { useSelector } from 'react-redux';
import { apiClient, errorMessage } from '../../api/client';
import { THEMES, iconButton, subjectColor, useDarkMode } from '../../theme/appTheme';
import { shortDate } from '../../utils/dates';
import { getSubjectIcon } from '../../utils/subjectIcons';
import Bubble from '../Bubble';
import { ErrorText, secondaryButton } from '../tutor/Modal';

// A notebook's notes and homework answers, newest first, ready to show.
const itemsOf = (notebook) => [
  ...(notebook.notes || []).map((n) => ({
    id: n._id, Icon: FileText, title: n.title || 'Untitled note', date: n.createdAt, messages: n.content || [],
  })),
  ...(notebook.homework || []).map((h) => ({
    id: h._id,
    Icon: Upload,
    title: `Homework help: ${h.subject || 'Homework'}`,
    date: h.createdAt,
    messages: [{ type: 'response', text: h.processedWork || 'No answer was saved for this homework.' }],
  })),
].sort((a, b) => new Date(b.date || 0) - new Date(a.date || 0));

/**
 * A locked student's notebooks, to read only. Kept apart from the dashboard
 * and study pages, which save things just by being open.
 */
const LockedNotebooks = ({ lockText, onBack }) => {
  const token = useSelector((state) => state.auth.user.token);
  const [darkMode] = useDarkMode();
  const [notebooks, setNotebooks] = useState(null); // null until loaded
  const [error, setError] = useState('');
  const [reading, setReading] = useState(null); // the open note or homework

  const load = useCallback(async () => {
    setError('');
    try {
      const { data } = await apiClient(token).get('/users/notebooks');
      setNotebooks(data);
    } catch (err) {
      setError(errorMessage(err, 'Couldn’t load your notebooks.'));
    }
  }, [token]);

  useEffect(() => { load(); }, [load]);

  return (
    <div style={THEMES[darkMode ? 'dark' : 'light']} className="min-h-screen bg-[var(--bg)] font-['Inter',system-ui,sans-serif] text-[var(--ink)]">
      <header className="border-b border-[var(--line)] bg-[var(--surface)]">
        <div className="mx-auto flex max-w-[860px] items-center gap-3 px-4 py-3.5">
          <button type="button" className={iconButton} onClick={reading ? () => setReading(null) : onBack} aria-label={reading ? 'Back to my notebooks' : 'Back'}>
            <ChevronLeft className="h-[22px] w-[22px]" aria-hidden="true" />
          </button>
          <p className="m-0 text-[15px] text-[var(--muted)]"><strong className="text-[var(--ink)]">Reading only.</strong> {lockText}</p>
        </div>
      </header>

      <main className="mx-auto flex max-w-[860px] flex-col gap-5 px-4 pb-14 pt-8">
        {reading ? (
          <>
            <div>
              <h1 className="m-0 break-words text-2xl font-extrabold leading-tight">{reading.title}</h1>
              <p className="m-0 mt-1 text-sm text-[var(--muted)]">{shortDate(reading.date)}</p>
            </div>
            <div className="flex flex-col gap-3.5">
              {reading.messages.map((message, i) => <Bubble key={i} message={message} />)}
            </div>
          </>
        ) : (
          <>
            <h1 className="m-0 text-[32px] font-extrabold leading-tight tracking-tight">My notebooks</h1>
            {error && (
              <>
                <ErrorText>{error}</ErrorText>
                <button type="button" className={`${secondaryButton} self-start`} onClick={load}>Try again</button>
              </>
            )}
            {!notebooks && !error && <p className="m-0 text-[var(--muted)]">Loading…</p>}
            {notebooks?.length === 0 && <p className="m-0 text-[var(--muted)]">You don’t have any notebooks yet.</p>}
            {notebooks?.map((nb) => {
              const SubjectIcon = getSubjectIcon(nb.subject);
              const items = itemsOf(nb);
              return (
                <section key={nb._id} className="flex flex-col gap-3 rounded-[18px] border border-[var(--line)] bg-[var(--surface)] p-5">
                  <div className="flex items-center gap-3">
                    <span className="grid h-11 w-11 flex-none place-items-center rounded-xl" style={{ background: subjectColor(nb.subject) }}>
                      <SubjectIcon className="h-6 w-6 text-white" aria-hidden="true" />
                    </span>
                    <div className="min-w-0">
                      <h2 className="m-0 break-words text-[17px] font-bold leading-snug">{nb.name}</h2>
                      <p className="m-0 text-sm text-[var(--muted)]">{nb.subject}</p>
                    </div>
                  </div>
                  {items.length === 0 ? (
                    <p className="m-0 text-sm text-[var(--muted)]">No notes or homework in this notebook.</p>
                  ) : (
                    <ul className="m-0 flex list-none flex-col p-0">
                      {items.map((item) => (
                        <li key={item.id}>
                          <button type="button" className="flex w-full items-center gap-3 rounded-xl p-2.5 text-left hover:bg-[var(--hover)]" onClick={() => setReading(item)}>
                            <item.Icon className="h-[18px] w-[18px] flex-none text-[var(--accent-ink)]" aria-hidden="true" />
                            <span className="min-w-0 flex-1 break-words text-[15px] font-semibold">{item.title}</span>
                            <span className="text-[13px] text-[var(--muted)]">{shortDate(item.date)}</span>
                          </button>
                        </li>
                      ))}
                    </ul>
                  )}
                </section>
              );
            })}
          </>
        )}
      </main>
    </div>
  );
};

LockedNotebooks.propTypes = {
  lockText: PropTypes.string.isRequired,
  onBack: PropTypes.func.isRequired,
};

export default LockedNotebooks;
