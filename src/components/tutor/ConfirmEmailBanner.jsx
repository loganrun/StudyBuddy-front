import { useEffect, useMemo, useState } from 'react';
import { Mail } from 'lucide-react';
import { useDispatch, useSelector } from 'react-redux';
import { apiClient, errorMessage } from '../../api/client';
import { emailConfirmed } from '../../reducers/tutorauthReducer';
import { ErrorText, secondaryButton } from './Modal';

/**
 * Asks the logged-in tutor to confirm their email; renders nothing once it is
 * confirmed. The email link opens in another tab, so this re-checks the
 * profile whenever the tutor comes back to this one.
 */
const ConfirmEmailBanner = () => {
  const dispatch = useDispatch();
  const auth = useSelector((state) => state.tutorauth.tutor);
  const token = auth?.token;
  const unconfirmed = auth?.payload?.tutor?.emailConfirmed === false;
  const api = useMemo(() => apiClient(token), [token]);
  const [sending, setSending] = useState(false);
  const [sent, setSent] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    if (!unconfirmed) return undefined;
    let active = true;
    const check = async () => {
      if (document.visibilityState === 'hidden') return;
      try {
        const { data } = await api.get('/tutorAuth');
        if (active && data.emailConfirmed) dispatch(emailConfirmed());
      } catch {
        /* keep the banner; the next return to this tab checks again */
      }
    };
    check();
    window.addEventListener('focus', check);
    document.addEventListener('visibilitychange', check);
    return () => {
      active = false;
      window.removeEventListener('focus', check);
      document.removeEventListener('visibilitychange', check);
    };
  }, [api, unconfirmed, dispatch]);

  const resend = async () => {
    setSending(true);
    setSent('');
    setError('');
    try {
      const { data } = await api.post('/tutorAuth/confirm-email/resend');
      setSent(data.msg);
    } catch (err) {
      if (err.response?.data?.code === 'already_confirmed') {
        dispatch(emailConfirmed());
        return;
      }
      setError(errorMessage(err, 'Couldn’t send the email.'));
    } finally {
      setSending(false);
    }
  };

  if (!unconfirmed) return null;

  return (
    <section aria-label="Confirm your email" className="flex flex-col gap-3 rounded-xl bg-[var(--flame-soft)] px-4 py-3 text-[var(--flame-ink)]">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex min-w-0 items-center gap-3">
          <Mail className="h-5 w-5 flex-none" aria-hidden="true" />
          <div className="text-[15px]">
            <p className="m-0 font-bold">Confirm your email</p>
            <p className="m-0" role="status">{sent || 'Open the link we emailed you to confirm your address.'}</p>
          </div>
        </div>
        <button type="button" className={secondaryButton} onClick={resend} disabled={sending}>
          {sending ? 'Sending…' : 'Resend email'}
        </button>
      </div>
      <ErrorText>{error}</ErrorText>
    </section>
  );
};

export default ConfirmEmailBanner;
