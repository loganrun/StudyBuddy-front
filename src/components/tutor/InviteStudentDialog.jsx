import { useState } from 'react';
import PropTypes from 'prop-types';
import { useSubjects } from '../../hooks/useSubjects';
import { useSubmit } from '../../hooks/useSubmit';
import { sessionTime } from '../../utils/dates';
import Modal, { ErrorText, fieldClass, labelClass, secondaryButton, solidButton } from './Modal';

const chip = (on) =>
  `h-10 rounded-full border px-3.5 text-sm font-semibold transition-colors ${
    on ? 'border-[var(--accent)] bg-[var(--accent)] text-white' : 'border-[var(--line)] bg-[var(--surface)] text-[var(--ink)] hover:bg-[var(--hover)]'
  }`;

// What the tutor can still send. The server has the final say when they do.
const allowanceText = ({ remaining, perDay, leftToday, maxPending, availableAt }) => {
  if (!leftToday) return `You’ve reached your limit of ${perDay} invites a day. You can send more from: ${sessionTime(availableAt)}.`;
  if (!remaining) return `You have ${maxPending} invites waiting for an answer, which is the limit. You can send more once some are answered or expire.`;
  const limits = maxPending === null ? `${perDay} a day` : `${perDay} a day, and ${maxPending} waiting for an answer at once`;
  return `You can send ${remaining} more ${remaining === 1 ? 'invite' : 'invites'} right now. The limit is ${limits}.`;
};

/**
 * Invite a student by email for some or all subjects. `allowance` is what the
 * tutor can still send, from the overview. Calls
 * `onSubmit({ email, subjects })`, where no subjects means all of them, so the
 * tutor has to pick "All subjects" on purpose.
 */
const InviteStudentDialog = ({ allowance, onSubmit, onClose }) => {
  const [email, setEmail] = useState('');
  const [all, setAll] = useState(false);
  const [chosen, setChosen] = useState([]);
  const { subjects, loading, error: subjectsError, retry } = useSubjects();
  const { busy, error, setError, run } = useSubmit(onSubmit);

  const toggle = (subject) => {
    setAll(false);
    setChosen((list) => (list.includes(subject) ? list.filter((s) => s !== subject) : [...list, subject]));
  };

  const submit = (e) => {
    const problem = !email.trim().includes('@')
      ? 'Enter the student’s email address.'
      : !all && !chosen.length
        ? 'Choose at least one subject, or all subjects.'
        : '';
    if (problem) {
      e.preventDefault();
      setError(problem);
      return;
    }
    run(e, { email: email.trim(), subjects: all ? [] : chosen });
  };

  return (
    <Modal title="Invite a student" labelId="invite-student-title" onClose={onClose} wide>
      <form className="flex flex-col gap-4" onSubmit={submit} noValidate>
        <p className="m-0 text-[15px] text-[var(--muted)]">We’ll email the student an invite. You’ll see their activity once they accept.</p>
        <div>
          <label className={labelClass} htmlFor="invite-email">Student email</label>
          <input id="invite-email" type="email" autoComplete="off" className={fieldClass} value={email} onChange={(e) => setEmail(e.target.value)} placeholder="student@example.com" />
        </div>
        <fieldset className="m-0 min-w-0 border-0 p-0">
          <legend className={labelClass}>Subjects you’ll see</legend>
          <div className="flex flex-wrap gap-2">
            <button type="button" aria-pressed={all} className={chip(all)} onClick={() => { setAll(!all); setChosen([]); }}>All subjects</button>
            {subjects.map((s) => (
              <button key={s} type="button" aria-pressed={chosen.includes(s)} className={chip(chosen.includes(s))} onClick={() => toggle(s)}>{s}</button>
            ))}
          </div>
          {loading && <p className="m-0 mt-2 text-sm text-[var(--muted)]">Loading subjects…</p>}
          {subjectsError && (
            <p role="alert" className="m-0 mt-2 text-sm text-[var(--danger)]">
              {subjectsError} <button type="button" className="font-semibold underline" onClick={retry}>Try again</button>
            </p>
          )}
        </fieldset>
        {/* With nothing left, a refusal below says the same. */}
        {(allowance.remaining > 0 || !error) && <p className="m-0 text-sm text-[var(--muted)]">{allowanceText(allowance)}</p>}
        <ErrorText>{error}</ErrorText>
        <div className="flex justify-end gap-2.5">
          <button type="button" className={secondaryButton} onClick={onClose}>Cancel</button>
          <button type="submit" className={solidButton} disabled={busy}>{busy ? 'Sending…' : 'Send invite'}</button>
        </div>
      </form>
    </Modal>
  );
};

InviteStudentDialog.propTypes = {
  allowance: PropTypes.shape({
    remaining: PropTypes.number.isRequired,
    perDay: PropTypes.number.isRequired,
    leftToday: PropTypes.number.isRequired,
    maxPending: PropTypes.number, // null for verified tutors: no limit
    availableAt: PropTypes.string, // only at the daily limit
  }).isRequired,
  onSubmit: PropTypes.func.isRequired,
  onClose: PropTypes.func.isRequired,
};

export default InviteStudentDialog;
