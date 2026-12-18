import { useMemo, useState } from 'react';
import PropTypes from 'prop-types';
import { useSelector } from 'react-redux';
import { apiClient, errorMessage } from '../api/client';
import InviteDetails from './InviteDetails';
import { ErrorText, fieldClass, labelClass, secondaryButton, solidButton } from './tutor/Modal';

/**
 * A teacher's invite with what they would see, and Accept and Decline. Calls
 * `onAnswered(status)` with the link's status once it has been answered.
 *
 * `inviteToken` (from the emailed link) lets a student answer an invite sent
 * to a different email. The server then asks them to confirm before accepting,
 * and for an organization's invite also wants a code sent to the invited email.
 */
const TeacherInviteCard = ({ invite, inviteToken, onAnswered }) => {
  const token = useSelector((state) => state.auth.user?.token);
  const api = useMemo(() => apiClient(token), [token]);
  const [busy, setBusy] = useState(''); // 'accept', 'decline' or 'code' while sending
  const [error, setError] = useState('');
  const [confirming, setConfirming] = useState(null); // { invitedEmail, accountEmail, codeRequired } while asking
  const [codeSent, setCodeSent] = useState(null); // { sentTo, expiresAt } once a code was emailed
  const [code, setCode] = useState('');
  const { tutor } = invite;

  const answer = async (action, extra) => {
    setBusy(action);
    setError('');
    try {
      const { data } = await api.post(`/invites/${invite.id}/${action}`, { token: inviteToken, ...extra });
      onAnswered(data.status);
    } catch (err) {
      const reply = err.response?.data;
      if (reply?.code === 'confirmation_required') {
        setConfirming({ invitedEmail: reply.invitedEmail, accountEmail: reply.accountEmail, codeRequired: reply.codeRequired });
      } else {
        setError(errorMessage(err, 'Couldn’t send your answer.'));
      }
      setBusy('');
    }
  };

  // Nothing is sent: the invite stays pending until it's confirmed or declined.
  const cancelConfirm = () => {
    setConfirming(null);
    setCodeSent(null);
    setError('');
  };

  const sendCode = async () => {
    setBusy('code');
    setError('');
    setCode('');
    try {
      const { data } = await api.post(`/invites/${invite.id}/code`, { token: inviteToken });
      setCodeSent(data);
    } catch (err) {
      setError(errorMessage(err, 'Couldn’t send the code.'));
    } finally {
      setBusy('');
    }
  };

  const enterCode = (e) => {
    e.preventDefault();
    if (/^\d{6}$/.test(code)) answer('accept', { confirmDifferentEmail: true, code });
    else setError('Enter the 6 digits from the email.');
  };

  if (codeSent) {
    return (
      <form onSubmit={enterCode} noValidate aria-labelledby={`code-title-${invite.id}`} className="flex flex-col gap-4 rounded-[18px] border border-[var(--line)] bg-[var(--surface)] p-5 text-left">
        <h3 id={`code-title-${invite.id}`} className="m-0 text-[17px] font-bold leading-snug">Enter the code we emailed</h3>
        <p className="m-0 break-words text-[15px]">
          We sent a 6-digit code to <strong>{codeSent.sentTo}</strong>. It works until {new Date(codeSent.expiresAt).toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' })}.
        </p>
        <div>
          <label className={labelClass} htmlFor={`code-${invite.id}`}>Code</label>
          <input id={`code-${invite.id}`} type="text" inputMode="numeric" autoComplete="one-time-code" maxLength={6} autoFocus className={fieldClass} value={code} onChange={(e) => setCode(e.target.value.replace(/\D/g, ''))} />
        </div>
        <ErrorText>{error}</ErrorText>
        <div className="flex flex-wrap gap-2.5">
          <button type="submit" className={solidButton} disabled={!!busy}>{busy === 'accept' ? 'Accepting…' : 'Accept invite'}</button>
          <button type="button" className={secondaryButton} onClick={sendCode} disabled={!!busy}>{busy === 'code' ? 'Sending…' : 'Send a new code'}</button>
          <button type="button" className={secondaryButton} onClick={cancelConfirm} disabled={!!busy}>Cancel</button>
        </div>
      </form>
    );
  }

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
          {confirming.codeRequired && <p className="m-0">To check that this invite is yours, we’ll email a code to the address it was sent to.</p>}
        </div>
        <ErrorText>{error}</ErrorText>
        <div className="flex gap-2.5">
          <button key="confirm" type="button" className={solidButton} onClick={confirming.codeRequired ? sendCode : () => answer('accept', { confirmDifferentEmail: true })} disabled={!!busy}>{confirming.codeRequired ? (busy ? 'Sending…' : 'Email the code') : (busy ? 'Confirming…' : 'Confirm')}</button>
          <button key="cancel" type="button" autoFocus className={secondaryButton} onClick={cancelConfirm} disabled={!!busy}>Cancel</button>
        </div>
      </section>
    );
  }

  return (
    <article className="flex flex-col gap-4 rounded-[18px] border border-[var(--line)] bg-[var(--surface)] p-5 text-left">
      <InviteDetails invite={invite} />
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
