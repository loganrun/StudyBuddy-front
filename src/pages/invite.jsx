import { useCallback, useEffect, useState } from 'react';
import { Brain } from 'lucide-react';
import { useDispatch, useSelector } from 'react-redux';
import { Link, useLocation, useSearchParams } from 'react-router-dom';
import { apiClient, errorMessage } from '../api/client';
import TeacherInviteCard from '../components/TeacherInviteCard';
import { secondaryButton, solidButton } from '../components/tutor/Modal';
import { logoutSuccess } from '../reducers/authReducer';
import { THEMES, useDarkMode } from '../theme/appTheme';

const cardClass = 'flex flex-col items-center gap-4 rounded-[20px] border border-[var(--line)] bg-[var(--surface)] p-6 text-center sm:p-8';
const titleClass = 'm-0 text-2xl font-extrabold leading-tight';

/**
 * Opened from a teacher's invite email: /invite?token=… Asks the student to
 * log in or sign up (both come back here), then shows the invite.
 */
const Invite = () => {
  const [params] = useSearchParams();
  const inviteToken = params.get('token') || '';
  const { pathname, search } = useLocation();
  const dispatch = useDispatch();
  const loginToken = useSelector((state) => state.auth.user?.token);
  const [darkMode] = useDarkMode();
  const [invite, setInvite] = useState(null);
  const [error, setError] = useState(null); // { code, message }
  const [answer, setAnswer] = useState(''); // the link's status once answered

  const load = useCallback(async () => {
    setError(null);
    setInvite(null);
    try {
      const { data } = await apiClient(loginToken).get(`/invites/token/${encodeURIComponent(inviteToken)}`);
      setInvite(data);
    } catch (err) {
      setError({ code: err.response?.data?.code, message: errorMessage(err, 'Couldn’t load this invite.') });
    }
  }, [loginToken, inviteToken]);

  useEffect(() => {
    if (!loginToken) return;
    if (inviteToken) load();
    else setError({ code: 'invite_not_found', message: 'This invite link isn’t complete. Open it again from your email.' });
  }, [loginToken, inviteToken, load]);

  const comeBack = { from: `${pathname}${search}` };
  const toDashboard = <Link to="/dashboard" className={`${solidButton} no-underline`}>Go to your dashboard</Link>;

  let content;
  if (!loginToken) {
    content = (
      <div className={cardClass}>
        <h1 className={titleClass}>A teacher invited you</h1>
        <p className="m-0 text-[15px] text-[var(--muted)]">Log in or sign up as a student to see who it’s from and choose whether to accept. Use the email address the invite was sent to.</p>
        <div className="flex flex-wrap justify-center gap-2.5">
          <Link to="/login" state={comeBack} className={`${solidButton} no-underline`}>Log in</Link>
          <Link to="/signup" state={comeBack} className={`${secondaryButton} no-underline`}>Sign up</Link>
        </div>
      </div>
    );
  } else if (answer) {
    content = (
      <div className={cardClass} role="status">
        <h1 className={titleClass}>{answer === 'active' ? `You’re connected to ${invite.tutor.name}` : 'Invite declined'}</h1>
        <p className="m-0 text-[15px] text-[var(--muted)]">
          {answer === 'active' ? 'They can now invite you to live sessions.' : `${invite.tutor.name} can’t see your activity.`}
        </p>
        {toDashboard}
      </div>
    );
  } else if (error) {
    content = (
      <div className={cardClass} role="alert">
        <h1 className={titleClass}>Can’t show this invite</h1>
        <p className="m-0 text-[15px] text-[var(--muted)]">{error.message}</p>
        <div className="flex flex-wrap justify-center gap-2.5">
          {!error.code && <button type="button" className={secondaryButton} onClick={load}>Try again</button>}
          {toDashboard}
        </div>
      </div>
    );
  } else if (invite && !invite.emailMatches) {
    content = (
      <div className={cardClass}>
        <h1 className={titleClass}>This invite went to another email</h1>
        <p className="m-0 text-[15px] text-[var(--muted)]">
          It was sent to <strong>{invite.invitedEmail}</strong>, but you’re logged in as <strong>{invite.accountEmail}</strong>. Log in with the account that uses the invited address.
        </p>
        <div className="flex flex-wrap justify-center gap-2.5">
          <button type="button" className={secondaryButton} onClick={() => dispatch(logoutSuccess())}>Use another account</button>
          {toDashboard}
        </div>
      </div>
    );
  } else if (invite) {
    content = (
      <>
        <h1 className={`${titleClass} text-center`}>A teacher invited you</h1>
        <TeacherInviteCard invite={invite} onAnswered={setAnswer} />
      </>
    );
  } else {
    content = <p className="m-0 text-center text-[var(--muted)]">Loading your invite…</p>;
  }

  return (
    <div
      style={THEMES[darkMode ? 'dark' : 'light']}
      className="flex min-h-screen flex-col items-center justify-center gap-6 bg-[var(--bg)] p-4 font-['Inter',system-ui,sans-serif] text-[var(--ink)]"
    >
      <div className="flex items-center gap-2.5">
        <span className="grid h-10 w-10 place-items-center rounded-xl bg-[var(--accent)]">
          <Brain className="h-6 w-6 text-white" aria-hidden="true" />
        </span>
        <span className="text-xl font-extrabold tracking-tight">Study Buddy</span>
      </div>
      <main className="flex w-full max-w-[480px] flex-col gap-4">{content}</main>
    </div>
  );
};

export default Invite;
