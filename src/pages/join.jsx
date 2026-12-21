import { useCallback, useEffect, useLayoutEffect, useState } from 'react';
import PropTypes from 'prop-types';
import { useDispatch, useSelector } from 'react-redux';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { apiClient, errorMessage, fieldErrors } from '../api/client';
import { ConfirmDialog } from '../components/tutor/MemberDialogs';
import { ErrorText, fieldClass, labelClass, secondaryButton, solidButton } from '../components/tutor/Modal';
import TutorAccessCard, { PasswordInput, TutorLogo } from '../components/tutor/TutorAccessCard';
import TutorAccessLayout from '../components/tutor/TutorAccessLayout';
import { emailConfirmed, loginError, loginSuccess, logoutSuccess } from '../reducers/tutorauthReducer';
import { THEMES } from '../theme/appTheme';

const cardClass = 'flex w-full max-w-[460px] flex-col gap-4 rounded-[20px] border border-[var(--line)] bg-[var(--surface)] p-6 text-center sm:p-8';


/**
 * Keeps this page's address, which carries the invite token, out of the
 * Referer header of every request it makes. Netlify also sends the header for
 * /join; this covers dev and anywhere else the app is served.
 */
const useNoReferrer = () => {
  useLayoutEffect(() => {
    const meta = document.createElement('meta');
    meta.name = 'referrer';
    meta.content = 'no-referrer';
    document.head.prepend(meta);
    return () => meta.remove();
  }, []);
};

const roleText = (role) => (role === 'admin' ? 'an admin' : 'a teacher');

/**
 * The Log in tab: an ordinary tutor login, with any email. Once logged in the
 * page stays on the invite and offers to accept it. `notice` says why they
 * were sent here, such as signup finding an account with the invited email.
 */
const JoinLoginFields = ({ notice = '', initialEmail = '' }) => {
  const dispatch = useDispatch();
  const [form, setForm] = useState({ email: initialEmail, password: '' });
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);

  const onChange = (e) => {
    const { name, value } = e.target;
    setForm((f) => ({ ...f, [name]: value }));
    setError('');
  };

  const onSubmit = async (e) => {
    e.preventDefault();
    if (!form.email.trim() || !form.password) {
      setError('Enter your email and password.');
      return;
    }
    setError('');
    setSaving(true);
    try {
      const { data } = await apiClient().post('/tutorAuth', form);
      dispatch(loginSuccess(data)); // the page then shows the invite to accept
    } catch (err) {
      const wrong = err.response?.status === 400;
      setError(wrong ? 'That email and password don’t match an account.' : errorMessage(err, 'Couldn’t log you in.'));
      dispatch(loginError(err.message));
      setSaving(false);
    }
  };

  return (
    <form onSubmit={onSubmit} className="flex flex-col gap-5" noValidate>
      <div className="flex flex-col gap-2">
        <h2 className="m-0 text-xl font-extrabold leading-tight">Log in to accept</h2>
        <p className="m-0 text-[15px] text-[var(--muted)]">Already tutoring on StudyBuddy? Log in with your account, even if it uses a different email.</p>
      </div>

      {notice && !error && (
        <p role="status" className="m-0 rounded-xl bg-[var(--accent-soft)] px-3 py-2 text-sm font-medium text-[var(--accent-ink)]">{notice}</p>
      )}
      <ErrorText>{error}</ErrorText>

      <div>
        <label htmlFor="join-login-email" className={labelClass}>Email</label>
        <input id="join-login-email" name="email" type="email" autoComplete="email" value={form.email} onChange={onChange} className={fieldClass} />
      </div>

      <div>
        <label htmlFor="join-login-password" className={labelClass}>Password</label>
        <PasswordInput id="join-login-password" value={form.password} onChange={onChange} autoComplete="current-password" />
      </div>

      <button type="submit" className={`${solidButton} w-full`} disabled={saving}>
        {saving ? 'Logging in…' : 'Log in'}
      </button>
    </form>
  );
};
JoinLoginFields.propTypes = { notice: PropTypes.string, initialEmail: PropTypes.string };

const SIGNUP_FIELDS = ['firstName', 'lastName', 'password'];

const signupProblems = ({ firstName, lastName, password }) => ({
  ...(!firstName.trim() && { firstName: 'Enter your first name' }),
  ...(!lastName.trim() && { lastName: 'Enter your last name' }),
  ...(password.length < 6 && { password: 'Use at least 6 characters' }),
});

/**
 * The Sign up tab: the invited email is fixed, so only names and a password.
 * Creates the account, already confirmed, and accepts the invite in one step.
 * `onJoined(data)` gets the signup answer; `onAccountExists(message)` and
 * `onRefused({ code, message })` handle the API's refusals.
 */
const JoinSignupFields = ({ email, token, onUseLogin, onJoined, onAccountExists, onRefused }) => {
  const [form, setForm] = useState({ firstName: '', lastName: '', password: '' });
  const [errors, setErrors] = useState({}); // by field, plus `general`
  const [saving, setSaving] = useState(false);

  const onChange = (e) => {
    const { name, value } = e.target;
    setForm((f) => ({ ...f, [name]: value }));
    setErrors((errs) => ({ ...errs, [name]: '', general: '' }));
  };

  const onSubmit = async (e) => {
    e.preventDefault();
    const found = signupProblems(form);
    if (Object.keys(found).length) {
      setErrors(found);
      document.getElementById(`join-signup-${SIGNUP_FIELDS.find((f) => found[f])}`)?.focus();
      return;
    }
    setErrors({});
    setSaving(true);
    let data;
    try {
      ({ data } = await apiClient().post('/organization-invites/signup', { token, ...form }));
    } catch (err) {
      setSaving(false);
      const code = err.response?.data?.code;
      if (code === 'account_exists') return onAccountExists(errorMessage(err));
      if (code in REFUSALS) return onRefused({ code, message: errorMessage(err) });
      const byField = fieldErrors(err);
      setErrors(SIGNUP_FIELDS.some((f) => byField[f]) ? byField : { general: errorMessage(err, 'Couldn’t create your account.') });
      return undefined;
    }
    onJoined(data);
    return undefined;
  };

  const field = (name, label, props = {}) => (
    <div>
      <label htmlFor={`join-signup-${name}`} className={labelClass}>{label}</label>
      <input
        id={`join-signup-${name}`}
        name={name}
        value={form[name]}
        onChange={onChange}
        className={fieldClass}
        aria-invalid={!!errors[name]}
        aria-describedby={`join-signup-${name}-error`}
        {...props}
      />
      <p id={`join-signup-${name}-error`} role="alert" className="m-0 mt-1 text-sm text-[var(--danger)]">{errors[name]}</p>
    </div>
  );

  return (
    <form onSubmit={onSubmit} className="flex flex-col gap-5" noValidate>
      <div className="flex flex-col gap-2">
        <h2 className="m-0 text-xl font-extrabold leading-tight">Create your account</h2>
        <p className="m-0 text-[15px] text-[var(--muted)]">You’ll join as soon as your account is made. There’s no email to confirm.</p>
      </div>

      <ErrorText>{errors.general}</ErrorText>

      <div>
        <p className={labelClass}>Email</p>
        <p className="m-0 break-all text-base font-semibold">{email}</p>
        <p className="m-0 mt-1 text-sm text-[var(--muted)]">
          Want to use a different email?{' '}
          <button type="button" onClick={onUseLogin} className="font-semibold text-[var(--accent-ink)] underline">
            Log in with that account instead.
          </button>
        </p>
      </div>

      <div className="grid gap-5 sm:grid-cols-2 sm:gap-3">
        {field('firstName', 'First name', { autoComplete: 'given-name', maxLength: 40 })}
        {field('lastName', 'Last name', { autoComplete: 'family-name', maxLength: 40 })}
      </div>

      <div>
        <label htmlFor="join-signup-password" className={labelClass}>Password</label>
        <PasswordInput
          id="join-signup-password"
          value={form.password}
          onChange={onChange}
          autoComplete="new-password"
          describedBy="join-signup-password-hint join-signup-password-error"
          invalid={!!errors.password}
        />
        <p id="join-signup-password-hint" className="m-0 mt-1 text-sm text-[var(--muted)]">At least 6 characters.</p>
        <p id="join-signup-password-error" role="alert" className="m-0 mt-1 text-sm text-[var(--danger)]">{errors.password}</p>
      </div>

      <button type="submit" className={`${solidButton} w-full`} disabled={saving}>
        {saving ? 'Creating your account…' : 'Create account and join'}
      </button>
    </form>
  );
};
JoinSignupFields.propTypes = {
  email: PropTypes.string.isRequired,
  token: PropTypes.string.isRequired,
  onUseLogin: PropTypes.func.isRequired,
  onJoined: PropTypes.func.isRequired,
  onAccountExists: PropTypes.func.isRequired,
  onRefused: PropTypes.func.isRequired,
};

/** The logo and a card without tabs, on the tutor access card's dark theme. */
const PlainCard = ({ children, role }) => (
  <div style={THEMES.dark} className="flex w-full flex-col items-center gap-6 font-['Inter',system-ui,sans-serif] text-[var(--ink)]">
    <TutorLogo />
    <main className={cardClass} role={role}>{children}</main>
  </div>
);
PlainCard.propTypes = { children: PropTypes.node.isRequired, role: PropTypes.string };

/** A message in place of the card: loading, or a link that doesn't work. */
const Notice = ({ title, text, children, role }) => (
  <PlainCard role={role}>
    <h1 className="m-0 text-2xl font-extrabold leading-tight">{title}</h1>
    {text && <p className="m-0 text-[15px] text-[var(--muted)]">{text}</p>}
    {children && <div className="flex flex-wrap justify-center gap-2.5">{children}</div>}
  </PlainCard>
);
Notice.propTypes = { title: PropTypes.string.isRequired, text: PropTypes.string, children: PropTypes.node, role: PropTypes.string };

// Titles for the API's refusal codes. The text comes from the API.
const REFUSALS = {
  invalid: 'This link isn’t valid',
  expired: 'Link expired',
  closed: 'This link no longer works', // answered (accepted or declined) or cancelled
};

/**
 * "Decline this invite", under the tabs, for anyone with the link: no login is
 * needed. Asks once, naming the organization, before declining. With `button`,
 * a Decline button beside Accept instead.
 */
const DeclineInvite = ({ organizationName, onDecline, button = false, disabled = false }) => {
  const [asking, setAsking] = useState(false);
  return (
    <div className={button ? 'flex flex-1' : 'flex justify-center border-t border-[var(--line)] pt-4'}>
      <button
        type="button"
        className={button ? `${secondaryButton} w-full` : 'text-sm font-semibold text-[var(--muted)] underline hover:text-[var(--ink)]'}
        onClick={() => setAsking(true)}
        disabled={disabled}
      >
        {button ? 'Decline' : 'Decline this invite'}
      </button>
      {asking && (
        <ConfirmDialog
          title={`Decline the invite from ${organizationName}?`}
          body="You won’t join the organization, and this link will stop working. You don’t need an account to decline."
          confirmLabel="Decline invite"
          danger
          onConfirm={onDecline}
          onClose={() => setAsking(false)}
        />
      )}
    </div>
  );
};
DeclineInvite.propTypes = {
  organizationName: PropTypes.string.isRequired,
  onDecline: PropTypes.func.isRequired,
  button: PropTypes.bool,
  disabled: PropTypes.bool,
};

const inviteHeading = ({ organization, role }) => (
  <div className="flex flex-col gap-2 text-center">
    <h1 className="m-0 text-2xl font-extrabold leading-tight">Join {organization.name} as {roleText(role)}</h1>
    <p className="m-0 text-[15px] text-[var(--muted)]">{organization.name} invited you to StudyBuddy.</p>
  </div>
);

const sameEmail = (a, b) => String(a).trim().toLowerCase() === String(b).trim().toLowerCase();
const emailText = (email) => <strong className="[overflow-wrap:anywhere]">{email}</strong>;

/**
 * For a logged-in tutor, with no login form. With the invited email: Accept
 * and Decline. With another email: both addresses, "Join with this account"
 * and "Log out", and Decline under them. `onAccept(confirmDifferentEmail)`
 * rejects with a message to show here.
 */
const AcceptInvite = ({ invite, accountEmail, onAccept, onDecline, onLogOut }) => {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const different = !sameEmail(accountEmail, invite.email);
  const accept = async () => {
    setBusy(true);
    setError('');
    try {
      await onAccept(different);
    } catch (err) {
      setError(err.message);
      setBusy(false);
    }
  };
  const logOut = <button type="button" className="font-semibold text-[var(--accent-ink)] underline" onClick={onLogOut}>Log out</button>;

  if (different) {
    return (
      <PlainCard>
        {inviteHeading(invite)}
        <p className="m-0 text-[15px]">
          This invite was sent to {emailText(invite.email)}. Join {invite.organization.name} with your account {emailText(accountEmail)}?
        </p>
        <ErrorText>{error}</ErrorText>
        <div className="flex flex-col gap-2.5 sm:flex-row">
          <button type="button" className={`${solidButton} w-full sm:flex-1`} onClick={accept} disabled={busy}>
            {busy ? 'Joining…' : 'Join with this account'}
          </button>
          <button type="button" className={`${secondaryButton} w-full sm:flex-1`} onClick={onLogOut} disabled={busy}>Log out</button>
        </div>
        <DeclineInvite organizationName={invite.organization.name} onDecline={onDecline} />
      </PlainCard>
    );
  }

  return (
    <PlainCard>
      {inviteHeading(invite)}
      <p className="m-0 text-[15px]">You’re logged in as {emailText(accountEmail)}.</p>
      <ErrorText>{error}</ErrorText>
      <div className="flex flex-col gap-2.5 sm:flex-row">
        <button type="button" className={`${solidButton} w-full sm:flex-1`} onClick={accept} disabled={busy}>
          {busy ? 'Joining…' : 'Accept'}
        </button>
        <DeclineInvite organizationName={invite.organization.name} onDecline={onDecline} button disabled={busy} />
      </div>
      <p className="m-0 text-sm text-[var(--muted)]">Not you? {logOut}</p>
    </PlainCard>
  );
};
AcceptInvite.propTypes = {
  invite: PropTypes.shape({
    email: PropTypes.string.isRequired,
    organization: PropTypes.shape({ name: PropTypes.string.isRequired }).isRequired,
  }).isRequired,
  accountEmail: PropTypes.string.isRequired,
  onAccept: PropTypes.func.isRequired,
  onDecline: PropTypes.func.isRequired,
  onLogOut: PropTypes.func.isRequired,
};

/**
 * Opened from an organization invite email: /join?token=… Public. Says who
 * invited them and as what, with Log in and Sign up tabs (Sign up first), and
 * lets anyone with the link decline it. A logged-in tutor sees Accept and
 * Decline instead, or with another email is asked to confirm joining with
 * that account; the API decides whether their account may accept.
 */
const Join = () => {
  useNoReferrer();
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const loginToken = useSelector((state) => state.tutorauth.tutor?.token);
  const [account, setAccount] = useState(null); // the logged-in tutor's profile, for their email
  const [attempt, setAttempt] = useState(0); // counts "Try again", to check the account again too
  const [params] = useSearchParams();
  const token = params.get('token') || '';
  const [invite, setInvite] = useState(null); // { organization: { id, name }, role, email, expiresAt }
  const [error, setError] = useState(null); // { code, message }
  const [tab, setTab] = useState('signup');
  const [declined, setDeclined] = useState(''); // the organization's name, once declined here
  const [loginNotice, setLoginNotice] = useState(''); // why the Log in tab was opened for them

  const load = useCallback(async () => {
    setError(null);
    setInvite(null);
    try {
      const { data } = await apiClient().get(`/organization-invites/${encodeURIComponent(token)}`);
      setInvite(data);
    } catch (err) {
      setError({ code: err.response?.data?.code, message: errorMessage(err, 'Couldn’t load this invite.') });
    }
  }, [token]);

  useEffect(() => {
    if (token) load();
    else setError({ code: 'invalid', message: 'This invite link isn’t complete. Open it again from the email.' });
  }, [token, load]);

  // The logged-in tutor's email isn't in the login response, so ask for it.
  useEffect(() => {
    setAccount(null);
    if (!loginToken) return undefined;
    let active = true;
    apiClient(loginToken).get('/tutorAuth').then(
      ({ data }) => active && setAccount(data),
      (err) => {
        if (!active) return;
        if (err.response?.status === 401) dispatch(logoutSuccess()); // the login ran out: log in again here
        else setError({ message: errorMessage(err, 'Couldn’t check your account.') });
      },
    );
    return () => { active = false; };
  }, [loginToken, dispatch, attempt]);

  // Rejects with a message to show by the buttons, except for a link that
  // stopped working meanwhile, which replaces the page. With
  // `confirmDifferentEmail`, the tutor chose to join with an account whose
  // email isn't the invited one.
  const accept = async (confirmDifferentEmail) => {
    let data;
    try {
      const body = confirmDifferentEmail ? { token, confirmDifferentEmail: true } : { token };
      ({ data } = await apiClient(loginToken).post('/organization-invites/accept', body));
    } catch (err) {
      const { code, accountEmail } = err.response?.data || {};
      if (code in REFUSALS) {
        setError({ code, message: errorMessage(err) });
        return;
      }
      if (code === 'different_email' && accountEmail) {
        setAccount((a) => ({ ...a, email: accountEmail })); // the API's view wins: ask to confirm
        return;
      }
      throw new Error(errorMessage(err, 'Couldn’t accept the invite.'));
    }
    if (data.emailConfirmed) dispatch(emailConfirmed());
    const notice = `You joined ${data.organization.name}.`;
    navigate(data.role === 'admin' ? `/organization/${data.organization.id}` : '/tutordashboard', { state: { notice } });
  };

  // After signing up here: logged in, confirmed and a member, so on as after accepting.
  const onSignedUp = ({ token: newLogin, payload, organization }) => {
    dispatch(loginSuccess({ token: newLogin, payload })); // in the same shape as the login response
    const notice = `You joined ${organization.name}.`;
    navigate(organization.role === 'admin' ? `/organization/${organization.id}` : '/tutordashboard', { state: { notice } });
  };

  // Rejects with a message for the dialog to show, except `closed`, which
  // replaces the page: the invite was answered or cancelled meanwhile.
  const decline = async () => {
    try {
      const { data } = await apiClient().post('/organization-invites/decline', { token });
      setDeclined(data.organization.name);
    } catch (err) {
      const code = err.response?.data?.code;
      if (code in REFUSALS) setError({ code, message: errorMessage(err) });
      else throw new Error(errorMessage(err, 'Couldn’t decline the invite.'));
    }
  };

  // Back to the invite's Log in tab, to log in with another account.
  const logOut = () => {
    dispatch(logoutSuccess());
    setTab('login');
  };

  const home = <Link to="/" className={`${solidButton} no-underline`}>Go to the home page</Link>;

  let content;
  if (declined) {
    content = (
      <Notice role="status" title="Invite declined" text={`You won’t join ${declined}. If you change your mind, ask the organization’s admin to invite you again.`}>
        {home}
      </Notice>
    );
  } else if (error) {
    content = (
      <Notice role="alert" title={REFUSALS[error.code] || 'Can’t show this invite'} text={error.message}>
        {!REFUSALS[error.code] && <button type="button" className={secondaryButton} onClick={() => { load(); setAttempt((n) => n + 1); }}>Try again</button>}
        {home}
      </Notice>
    );
  } else if (invite && loginToken) {
    content = account ? (
      <AcceptInvite invite={invite} accountEmail={account.email} onAccept={accept} onDecline={decline} onLogOut={logOut} />
    ) : (
      <Notice role="status" title="Loading your invite…" />
    );
  } else if (invite) {
    const { organization, email } = invite;
    content = (
      <TutorAccessCard
        tab={tab}
        onTabChange={setTab}
        heading={inviteHeading(invite)}
        panels={{
          signup: (
            <JoinSignupFields
              email={email}
              token={token}
              onUseLogin={() => setTab('login')}
              onJoined={onSignedUp}
              onAccountExists={(message) => {
                setLoginNotice(message);
                setTab('login');
              }}
              onRefused={setError}
            />
          ),
          login: <JoinLoginFields notice={loginNotice} initialEmail={loginNotice ? email : ''} />,
        }}
        footer={<DeclineInvite organizationName={organization.name} onDecline={decline} />}
      />
    );
  } else {
    content = <Notice role="status" title="Loading your invite…" />;
  }

  return <TutorAccessLayout>{content}</TutorAccessLayout>;
};

export default Join;
