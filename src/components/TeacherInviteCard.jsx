import { useMemo, useState } from 'react';
import PropTypes from 'prop-types';
import { GraduationCap } from 'lucide-react';
import { useSelector } from 'react-redux';
import { apiClient, errorMessage } from '../api/client';
import { ErrorText, secondaryButton, solidButton } from './tutor/Modal';

/**
 * A teacher's invite with what they would see, and Accept and Decline. Calls
 * `onAnswered(status)` with the link's status once it has been answered.
 */
const TeacherInviteCard = ({ invite, onAnswered }) => {
  const token = useSelector((state) => state.auth.user?.token);
  const api = useMemo(() => apiClient(token), [token]);
  const [busy, setBusy] = useState(''); // 'accept' or 'decline' while sending
  const [error, setError] = useState('');
  const { tutor, organization, subjects } = invite;

  const answer = async (action) => {
    setBusy(action);
    setError('');
    try {
      const { data } = await api.post(`/invites/${invite.id}/${action}`);
      onAnswered(data.status);
    } catch (err) {
      setError(errorMessage(err, 'Couldn’t send your answer.'));
      setBusy('');
    }
  };

  return (
    <article className="flex flex-col gap-4 rounded-[18px] border border-[var(--line)] bg-[var(--surface)] p-5 text-left">
      <div className="flex items-center gap-3">
        <span className="grid h-11 w-11 flex-none place-items-center rounded-xl bg-[var(--accent-soft)] text-[var(--accent-ink)]">
          <GraduationCap className="h-6 w-6" aria-hidden="true" />
        </span>
        <div className="min-w-0">
          <h3 className="m-0 break-words text-[17px] font-bold leading-snug">{tutor.name}</h3>
          <p className="m-0 text-sm text-[var(--muted)]">{organization?.name ? `From ${organization.name}. ` : ''}Wants to connect as your teacher</p>
        </div>
      </div>
      <div className="text-[15px]">
        <p className="m-0 font-semibold">If you accept, they can see:</p>
        <ul className="m-0 mt-1 list-disc pl-5">
          <li>Your notebooks in <strong>{subjects.join(', ') || 'all subjects'}</strong>: their names, and the titles of notes and homework in them</li>
          <li>Your name, email, grade, streak and when you were last active</li>
        </ul>
        <p className="m-0 mt-2 text-[var(--muted)]">They can’t see what your notes or chats say.</p>
      </div>
      <ErrorText>{error}</ErrorText>
      <div className="mt-auto flex gap-2.5">
        <button type="button" className={solidButton} onClick={() => answer('accept')} disabled={!!busy}>{busy === 'accept' ? 'Accepting…' : 'Accept'}</button>
        <button type="button" className={secondaryButton} onClick={() => answer('decline')} disabled={!!busy}>{busy === 'decline' ? 'Declining…' : 'Decline'}</button>
      </div>
    </article>
  );
};

TeacherInviteCard.propTypes = {
  invite: PropTypes.shape({
    id: PropTypes.string.isRequired,
    tutor: PropTypes.shape({ name: PropTypes.string.isRequired }).isRequired,
    organization: PropTypes.shape({ name: PropTypes.string }), // null for independent tutors
    subjects: PropTypes.arrayOf(PropTypes.string).isRequired, // empty means all
  }).isRequired,
  onAnswered: PropTypes.func.isRequired,
};

export default TeacherInviteCard;
