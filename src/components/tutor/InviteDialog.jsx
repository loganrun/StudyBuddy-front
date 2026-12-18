import { useMemo, useState } from 'react';
import PropTypes from 'prop-types';
import Modal, { ErrorText, fieldClass, labelClass, secondaryButton, solidButton } from './Modal';

const pad = (n) => String(n).padStart(2, '0');
// Default schedule time: the next full hour.
const nextHour = () => {
  const d = new Date();
  d.setHours(d.getHours() + 1, 0, 0, 0);
  return {
    date: `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`,
    time: `${pad(d.getHours())}:00`,
  };
};

/**
 * Invite students and groups to a live session, now or scheduled.
 * `onSubmit({ mode, title, startsAt, durationMin, studentIds, groupIds })`
 * returns a promise; a rejected one shows its message. `students` and `groups`
 * can change while this is open: picks that are no longer listed don't count.
 */
const InviteDialog = ({ students, groups, initialMode = 'now', initialStudentIds = [], initialGroupIds = [], onSubmit, onClose }) => {
  const [mode, setMode] = useState(initialMode);
  const [title, setTitle] = useState('');
  const [{ date, time }, setWhen] = useState(nextHour);
  const [duration, setDuration] = useState(45);
  const [pickedStudents, setStudentIds] = useState(initialStudentIds.map(String));
  const [pickedGroups, setGroupIds] = useState(initialGroupIds.map(String));
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  const studentIds = useMemo(() => students.map((s) => String(s.id)).filter((id) => pickedStudents.includes(id)), [students, pickedStudents]);
  const groupIds = useMemo(() => groups.map((g) => String(g.id)).filter((id) => pickedGroups.includes(id)), [groups, pickedGroups]);

  const reach = useMemo(() => {
    const ids = new Set(studentIds);
    groups.filter((g) => groupIds.includes(String(g.id))).forEach((g) => g.students.forEach((s) => ids.add(String(s))));
    return ids.size;
  }, [studentIds, groupIds, groups]);

  const toggle = (list, setList, id) => setList(list.includes(id) ? list.filter((x) => x !== id) : [...list, id]);

  const submit = async (e) => {
    e.preventDefault();
    setError('');
    if (!reach) return setError('Pick at least one student or group.');
    let startsAt;
    if (mode === 'schedule') {
      startsAt = new Date(`${date}T${time}`);
      if (Number.isNaN(startsAt.getTime())) return setError('Pick a date and time.');
      if (startsAt.getTime() < Date.now()) return setError('That time has already passed.');
    }
    setBusy(true);
    try {
      await onSubmit({
        mode,
        title: title.trim(),
        startsAt: startsAt?.toISOString(),
        durationMin: duration,
        studentIds,
        groupIds,
      });
    } catch (err) {
      setError(err.message);
      setBusy(false);
    }
  };

  const chip = (on) =>
    `h-10 rounded-full border px-3.5 text-sm font-semibold transition-colors ${
      on ? 'border-[var(--accent)] bg-[var(--accent)] text-white' : 'border-[var(--line)] bg-[var(--surface)] text-[var(--ink)] hover:bg-[var(--hover)]'
    }`;
  const seg = (on) =>
    `h-10 rounded-[10px] text-[15px] font-semibold transition-colors ${on ? 'bg-[var(--surface)] text-[var(--ink)] shadow-sm' : 'text-[var(--muted)] hover:text-[var(--ink)]'}`;

  return (
    <Modal title="Invite to a live session" labelId="invite-title" onClose={onClose} wide>
      <form onSubmit={submit} className="flex flex-col gap-[18px]">
        <div role="group" aria-label="When" className="grid grid-cols-2 gap-1 rounded-[14px] bg-[var(--chip)] p-1">
          <button type="button" aria-pressed={mode === 'now'} className={seg(mode === 'now')} onClick={() => setMode('now')}>Start now</button>
          <button type="button" aria-pressed={mode === 'schedule'} className={seg(mode === 'schedule')} onClick={() => setMode('schedule')}>Schedule</button>
        </div>

        <div>
          <label className={labelClass} htmlFor="inv-title">Session name</label>
          <input id="inv-title" className={fieldClass} maxLength={120} value={title} onChange={(e) => setTitle(e.target.value)} placeholder="For example: Two-step equations review" />
        </div>

        {mode === 'schedule' && (
          <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-3">
            <div>
              <label className={labelClass} htmlFor="inv-date">Date</label>
              <input id="inv-date" type="date" className={fieldClass} value={date} onChange={(e) => setWhen((w) => ({ ...w, date: e.target.value }))} required />
            </div>
            <div>
              <label className={labelClass} htmlFor="inv-time">Time</label>
              <input id="inv-time" type="time" className={fieldClass} value={time} onChange={(e) => setWhen((w) => ({ ...w, time: e.target.value }))} required />
            </div>
            <div>
              <label className={labelClass} htmlFor="inv-len">Length</label>
              <select id="inv-len" className={fieldClass} value={duration} onChange={(e) => setDuration(Number(e.target.value))}>
                {[30, 45, 60, 90].map((m) => <option key={m} value={m}>{m} min</option>)}
              </select>
            </div>
          </div>
        )}

        <fieldset className="m-0 min-w-0 border-0 p-0">
          <legend className={labelClass}>Who to invite</legend>
          {students.length === 0 ? (
            <p className="m-0 text-sm text-[var(--muted)]">You aren’t connected to any students yet. Once a student accepts your invite, you can pick them here.</p>
          ) : (
            <div className="flex max-h-60 flex-wrap gap-2 overflow-y-auto">
              {groups.map((g) => (
                <button key={g.id} type="button" aria-pressed={groupIds.includes(String(g.id))} className={chip(groupIds.includes(String(g.id)))} onClick={() => toggle(groupIds, setGroupIds, String(g.id))}>
                  {g.name} (group)
                </button>
              ))}
              {students.map((s) => (
                <button key={s.id} type="button" aria-pressed={studentIds.includes(String(s.id))} className={chip(studentIds.includes(String(s.id)))} onClick={() => toggle(studentIds, setStudentIds, String(s.id))}>
                  {s.firstName} {s.lastName}
                </button>
              ))}
            </div>
          )}
          <p className="mb-0 mt-2.5 text-sm text-[var(--muted)]" aria-live="polite">
            {reach === 0 ? 'Pick groups or students.' : reach === 1 ? 'Reaches 1 student.' : `Reaches ${reach} students.`}
          </p>
        </fieldset>

        <p className="m-0 text-sm text-[var(--muted)]">
          {mode === 'schedule'
            ? 'Students see the session on their dashboard and can join once you start it.'
            : 'Students see the invite on their dashboard right away, with a Join button.'}
        </p>
        <ErrorText>{error}</ErrorText>
        <div className="flex justify-end gap-2.5">
          <button type="button" className={secondaryButton} onClick={onClose}>Cancel</button>
          <button type="submit" className={solidButton} disabled={busy}>
            {busy ? 'Sending…' : mode === 'schedule' ? 'Schedule and invite' : 'Start and invite'}
          </button>
        </div>
      </form>
    </Modal>
  );
};

const id = PropTypes.string;
InviteDialog.propTypes = {
  students: PropTypes.arrayOf(PropTypes.shape({
    id: id.isRequired,
    firstName: PropTypes.string,
    lastName: PropTypes.string,
  })).isRequired, // active links only
  groups: PropTypes.arrayOf(PropTypes.shape({
    id: id.isRequired,
    name: PropTypes.string.isRequired,
    students: PropTypes.arrayOf(id).isRequired,
  })).isRequired,
  initialMode: PropTypes.oneOf(['now', 'schedule']),
  initialStudentIds: PropTypes.arrayOf(id),
  initialGroupIds: PropTypes.arrayOf(id),
  onSubmit: PropTypes.func.isRequired,
  onClose: PropTypes.func.isRequired,
};

export default InviteDialog;
