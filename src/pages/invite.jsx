import { useCallback, useEffect, useRef, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { Link, useLocation, useSearchParams } from 'react-router-dom';
import { apiClient, errorMessage } from '../api/client';
import InviteSignupForm from '../components/InviteSignupForm';
import PublicPage from '../components/PublicPage';
import TeacherInviteCard from '../components/TeacherInviteCard';
import { secondaryButton, solidButton } from '../components/tutor/Modal';
import { loginSuccess, logoutSuccess } from '../reducers/authReducer';

const cardClass = 'flex flex-col items-center gap-4 rounded-[20px] border border-[var(--line)] bg-[var(--surface)] p-6 text-center sm:p-8';
const titleClass = 'm-0 text-2xl font-extrabold leading-tight';

// What to say once the invite is answered, by the link's new status.
const ANSWERS = {
  active: (name) => ({ title: `You’re connected to ${name}`, text: 'They can now invite you to live sessions.' }),
  awaiting_parent: (name) => ({ title: 'Waiting for your parent', text: `We emailed your parent to ask about ${name}. You’ll be connected once they say yes. Until then, ${name} can’t see your activity.` }),
  declined: (name) => ({ title: 'Invite declined', text: `${name} can’t see your activity.` }),
};

/**
 * Opened from a teacher's invite email: /invite?token=… Shows the invite to a
 * student who is logged in. Others are asked to log in or sign up (both come
 * back here), or for an organization's invite can create their account here.
 */
const Invite = () => {
  const [params] = useSearchParams();
  const inviteToken = params.get('token') || '';
  const { pathname, search } = useLocation();
  const dispatch = useDispatch();
  const loginToken = useSelector((state) => state.auth.user?.token);
  const [invite, setInvite] = useState(null); // with `id` when logged in, else the signup form's details
  const [error, setError] = useState(null); // { code, message }
  const [answer, setAnswer] = useState(''); // the link's status once answered
  const [ordinary, setOrdinary] = useState(false); // logged out, and the usual signup applies
  const joined = useRef(false); // just signed up here, so there's nothing left to load

  const load = useCallback(async () => {
    setError(null);
    setInvite(null);
    setOrdinary(false);
    try {
      const { data } = await apiClient(loginToken).get(`/invites/${loginToken ? 'token' : 'signup'}/${encodeURIComponent(inviteToken)}`);
      setInvite(data);
    } catch (err) {
      if (err.response?.data?.code === 'ordinary_signup') {
        setOrdinary(true);
        return;
      }
      setError({ code: err.response?.data?.code, message: errorMessage(err, 'Couldn’t load this invite.') });
    }
  }, [loginToken, inviteToken]);

  useEffect(() => {
    if (joined.current) return;
    if (inviteToken) load();
    else setError({ code: 'invite_not_found', message: 'This invite link isn’t complete. Open it again from your email.' });
  }, [inviteToken, load]);

  const onJoined = ({ user, token }) => {
    joined.current = true;
    setAnswer('active');
    dispatch(loginSuccess({ token, payload: { user } })); // in the same shape as the login response
  };

  const comeBack = { from: `${pathname}${search}` };
  const toDashboard = <Link to="/dashboard" className={`${solidButton} no-underline`}>Go to your dashboard</Link>;

  let content;
  if (ordinary && !loginToken) {
    content = (
      <div className={cardClass}>
        <h1 className={titleClass}>A teacher invited you</h1>
        <p className="m-0 text-[15px] text-[var(--muted)]">Log in or sign up as a student to see who it’s from and choose whether to accept. If you already have an account, use it, even if the invite went to a different email.</p>
        <div className="flex flex-wrap justify-center gap-2.5">
          <Link to="/login" state={comeBack} className={`${solidButton} no-underline`}>Log in</Link>
          <Link to="/signup" state={comeBack} className={`${secondaryButton} no-underline`}>Sign up</Link>
        </div>
      </div>
    );
  } else if (answer) {
    const { title, text } = ANSWERS[answer](invite.tutor.name);
    content = (
      <div className={cardClass} role="status">
        <h1 className={titleClass}>{title}</h1>
        <p className="m-0 text-[15px] text-[var(--muted)]">{text}</p>
        {toDashboard}
      </div>
    );
  } else if (error) {
    content = (
      <div className={cardClass} role="alert">
        <h1 className={titleClass}>{error.code === 'invite_expired' ? 'This invite has expired' : 'Can’t show this invite'}</h1>
        <p className="m-0 text-[15px] text-[var(--muted)]">{error.message}</p>
        <div className="flex flex-wrap justify-center gap-2.5">
          {!error.code && <button type="button" className={secondaryButton} onClick={load}>Try again</button>}
          {loginToken ? toDashboard : <Link to="/login" state={comeBack} className={`${solidButton} no-underline`}>Log in</Link>}
        </div>
      </div>
    );
  } else if (invite?.email && !loginToken) {
    content = (
      <>
        <h1 className={`${titleClass} text-center`}>A teacher invited you</h1>
        <InviteSignupForm invite={invite} inviteToken={inviteToken} loginState={comeBack} onJoined={onJoined} />
      </>
    );
  } else if (invite?.id && loginToken) {
    content = (
      <>
        <h1 className={`${titleClass} text-center`}>A teacher invited you</h1>
        <TeacherInviteCard invite={invite} inviteToken={inviteToken} onAnswered={setAnswer} />
        {!invite.emailMatches && (
          <p className="m-0 text-center text-sm text-[var(--muted)]">
            You’re logged in as {invite.accountEmail}.{' '}
            <button type="button" className="font-semibold text-[var(--accent-ink)] underline" onClick={() => dispatch(logoutSuccess())}>Use another account</button>
          </p>
        )}
      </>
    );
  } else {
    content = <p className="m-0 text-center text-[var(--muted)]">Loading your invite…</p>;
  }

  return (
    <PublicPage>
      <main className="flex w-full max-w-[480px] flex-col gap-4">{content}</main>
    </PublicPage>
  );
};

export default Invite;
