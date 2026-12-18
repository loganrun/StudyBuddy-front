import { useCallback, useEffect, useState } from 'react';
import PropTypes from 'prop-types';
import LinkSubjects from './LinkSubjects';
import Modal, { ErrorText, solidButton } from './Modal';
import { daysAgo, describeDays, shortDate } from '../../utils/dates';

const Stat = ({ value, label }) => (
  <div className="rounded-[14px] border border-[var(--line)] p-3">
    <p className="m-0 text-xl font-extrabold leading-tight">{value}</p>
    <p className="m-0 mt-0.5 text-[13px] text-[var(--muted)]">{label}</p>
  </div>
);

const Section = ({ title, empty, children }) => (
  <section>
    <h3 className="mb-1.5 mt-0 text-base font-bold">{title}</h3>
    {children || <p className="m-0 text-sm text-[var(--muted)]">{empty}</p>}
  </section>
);

Stat.propTypes = { value: PropTypes.string.isRequired, label: PropTypes.string.isRequired };
Section.propTypes = { title: PropTypes.string.isRequired, empty: PropTypes.string.isRequired, children: PropTypes.node };

const rowClass = 'flex items-center gap-2.5 border-b border-[var(--line)] py-2.5 text-[15px] last:border-b-0';

/**
 * Side panel with one student's activity. Loads the details with `load(id)`.
 * Shows titles and dates only, never chat or homework content, and only in the
 * link's subjects: the server leaves out everything else.
 */
const StudentPanel = ({ student, load, onInvite, onRemove, onClose }) => {
  const [detail, setDetail] = useState(null);
  const [error, setError] = useState('');
  const [confirmRemove, setConfirmRemove] = useState(false);
  const [removing, setRemoving] = useState(false);
  const name = `${student.firstName} ${student.lastName}`;

  useEffect(() => {
    let live = true;
    setDetail(null);
    setError('');
    load(student.id)
      .then((d) => live && setDetail(d))
      .catch((err) => live && setError(err.message));
    return () => { live = false; };
  }, [student.id, load]);

  // Load again without clearing the panel, after the subjects changed.
  const refresh = useCallback(async () => {
    try {
      setDetail(await load(student.id));
      setError('');
    } catch (err) {
      setError(err.message);
    }
  }, [load, student.id]);

  const remove = async () => {
    setRemoving(true);
    try {
      await onRemove(student.id);
    } catch (err) {
      setError(err.message);
      setRemoving(false);
      setConfirmRemove(false);
    }
  };

  const attended = student.sessionsInvited ? `${student.sessionsJoined} of ${student.sessionsInvited}` : 'None yet';
  const meta = [`Grade ${student.grade}`, student.groups.join(', '), student.email].filter(Boolean).join(' · ');

  return (
    <Modal title={name} labelId="student-title" onClose={onClose} side>
      <p className="-mt-3 mb-0 text-sm text-[var(--muted)]">{meta}</p>
      <div className="grid grid-cols-3 gap-2.5">
        <Stat value={student.currentStreak === 1 ? '1 day' : `${student.currentStreak} days`} label="Streak" />
        <Stat value={attended} label="Sessions joined" />
        <Stat value={describeDays(daysAgo(student.lastActive))} label="Last active" />
      </div>
      <button type="button" className={solidButton} onClick={() => onInvite(student.id)}>
        Invite {student.firstName} to a session
      </button>
      <ErrorText>{error}</ErrorText>

      {!detail && !error && <p className="m-0 text-sm text-[var(--muted)]">Loading…</p>}
      {detail && (
        <>
          <LinkSubjects link={detail.link} studentName={student.firstName} onChanged={refresh} />
          <Section title="Notebooks" empty={detail.link.subjects.length ? 'No notebooks in these subjects yet.' : 'No notebooks yet.'}>
            {detail.notebookList.length > 0 && (
              <ul className="m-0 list-none p-0">
                {detail.notebookList.map((nb) => (
                  <li key={nb.id} className={`${rowClass} justify-between`}>
                    <span className="min-w-0 font-semibold">{nb.name} <span className="font-normal text-[var(--muted)]">· {nb.subject}</span></span>
                    <span className="flex-none text-sm text-[var(--muted)]">{describeDays(daysAgo(nb.lastActive), 'Not opened')}</span>
                  </li>
                ))}
              </ul>
            )}
          </Section>
          <Section title="Recent notes and homework" empty="Nothing saved yet.">
            {detail.recent.length > 0 && (
              <ul className="m-0 list-none p-0">
                {detail.recent.map((it, i) => (
                  <li key={i} className={rowClass}>
                    <span className={`inline-flex h-[26px] flex-none items-center rounded-full px-2.5 text-[13px] font-semibold ${it.kind === 'Note' ? 'bg-[var(--accent-soft)] text-[var(--accent-ink)]' : 'bg-[var(--flame-soft)] text-[var(--flame-ink)]'}`}>
                      {it.kind}
                    </span>
                    <span className="min-w-0 flex-1">{it.title}</span>
                    <span className="flex-none text-sm text-[var(--muted)]">{shortDate(it.date)}</span>
                  </li>
                ))}
              </ul>
            )}
          </Section>
          <Section title="Live sessions" empty="No sessions with you yet.">
            {detail.history.length > 0 && (
              <ul className="m-0 list-none p-0">
                {detail.history.map((h) => (
                  <li key={h.id} className={rowClass}>
                    <span className="min-w-0 flex-1">{h.title}</span>
                    <span className="flex-none text-sm text-[var(--muted)]">{shortDate(h.date)}</span>
                    <span className={`inline-flex h-[26px] flex-none items-center rounded-full px-2.5 text-[13px] font-semibold ${h.joined ? 'bg-[var(--ok-soft)] text-[var(--ok-ink)]' : h.status === 'live' ? 'bg-[var(--chip)] text-[var(--ink)]' : 'bg-[var(--flame-soft)] text-[var(--flame-ink)]'}`}>
                      {h.joined ? 'Joined' : h.status === 'live' ? 'Not yet' : 'Missed'}
                    </span>
                  </li>
                ))}
              </ul>
            )}
          </Section>
        </>
      )}

      <div className="mt-auto border-t border-[var(--line)] pt-4">
        {confirmRemove ? (
          <div className="flex flex-wrap items-center gap-2.5">
            <span className="text-sm">Remove {student.firstName} from your students? Their own work isn’t affected.</span>
            <button type="button" className="h-11 rounded-xl bg-[var(--danger)] px-4 text-[15px] font-semibold text-[var(--surface)]" onClick={remove} disabled={removing}>
              {removing ? 'Removing…' : 'Yes, remove'}
            </button>
            <button type="button" className="h-11 px-2 text-[15px] font-semibold text-[var(--muted)]" onClick={() => setConfirmRemove(false)}>Keep</button>
          </div>
        ) : (
          <button type="button" className="h-11 px-1 text-[15px] font-semibold text-[var(--danger)]" onClick={() => setConfirmRemove(true)}>
            Remove from my students
          </button>
        )}
      </div>
    </Modal>
  );
};

StudentPanel.propTypes = {
  student: PropTypes.shape({
    id: PropTypes.string.isRequired,
    firstName: PropTypes.string.isRequired,
    lastName: PropTypes.string.isRequired,
    email: PropTypes.string.isRequired,
    grade: PropTypes.oneOfType([PropTypes.string, PropTypes.number]),
    groups: PropTypes.arrayOf(PropTypes.string).isRequired,
    currentStreak: PropTypes.number.isRequired,
    lastActive: PropTypes.string,
    sessionsInvited: PropTypes.number.isRequired,
    sessionsJoined: PropTypes.number.isRequired,
  }).isRequired,
  load: PropTypes.func.isRequired,
  onInvite: PropTypes.func.isRequired,
  onRemove: PropTypes.func.isRequired,
  onClose: PropTypes.func.isRequired,
};

export default StudentPanel;
