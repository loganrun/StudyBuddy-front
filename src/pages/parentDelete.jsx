import { useCallback, useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { apiClient, errorMessage } from '../api/client';
import ParentLinkCard from '../components/ParentLinkCard';
import { ErrorText } from '../components/tutor/Modal';
import { INCOMPLETE_LINK } from '../utils/parentLink';

/**
 * Opened from the delete link in emails to a parent, without a login:
 * /parent-delete?token=… Deleting is immediate and can't be undone, so it
 * takes ticking a box and pressing the button.
 */
const ParentDelete = () => {
  const [params] = useSearchParams();
  const token = params.get('token') || '';
  const [name, setName] = useState(''); // the student's
  const [linkError, setLinkError] = useState(null); // { code, message }: the link can't be used
  const [understood, setUnderstood] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [sendError, setSendError] = useState('');
  const [deleted, setDeleted] = useState(false);

  const load = useCallback(async () => {
    setLinkError(null);
    if (!token) {
      setLinkError(INCOMPLETE_LINK);
      return;
    }
    try {
      const { data } = await apiClient().get(`/parent/deletion/${encodeURIComponent(token)}`);
      setName(data.studentName);
    } catch (err) {
      setLinkError({ code: err.response?.data?.code, message: errorMessage(err, 'Couldn’t load this request.') });
    }
  }, [token]);

  useEffect(() => { load(); }, [load]);

  const remove = async () => {
    setDeleting(true);
    setSendError('');
    try {
      await apiClient().post('/parent/deletion', { token });
      setDeleted(true);
    } catch (err) {
      const code = err.response?.data?.code;
      if (code) setLinkError({ code, message: errorMessage(err) });
      // The server closes the account first, so it may be partly deleted. Trying again finishes it.
      else setSendError(err.response ? 'Something went wrong, and not everything may be deleted yet. Press the button again to finish.' : errorMessage(err));
    } finally {
      setDeleting(false);
    }
  };

  if (deleted) {
    return (
      <ParentLinkCard title={`${name}’s account is deleted`}>
        <div role="status" className="flex flex-col gap-3 text-[var(--muted)]">
          <p className="m-0">The account and everything in it are gone. {name} can’t log in any more.</p>
          <p className="m-0">We’ll email you a confirmation. You don’t need to do anything else.</p>
        </div>
      </ParentLinkCard>
    );
  }

  return (
    <ParentLinkCard title={name ? `Delete ${name}’s account?` : 'Delete an account'} error={linkError} onRetry={load}>
      {name ? (
        <>
          <p className="m-0">This deletes {name}’s Study Buddy account and everything in it, right away. Nobody can get it back, including us.</p>
          <section>
            <h2 className="m-0 text-base font-bold">What will be deleted</h2>
            <ul className="m-0 mt-1 list-disc pl-5">
              <li>Their name, email, grade, birth month and year, and login</li>
              <li>Their notebooks, notes, homework and recordings</li>
              <li>Their chats with the AI study helper</li>
              <li>Their connections to teachers, and any invites waiting for them</li>
            </ul>
            <p className="m-0 mt-2 text-[var(--muted)]">Teachers’ records of past live sessions will show only “Deleted student”.</p>
          </section>
          <label className="flex items-start gap-2.5 font-semibold">
            <input type="checkbox" checked={understood} onChange={(e) => setUnderstood(e.target.checked)} disabled={deleting} className="mt-0.5 h-5 w-5 rounded text-[var(--danger)] focus:ring-[var(--danger)]" />
            I understand that this can’t be undone.
          </label>
          <ErrorText>{sendError}</ErrorText>
          <button type="button" className="h-11 self-start rounded-xl bg-[var(--danger)] px-4 text-[15px] font-semibold text-[var(--surface)] disabled:opacity-50" onClick={remove} disabled={!understood || deleting}>
            {deleting ? 'Deleting…' : 'Delete the account'}
          </button>
          <p className="m-0 text-sm text-[var(--muted)]">To keep the account, close this page.</p>
        </>
      ) : (
        <p className="m-0 text-[var(--muted)]">Loading…</p>
      )}
    </ParentLinkCard>
  );
};

export default ParentDelete;
