import { useCallback, useMemo, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import { apiClient, errorMessage, fieldErrors } from '../../api/client';
import { accountFlagsChanged, logoutSuccess } from '../../reducers/authReducer';
import { shortDate } from '../../utils/dates';
import PublicPage from '../PublicPage';
import TeacherNotices from '../TeacherNotices';
import { ErrorText, fieldClass, labelClass, secondaryButton, solidButton } from '../tutor/Modal';
import LockedNotebooks from './LockedNotebooks';

const DAY = 24 * 60 * 60 * 1000;

// When a locked account is deleted. The server may not have set a date yet.
const deletionText = (deletesAt) => {
  if (!deletesAt) return '';
  const days = Math.ceil((new Date(deletesAt) - Date.now()) / DAY);
  if (days <= 0) return 'If that doesn’t happen now, it will be deleted today or tomorrow.';
  return `If that doesn’t happen, it will be deleted in ${days === 1 ? '1 day' : `${days} days`}, after ${shortDate(deletesAt)}.`;
};

// By the server's status for the account.
const TEXT = {
  email_needed: {
    title: 'Ask a parent to approve your account',
    body: 'A parent or guardian needs to say yes before you can use Study Buddy. Enter their email and we’ll ask them.',
  },
  pending: { title: 'Waiting for your parent' },
  declined: {
    title: 'Your parent didn’t approve your account',
    body: 'Talk to them about it. If they change their mind, enter their email and we’ll ask again.',
  },
  revoked: {
    title: 'Your parent took back their approval',
    body: 'Talk to them about it. If they change their mind, enter their email and we’ll ask again.',
  },
};

/**
 * Shown instead of the app while a student's account is locked: it needs a
 * parent's approval. They can only read their notebooks, and ask a parent. It
 * goes away once the server says nobody is being waited for.
 */
const LockedAccount = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const token = useSelector((state) => state.auth.user.token);
  const { waitingForParent, notebooks } = useSelector((state) => state.auth.user.payload.user);
  const { status, parentEmail, expiresAt, deletesAt } = waitingForParent;
  const api = useMemo(() => apiClient(token), [token]);
  const [reading, setReading] = useState(false); // looking at their notebooks
  const [changing, setChanging] = useState(false); // entering another email while one is pending
  const [email, setEmail] = useState('');
  const [busy, setBusy] = useState('');  // 'send', 'resend' or 'check' while waiting for the server
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');

  const refresh = useCallback(async () => {
    const { data } = await api.get('/auth');
    dispatch(accountFlagsChanged(data));
    return data.waitingForParent;
  }, [api, dispatch]);

  const start = (action) => {
    setBusy(action);
    setError('');
    setNotice('');
  };

  const ask = async (action, request) => {
    start(action);
    try {
      const { data } = await request();
      dispatch(accountFlagsChanged(data));
      setChanging(false);
      setNotice('Email sent. Ask your parent to check their inbox.');
    } catch (err) {
      setError(fieldErrors(err).parentEmail || errorMessage(err, 'Couldn’t send the email.'));
      const code = err.response?.data?.code;
      if (code && code !== 'parent_email_limit') {
        // The account changed meanwhile, or the new address was saved but the email failed.
        setChanging(false);
        await refresh().catch(() => {});
      }
    } finally {
      setBusy('');
    }
  };

  const submit = (e) => {
    e.preventDefault();
    ask('send', () => api.post('/users/parent-email', { parentEmail: email }));
  };

  const check = async () => {
    start('check');
    try {
      if (await refresh()) setNotice('No approval yet.');
    } catch (err) {
      setError(errorMessage(err, 'Couldn’t check. Please try again.'));
    } finally {
      setBusy('');
    }
  };

  const logout = () => {
    dispatch(logoutSuccess());
    navigate('/');
  };

  const pending = status === 'pending';
  const expired = pending && expiresAt && new Date(expiresAt) <= new Date();
  const { title, body } = TEXT[status];
  const deletion = deletionText(deletesAt);

  if (reading) {
    return <LockedNotebooks lockText={`Your account is locked until a parent approves it. ${deletion}`} onBack={() => setReading(false)} />;
  }

  return (
    <PublicPage>
      <main className="flex w-full max-w-[480px] flex-col gap-5 rounded-[20px] border border-[var(--line)] bg-[var(--surface)] p-6 sm:p-8">
        <div className="flex flex-col gap-2">
          <h1 className="m-0 text-2xl font-extrabold leading-tight">{title}</h1>
          {pending ? (
            <>
              <p className="m-0 break-words text-[15px] text-[var(--muted)]">
                We asked <strong className="text-[var(--ink)]">{parentEmail}</strong> to approve your account. You can use Study Buddy as soon as they say yes.
              </p>
              <p className="m-0 text-[15px] text-[var(--muted)]">
                {expired ? 'The link in that email has expired. Resend it to give them a new one.' : `The link in the email works until ${shortDate(expiresAt)}. If it isn’t there, check the spam folder.`}
              </p>
            </>
          ) : (
            <p className="m-0 text-[15px] text-[var(--muted)]">{body}</p>
          )}
        </div>

        {/* Losing a school's teacher can be why the account is locked. */}
        <TeacherNotices endedOnly />

        <div className="flex flex-col items-start gap-3 rounded-xl bg-[var(--flame-soft)] px-4 py-3 text-[15px] text-[var(--flame-ink)]">
          <p className="m-0"><strong>Your account is locked until a parent approves it.</strong> {deletion}</p>
          {notebooks?.length > 0 && (
            <>
              <p className="m-0">You can still read your notebooks, but you can’t add or change anything.</p>
              <button type="button" className={secondaryButton} onClick={() => setReading(true)}>Read my notebooks</button>
            </>
          )}
        </div>

        {(!pending || changing) && (
          <form onSubmit={submit} className="flex flex-col gap-3" noValidate>
            <div>
              <label htmlFor="parentEmail" className={labelClass}>Parent’s email</label>
              <input id="parentEmail" type="email" autoComplete="off" className={fieldClass} value={email} onChange={(e) => setEmail(e.target.value)} placeholder="parent@example.com" />
            </div>
            <div className="flex flex-wrap gap-2.5">
              <button type="submit" className={solidButton} disabled={!!busy}>{busy === 'send' ? 'Sending…' : 'Send email'}</button>
              {changing && <button type="button" className={secondaryButton} onClick={() => { setChanging(false); setError(''); }} disabled={!!busy}>Cancel</button>}
            </div>
          </form>
        )}
        {pending && !changing && (
          <div className="flex flex-wrap gap-2.5">
            <button type="button" className={solidButton} onClick={() => ask('resend', () => api.post('/users/parent-email/resend'))} disabled={!!busy}>{busy === 'resend' ? 'Sending…' : 'Resend email'}</button>
            <button type="button" className={secondaryButton} onClick={() => { setEmail(''); setError(''); setNotice(''); setChanging(true); }} disabled={!!busy}>Change email</button>
          </div>
        )}

        <ErrorText>{error}</ErrorText>
        {notice && <p role="status" className="m-0 text-[15px] font-semibold text-[var(--ok-ink)]">{notice}</p>}

        <div className="flex flex-wrap justify-between gap-2.5 border-t border-[var(--line)] pt-4">
          {pending ? <button type="button" className={secondaryButton} onClick={check} disabled={!!busy}>{busy === 'check' ? 'Checking…' : 'Check again'}</button> : <span />}
          <button type="button" className={secondaryButton} onClick={logout}>Log out</button>
        </div>
      </main>
    </PublicPage>
  );
};

export default LockedAccount;
