import { useMemo, useState } from 'react';
import PropTypes from 'prop-types';
import { useSelector } from 'react-redux';
import { apiClient, errorMessage } from '../api/client';
import { ErrorText, secondaryButton, solidButton } from './tutor/Modal';

/**
 * A teacher's request to see more subjects, with Approve and Decline for each.
 * `onAnswered(message)` runs once the request has changed on the server.
 */
const SubjectRequest = ({ teacher, onAnswered }) => {
  const token = useSelector((state) => state.auth.user?.token);
  const api = useMemo(() => apiClient(token), [token]);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const { name } = teacher.tutor;

  const answer = async (subject, action) => {
    setBusy(true);
    setError('');
    try {
      await api.post(`/teachers/${teacher.id}/subjects/${action}`, { subjects: [subject] });
      await onAnswered(action === 'approve' ? `${name} can now see your ${subject} notebooks.` : `You declined ${subject}. ${name} can’t see it.`);
    } catch (err) {
      const message = errorMessage(err, 'Couldn’t send your answer.');
      if (err.response?.data?.code === 'request_changed') await onAnswered(message);
      else setError(message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="flex flex-col gap-3 rounded-xl bg-[var(--accent-soft)] p-3.5 text-[var(--accent-ink)]">
      <p className="m-0 text-[15px] font-semibold">{name} is asking to see more of your notebooks</p>
      <ul className="m-0 flex list-none flex-col gap-2.5 p-0">
        {teacher.pendingSubjects.map((s) => (
          <li key={s} className="flex flex-wrap items-center justify-between gap-2">
            <span className="text-[15px] font-bold">{s}</span>
            <span className="flex gap-2">
              <button type="button" className={`${solidButton} h-10`} onClick={() => answer(s, 'approve')} disabled={busy} aria-label={`Approve ${s}`}>Approve</button>
              <button type="button" className={`${secondaryButton} h-10`} onClick={() => answer(s, 'decline')} disabled={busy} aria-label={`Decline ${s}`}>Decline</button>
            </span>
          </li>
        ))}
      </ul>
      <ErrorText>{error}</ErrorText>
    </div>
  );
};

SubjectRequest.propTypes = {
  teacher: PropTypes.shape({
    id: PropTypes.string.isRequired, // the link's ID
    tutor: PropTypes.shape({ name: PropTypes.string.isRequired }).isRequired,
    pendingSubjects: PropTypes.arrayOf(PropTypes.string).isRequired,
  }).isRequired,
  onAnswered: PropTypes.func.isRequired,
};

export default SubjectRequest;
