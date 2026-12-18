import { useCallback, useEffect, useRef, useState } from 'react';
import { Brain, CircleAlert, CircleCheck, LoaderCircle } from 'lucide-react';
import { useSelector } from 'react-redux';
import { Link, useSearchParams } from 'react-router-dom';
import { apiClient, errorMessage } from '../api/client';
import { secondaryButton, solidButton } from '../components/tutor/Modal';
import { THEMES, useDarkMode } from '../theme/appTheme';

const ERROR_TITLES = {
  used: 'This link was already used',
  expired: 'This link has expired',
  invalid: 'This link isn’t valid',
};

/** Public page opened from the tutor confirmation email: /confirm-email?token=… */
const ConfirmEmail = () => {
  const [params] = useSearchParams();
  const token = params.get('token') || '';
  const loggedIn = useSelector((state) => !!state.tutorauth.tutor?.token);
  const [darkMode] = useDarkMode();
  const [result, setResult] = useState({ status: 'working' }); // status: working | done | error
  const sentToken = useRef(null);

  const confirm = useCallback(async () => {
    setResult({ status: 'working' });
    try {
      const { data } = await apiClient().post('/tutorAuth/confirm-email', { token });
      setResult({ status: 'done', message: data.msg });
    } catch (err) {
      setResult({ status: 'error', code: err.response?.data?.code, message: errorMessage(err, 'Couldn’t confirm your email.') });
    }
  }, [token]);

  // The token works once, so send it once even when effects run twice (StrictMode).
  useEffect(() => {
    if (sentToken.current === token) return;
    sentToken.current = token;
    confirm();
  }, [token, confirm]);

  const { status, code, message } = result;
  const title = {
    working: 'Confirming your email…',
    done: 'Email confirmed',
    error: ERROR_TITLES[code] || 'Couldn’t confirm your email',
  }[status];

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

      <main className="flex w-full max-w-[460px] flex-col items-center gap-4 rounded-[20px] border border-[var(--line)] bg-[var(--surface)] p-6 text-center sm:p-8">
        {status === 'working' && <LoaderCircle className="h-10 w-10 animate-spin text-[var(--muted)]" aria-hidden="true" />}
        {status === 'done' && <CircleCheck className="h-10 w-10 text-[var(--ok-ink)]" aria-hidden="true" />}
        {status === 'error' && <CircleAlert className="h-10 w-10 text-[var(--danger)]" aria-hidden="true" />}

        <div role="status" className="flex flex-col gap-2">
          <h1 className="m-0 text-2xl font-extrabold leading-tight">{title}</h1>
          {message && <p className="m-0 text-[15px] text-[var(--muted)]">{message}</p>}
        </div>

        {status !== 'working' && (
          <div className="flex flex-wrap justify-center gap-2.5">
            {/* No code means the link itself wasn't refused (e.g. no connection), so it can be tried again. */}
            {status === 'error' && !code && (
              <button type="button" className={solidButton} onClick={confirm}>Try again</button>
            )}
            <Link to={loggedIn ? '/tutordashboard' : '/tutorlogin'} className={`${status === 'error' && !code ? secondaryButton : solidButton} no-underline`}>
              {loggedIn ? 'Go to your dashboard' : 'Log in to your dashboard'}
            </Link>
          </div>
        )}
      </main>
    </div>
  );
};

export default ConfirmEmail;
