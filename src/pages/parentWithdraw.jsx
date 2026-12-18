import { useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { apiClient, errorMessage } from '../api/client';
import ParentLinkCard from '../components/ParentLinkCard';
import { ErrorText, solidButton } from '../components/tutor/Modal';

const INCOMPLETE = { code: 'invalid', message: 'This link isn’t complete. Open it again from your email.' };

/**
 * Opened from the email confirming a parent's approval, without a login:
 * /parent-withdraw?token=… Nothing is sent until the button is pressed.
 */
const ParentWithdraw = () => {
  const [params] = useSearchParams();
  const token = params.get('token') || '';
  const [linkError, setLinkError] = useState(token ? null : INCOMPLETE);
  const [sending, setSending] = useState(false);
  const [sendError, setSendError] = useState('');
  const [name, setName] = useState(''); // the student's, once withdrawn

  const withdraw = async () => {
    setSending(true);
    setSendError('');
    try {
      const { data } = await apiClient().post('/parent/withdraw', { token });
      setName(data.studentName);
    } catch (err) {
      const code = err.response?.data?.code;
      const message = errorMessage(err, 'Couldn’t withdraw your approval. Please try again.');
      if (code) setLinkError({ code, message });
      else setSendError(message);
    } finally {
      setSending(false);
    }
  };

  if (name) {
    return (
      <ParentLinkCard title="Approval withdrawn">
        <div role="status" className="flex flex-col gap-3 text-[var(--muted)]">
          <p className="m-0">{name}’s account is locked. If no parent approves it again, we’ll delete it and everything in it after 60 days.</p>
          <p className="m-0">If you change your mind, {name} can send you a new request from their account.</p>
        </div>
      </ParentLinkCard>
    );
  }

  return (
    <ParentLinkCard title="Withdraw your approval?" error={linkError}>
      <p className="m-0 text-[var(--muted)]">Your child’s Study Buddy account will lock right away, until a parent approves it again. If that doesn’t happen, we’ll delete the account and everything in it after 60 days.</p>
      <ErrorText>{sendError}</ErrorText>
      <button type="button" className={`${solidButton} self-start`} onClick={withdraw} disabled={sending}>{sending ? 'Withdrawing…' : 'Withdraw my approval'}</button>
    </ParentLinkCard>
  );
};

export default ParentWithdraw;
