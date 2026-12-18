import { useMemo, useState } from 'react';
import PropTypes from 'prop-types';
import { GraduationCap } from 'lucide-react';
import { useSelector } from 'react-redux';
import { apiClient, errorMessage } from '../api/client';
import { ErrorText, secondaryButton, solidButton } from './tutor/Modal';

/**
 * A teacher's invite with what they would see, and Accept and Decline. Calls
 * `onAnswered(status)` with the link's status once it has been answered.
 *
 * `inviteToken` (from the emailed link) lets a student answer an invite sent
 * to a different email. The server then asks them to confirm before accepting.
 */
const TeacherInviteCard = ({ invite, inviteToken, onAnswered }) => {
  const token = useSelector((state) => state.auth.user?.token);
  const api = useMemo(() => apiClient(token), [token]);
  const [busy, setBusy] = useState(''); // 'accept' or 'decline' while sending
  const [error, setError] = useState('');
  const [confirming, setConfirming] = useState(null); // { invitedEmail, accountEmail } while asking
  const { tutor, organization, subjects } = invite;

  const answer = async (action, extra) => {
    setBusy(action);
    setError('');
    try {
      const { data } = await api.post(`/invites/${invite.id}/${action}`, { token: inviteToken, ...extra });
      onAnswered(data.status);
    } catch (err) {
      const reply = err.response?.data;
      if (reply?.code === 'confirmation_required') {
        setConfirming({ invitedEmail: reply.invitedEmail, accountEmail: reply.accountEmail });
      } else {
        setError(errorMessage(err, 'Couldn’t send your answer.'));
      }
      setBusy('');
    }
  };

  // Nothing is sent: the invite stays pending until it's confirmed or declined.
  const cancelConfirm = () => {
    setConfirming(null);
    setError('');
  };

  if (confirming) {
    return (
      <section
        role="alertdialog"
        aria-labelledby={`confirm-${invite.id}`}
        aria-describedby={`confirm-${invite.id}-text`}
        className="flex flex-col gap-4 rounded-[18px] border border-[var(--line)] bg-[var(--surface)] p-5 text-left"
      >
        <h3 id={`confirm-${invite.id}`} className="m-0 text-[17px] font-bold leading-snug">Link this teacher to your account?</h3>
        <div id={`confirm-${invite.id}-text`} className="flex flex-col gap-3 text-[15px]">
          <p className="m-0">The invite from {tutor.name} was sent to a different email than your account’s.</p>
          <dl className="m-0 flex flex-col gap-2 rounded-xl bg-[var(--surface-2)] p-3.5">
            <div>
              <dt className="text-[13px] text-[var(--muted)]">Invite sent to</dt>
              <dd className="m-0 break-words font-semibold">{confirming.invitedEmail}</dd>
            </div>
            <div>
              <dt className="text-[13px] text-[var(--muted)]">Your account</dt>
              <dd className="m-0 break-words font-semibold">{confirming.accountEmail}</dd>
            </div>
          </dl>
          <p className="m-0 text-[var(--muted)]">{tutor.name} will see your account’s email.</p>
        </div>
        <ErrorText>{error}</ErrorText>
        <div className="flex gap-2.5">
          <button key="confirm" type="button" className={solidButton} onClick={() => answer('accept', { confirmDifferentEmail: true })} disabled={!!busy}>{busy ? 'Confirming…' : 'Confirm'}</button>
          <button key="cancel" type="button" autoFocus className={secondaryButton} onClick={cancelConfirm} disabled={!!busy}>Cancel</button>
        </div>
      </section>
    );
  }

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
  inviteToken: PropTypes.string,
  onAnswered: PropTypes.func.isRequired,
};

export default TeacherInviteCard;
