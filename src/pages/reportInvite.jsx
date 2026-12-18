import { useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { apiClient, errorMessage } from '../api/client';
import PublicPage from '../components/PublicPage';
import { ErrorText, solidButton } from '../components/tutor/Modal';

const textClass = 'm-0 text-[15px] text-[var(--muted)]';

/**
 * Opened from "Report this invite" in a teacher's invite email, without a
 * login: /report-invite?token=… Nothing is sent until the button is pressed,
 * because mail scanners open links too.
 */
const ReportInvite = () => {
  const [params] = useSearchParams();
  const token = params.get('token') || '';
  const [status, setStatus] = useState(token ? 'ask' : 'invalid'); // ask | sending | done | invalid
  const [error, setError] = useState('');

  const report = async () => {
    setStatus('sending');
    setError('');
    try {
      await apiClient().post('/invites/report', { token });
      setStatus('done');
    } catch (err) {
      if (err.response?.data?.code === 'report_link_invalid') {
        setStatus('invalid');
      } else {
        setError(errorMessage(err, 'Couldn’t send your report. Please try again.'));
        setStatus('ask');
      }
    }
  };

  const title = {
    done: 'Invite reported',
    invalid: 'This report link isn’t valid',
  }[status] || 'Report this invite?';

  return (
    <PublicPage>
      <main className="flex w-full max-w-[460px] flex-col items-center gap-4 rounded-[20px] border border-[var(--line)] bg-[var(--surface)] p-6 text-center sm:p-8">
        <div role="status" className="flex flex-col gap-2">
          <h1 className="m-0 text-2xl font-extrabold leading-tight">{title}</h1>
          {status === 'done' && (
            <>
              <p className={textClass}>Thanks for telling us. If the invite was still waiting for an answer, it’s now cancelled.</p>
              <p className={textClass}>If you had already accepted it, the teacher is still connected. You can remove them under My teachers when you’re logged in.</p>
            </>
          )}
          {status === 'invalid' && <p className={textClass}>Open the link again from your email. If it was copied, part of it may be missing.</p>}
          {(status === 'ask' || status === 'sending') && (
            <p className={textClass}>Report it if you don’t know this teacher or didn’t expect the invite. If it hasn’t been answered yet, we’ll cancel it and stop this teacher from inviting you again for 30 days.</p>
          )}
        </div>
        <ErrorText>{error}</ErrorText>
        {(status === 'ask' || status === 'sending') && (
          <button type="button" className={solidButton} onClick={report} disabled={status === 'sending'}>
            {status === 'sending' ? 'Reporting…' : 'Report invite'}
          </button>
        )}
      </main>
    </PublicPage>
  );
};

export default ReportInvite;
