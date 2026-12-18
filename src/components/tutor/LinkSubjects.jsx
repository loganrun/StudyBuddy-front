import { useMemo, useState } from 'react';
import PropTypes from 'prop-types';
import { X } from 'lucide-react';
import { useSelector } from 'react-redux';
import { apiClient, errorMessage } from '../../api/client';
import { useSubjects } from '../../hooks/useSubjects';
import { ErrorText, secondaryButton, solidButton } from './Modal';

const chipClass = 'inline-flex h-9 items-center gap-1 rounded-full pl-3.5 text-sm font-semibold';
const removeClass = 'grid h-9 w-9 place-items-center rounded-full hover:bg-[var(--hover)] disabled:opacity-50';

/**
 * The subjects a tutor sees for one student. Giving one up works at once; more
 * have to be approved by the student. `onChanged()` runs after anything that
 * may have changed the link, so the panel can load it again.
 */
const LinkSubjects = ({ link, studentName, onChanged }) => {
  const token = useSelector((state) => state.tutorauth.tutor?.token);
  const api = useMemo(() => apiClient(token), [token]);
  const { subjects: list, error: listError, retry } = useSubjects();
  const [confirming, setConfirming] = useState(''); // subject about to be removed
  const [asking, setAsking] = useState(false);
  const [chosen, setChosen] = useState([]);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');

  const { pendingSubjects: pending } = link;
  const hasAll = link.subjects.length === 0;
  const held = hasAll ? list : link.subjects;
  const available = list.filter((s) => !held.includes(s) && !pending.includes(s));

  const send = async (request, done) => {
    setBusy(true);
    setError('');
    setNotice('');
    try {
      await request();
      setNotice(done);
      setConfirming('');
      setAsking(false);
      setChosen([]);
    } catch (err) {
      setError(errorMessage(err, 'Couldn’t change the subjects.'));
    }
    await onChanged(); // after a refusal too: the student may have answered meanwhile
    setBusy(false);
  };

  const remove = (subject, done) => send(() => api.delete(`/tutorPortal/links/${link.id}/subjects/${encodeURIComponent(subject)}`), done);
  const ask = () => send(() => api.post(`/tutorPortal/links/${link.id}/subjects`, { subjects: chosen }), `Request sent. You’ll see more once ${studentName} approves.`);
  const toggle = (s) => setChosen((c) => (c.includes(s) ? c.filter((x) => x !== s) : [...c, s]));

  return (
    <section aria-labelledby="subjects-title" className="flex flex-col gap-3">
      <h3 id="subjects-title" className="m-0 text-base font-bold">{hasAll ? 'Subjects you see: all' : 'Subjects you see'}</h3>
      <ul className="m-0 flex list-none flex-wrap gap-2 p-0">
        {held.map((s) => (
          <li key={s} className={`${chipClass} bg-[var(--chip)]`}>
            {s}
            <button type="button" className={removeClass} onClick={() => { setError(''); setNotice(''); setConfirming(s); }} disabled={busy} aria-label={`Stop seeing ${s}`}>
              <X className="h-4 w-4" aria-hidden="true" />
            </button>
          </li>
        ))}
        {pending.map((s) => (
          <li key={s} className={`${chipClass} border border-dashed border-[var(--line)] text-[var(--muted)]`}>
            {s} (waiting)
            <button type="button" className={removeClass} onClick={() => remove(s, `Request for ${s} withdrawn.`)} disabled={busy} aria-label={`Withdraw the request for ${s}`}>
              <X className="h-4 w-4" aria-hidden="true" />
            </button>
          </li>
        ))}
      </ul>

      {confirming && (
        <div className="flex flex-col gap-2.5 rounded-xl bg-[var(--surface-2)] p-3.5">
          <p className="m-0 text-sm">Stop seeing {confirming}? To see it again, you’d need {studentName}’s approval.</p>
          <div className="flex gap-2.5">
            <button type="button" className={`${solidButton} h-10`} onClick={() => remove(confirming, `You no longer see ${confirming}.`)} disabled={busy}>{busy ? 'Removing…' : `Remove ${confirming}`}</button>
            <button type="button" className={`${secondaryButton} h-10`} onClick={() => { setConfirming(''); setError(''); }} disabled={busy}>Keep</button>
          </div>
        </div>
      )}

      {asking ? (
        <div className="flex flex-col gap-2.5 rounded-xl bg-[var(--surface-2)] p-3.5">
          <p className="m-0 text-sm">Which subjects do you want to add? {studentName} has to approve them.</p>
          <div className="flex flex-wrap gap-2">
            {available.map((s) => (
              <button key={s} type="button" aria-pressed={chosen.includes(s)} onClick={() => toggle(s)} className={`h-9 rounded-full border px-3.5 text-sm font-semibold ${chosen.includes(s) ? 'border-[var(--accent)] bg-[var(--accent)] text-white' : 'border-[var(--line)] bg-[var(--surface)]'}`}>{s}</button>
            ))}
          </div>
          <div className="flex gap-2.5">
            <button type="button" className={`${solidButton} h-10`} onClick={ask} disabled={busy || !chosen.length}>{busy ? 'Sending…' : 'Send request'}</button>
            <button type="button" className={`${secondaryButton} h-10`} onClick={() => { setAsking(false); setChosen([]); setError(''); }} disabled={busy}>Cancel</button>
          </div>
        </div>
      ) : (
        available.length > 0 && (
          <button type="button" className={`${secondaryButton} h-10 self-start`} onClick={() => { setNotice(''); setError(''); setAsking(true); }} disabled={busy}>Ask for more subjects</button>
        )
      )}

      {listError && (
        <p role="alert" className="m-0 text-sm text-[var(--danger)]">
          {listError} <button type="button" className="font-semibold underline" onClick={retry}>Try again</button>
        </p>
      )}
      <ErrorText>{error}</ErrorText>
      {notice && <p role="status" className="m-0 text-sm font-semibold text-[var(--ok-ink)]">{notice}</p>}
    </section>
  );
};

LinkSubjects.propTypes = {
  link: PropTypes.shape({
    id: PropTypes.string.isRequired,
    subjects: PropTypes.arrayOf(PropTypes.string).isRequired, // empty means all
    pendingSubjects: PropTypes.arrayOf(PropTypes.string).isRequired,
  }).isRequired,
  studentName: PropTypes.string.isRequired,
  onChanged: PropTypes.func.isRequired,
};

export default LinkSubjects;
