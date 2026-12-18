import { useCallback, useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { apiClient, errorMessage } from '../api/client';
import ParentLinkCard from '../components/ParentLinkCard';
import { ErrorText, secondaryButton, solidButton } from '../components/tutor/Modal';

const INCOMPLETE = { code: 'invalid', message: 'This link isn’t complete. Open it again from your email.' };

/**
 * Opened from the approval email to a parent, without a login:
 * /parent-approval?token=…&answer=approve|decline. `answer` only decides which
 * button stands out. Nothing is sent until one is pressed, because mail
 * scanners open links too.
 *
 * The explanation says the same as the email (parentApproval in the backend's
 * services/emailTemplates.js). Change them together.
 */
const ParentApproval = () => {
  const [params] = useSearchParams();
  const token = params.get('token') || '';
  const declining = params.get('answer') === 'decline';
  const [request, setRequest] = useState(null); // { studentName }
  const [linkError, setLinkError] = useState(null); // { code, message }: the link can't be used
  const [sending, setSending] = useState(''); // 'approve' or 'decline'
  const [sendError, setSendError] = useState('');
  const [result, setResult] = useState(''); // 'granted' or 'declined'

  const load = useCallback(async () => {
    setLinkError(null);
    if (!token) {
      setLinkError(INCOMPLETE);
      return;
    }
    try {
      const { data } = await apiClient().get(`/parent/approval/${encodeURIComponent(token)}`);
      setRequest(data);
    } catch (err) {
      setLinkError({ code: err.response?.data?.code, message: errorMessage(err, 'Couldn’t load this request.') });
    }
  }, [token]);

  useEffect(() => { load(); }, [load]);

  const send = async (answer) => {
    setSending(answer);
    setSendError('');
    try {
      const { data } = await apiClient().post('/parent/approval', { token, answer });
      setResult(data.status);
    } catch (err) {
      const code = err.response?.data?.code;
      const message = errorMessage(err, 'Couldn’t send your answer. Please try again.');
      if (code) setLinkError({ code, message });
      else setSendError(message);
    } finally {
      setSending('');
    }
  };

  const name = request?.studentName;

  if (result) {
    return (
      <ParentLinkCard title={result === 'granted' ? `You approved ${name}’s account` : `You declined ${name}’s account`}>
        <div role="status" className="flex flex-col gap-3 text-[var(--muted)]">
          {result === 'granted' ? (
            <>
              <p className="m-0">{name} can use Study Buddy now.</p>
              <p className="m-0">We’ll email you a confirmation. Keep it: it has links to withdraw your approval or delete the account at any time.</p>
            </>
          ) : (
            <>
              <p className="m-0">{name} can’t use Study Buddy. If no parent approves the account, we’ll delete it and everything in it after 60 days.</p>
              <p className="m-0">To delete it now, use the delete link in our email. If you change your mind, {name} can send you a new request.</p>
            </>
          )}
        </div>
      </ParentLinkCard>
    );
  }

  const button = (answer, label, busyLabel) => (
    <button type="button" className={(answer === 'decline') === declining ? solidButton : secondaryButton} onClick={() => send(answer)} disabled={!!sending}>
      {sending === answer ? busyLabel : label}
    </button>
  );

  return (
    <ParentLinkCard title={name ? `Can ${name} use Study Buddy?` : 'Study Buddy account request'} error={linkError} onRetry={load}>
      {name ? (
        <>
          <p className="m-0">{name} signed up for Study Buddy, a study app, and gave us your email as their parent or guardian. Because they are under 13, they can’t use it unless you approve.</p>
          <section>
            <h2 className="m-0 text-base font-bold">What we collect</h2>
            <ul className="m-0 mt-1 list-disc pl-5">
              <li>Their name, email, grade, and birth month and year</li>
              <li>The notebooks, notes, homework and recordings they add</li>
              <li>Their chats with the AI study helper</li>
              <li>When they use the app</li>
            </ul>
          </section>
          <section>
            <h2 className="m-0 text-base font-bold">Who can see it</h2>
            <ul className="m-0 mt-1 list-disc pl-5">
              <li>Teachers they connect with can see their name, email, grade, streak and when they were last active. They also see the names of notebooks, and the titles of notes and homework, in the subjects they cover.</li>
              <li>Teachers can’t see what their notes or chats say.</li>
              <li>Services that run the app for us, such as AI and storage providers, process this information too.</li>
            </ul>
          </section>
          <section>
            <h2 className="m-0 text-base font-bold">Teachers they connect with later</h2>
            <p className="m-0 mt-1">Your approval also covers teachers {name} connects with later. We’ll email you about each one, and ask you first if it’s an independent tutor we haven’t verified. You can remove any teacher.</p>
          </section>
          <ErrorText>{sendError}</ErrorText>
          <div className="flex flex-wrap gap-2.5">
            {button('approve', 'Approve', 'Approving…')}
            {button('decline', 'Decline', 'Declining…')}
          </div>
          <p className="m-0 text-sm text-[var(--muted)]">If you don’t know this child, choose Decline.</p>
        </>
      ) : (
        <p className="m-0 text-[var(--muted)]">Loading…</p>
      )}
    </ParentLinkCard>
  );
};

export default ParentApproval;
