import { useCallback, useEffect, useLayoutEffect, useState } from 'react';
import PropTypes from 'prop-types';
import { Link, useSearchParams } from 'react-router-dom';
import { apiClient, errorMessage } from '../api/client';
import { ConfirmDialog } from '../components/tutor/MemberDialogs';
import { ErrorText, fieldClass, labelClass, secondaryButton, solidButton } from '../components/tutor/Modal';
import TutorAccessCard, { PasswordInput, TutorLogo } from '../components/tutor/TutorAccessCard';
import TutorAccessLayout from '../components/tutor/TutorAccessLayout';
import { THEMES } from '../theme/appTheme';

const cardClass = 'flex w-full max-w-[460px] flex-col gap-4 rounded-[20px] border border-[var(--line)] bg-[var(--surface)] p-6 text-center sm:p-8';

// Shown when a form is sent, until the join routes are wired up (#20, #22).
const NOT_YET = 'Joining from this page isn’t switched on yet.';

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

/** The Log in tab: an ordinary tutor login, with any email. */
const JoinLoginFields = () => {
  const [form, setForm] = useState({ email: '', password: '' });
  const [error, setError] = useState('');

  const onChange = (e) => {
    const { name, value } = e.target;
    setForm((f) => ({ ...f, [name]: value }));
    setError('');
  };

  const onSubmit = (e) => {
    e.preventDefault();
    setError(!form.email.trim() || !form.password ? 'Enter your email and password.' : NOT_YET);
  };

  return (
    <form onSubmit={onSubmit} className="flex flex-col gap-5" noValidate>
      <div className="flex flex-col gap-2">
        <h2 className="m-0 text-xl font-extrabold leading-tight">Log in to accept</h2>
        <p className="m-0 text-[15px] text-[var(--muted)]">Already tutoring on StudyBuddy? Log in with your account, even if it uses a different email.</p>
      </div>

      <ErrorText>{error}</ErrorText>

      <div>
        <label htmlFor="join-login-email" className={labelClass}>Email</label>
        <input id="join-login-email" name="email" type="email" autoComplete="email" value={form.email} onChange={onChange} className={fieldClass} />
      </div>

      <div>
        <label htmlFor="join-login-password" className={labelClass}>Password</label>
        <PasswordInput id="join-login-password" value={form.password} onChange={onChange} autoComplete="current-password" />
      </div>

      <button type="submit" className={`${solidButton} w-full`}>Log in</button>
    </form>
  );
};

const SIGNUP_FIELDS = ['firstName', 'lastName', 'password'];

const signupProblems = ({ firstName, lastName, password }) => ({
  ...(!firstName.trim() && { firstName: 'Enter your first name' }),
  ...(!lastName.trim() && { lastName: 'Enter your last name' }),
  ...(password.length < 6 && { password: 'Use at least 6 characters' }),
});

/** The Sign up tab: the invited email is fixed, so only names and a password. */
const JoinSignupFields = ({ email, onUseLogin }) => {
  const [form, setForm] = useState({ firstName: '', lastName: '', password: '' });
  const [errors, setErrors] = useState({}); // by field, plus `general`

  const onChange = (e) => {
    const { name, value } = e.target;
    setForm((f) => ({ ...f, [name]: value }));
    setErrors((errs) => ({ ...errs, [name]: '', general: '' }));
  };

  const onSubmit = (e) => {
    e.preventDefault();
    const found = signupProblems(form);
    if (Object.keys(found).length) {
      setErrors(found);
      document.getElementById(`join-signup-${SIGNUP_FIELDS.find((f) => found[f])}`)?.focus();
      return;
    }
    setErrors({ general: NOT_YET });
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

      <button type="submit" className={`${solidButton} w-full`}>Create account and join</button>
    </form>
  );
};
JoinSignupFields.propTypes = { email: PropTypes.string.isRequired, onUseLogin: PropTypes.func.isRequired };

/** A message in place of the card: loading, or a link that doesn't work. */
const Notice = ({ title, text, children, role }) => (
  <div style={THEMES.dark} className="flex w-full flex-col items-center gap-6 font-['Inter',system-ui,sans-serif] text-[var(--ink)]">
    <TutorLogo />
    <main className={cardClass} role={role}>
      <h1 className="m-0 text-2xl font-extrabold leading-tight">{title}</h1>
      {text && <p className="m-0 text-[15px] text-[var(--muted)]">{text}</p>}
      {children && <div className="flex flex-wrap justify-center gap-2.5">{children}</div>}
    </main>
  </div>
);
Notice.propTypes = { title: PropTypes.string.isRequired, text: PropTypes.string, children: PropTypes.node, role: PropTypes.string };

// Titles for the API's refusal codes. The text comes from the API.
const REFUSALS = {
  invalid: 'This link isn’t valid',
  expired: 'Link expired',
  closed: 'This invite is no longer open',
};

/**
 * "Decline this invite", under the tabs, for anyone with the link: no login is
 * needed. Asks once, naming the organization, before declining.
 */
const DeclineInvite = ({ organizationName, onDecline }) => {
  const [asking, setAsking] = useState(false);
  return (
    <div className="flex justify-center border-t border-[var(--line)] pt-4">
      <button type="button" className="text-sm font-semibold text-[var(--muted)] underline hover:text-[var(--ink)]" onClick={() => setAsking(true)}>
        Decline this invite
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
DeclineInvite.propTypes = { organizationName: PropTypes.string.isRequired, onDecline: PropTypes.func.isRequired };

/**
 * Opened from an organization invite email: /join?token=… Public. Says who
 * invited them and as what, with Log in and Sign up tabs (Sign up first), and
 * lets anyone with the link decline it.
 */
const Join = () => {
  useNoReferrer();
  const [params] = useSearchParams();
  const token = params.get('token') || '';
  const [invite, setInvite] = useState(null); // { organization: { id, name }, role, email, expiresAt }
  const [error, setError] = useState(null); // { code, message }
  const [tab, setTab] = useState('signup');
  const [declined, setDeclined] = useState(''); // the organization's name, once declined here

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
        {!REFUSALS[error.code] && <button type="button" className={secondaryButton} onClick={load}>Try again</button>}
        {home}
      </Notice>
    );
  } else if (invite) {
    const { organization, role, email } = invite;
    content = (
      <TutorAccessCard
        tab={tab}
        onTabChange={setTab}
        heading={
          <div className="flex flex-col gap-2 text-center">
            <h1 className="m-0 text-2xl font-extrabold leading-tight">Join {organization.name} as {roleText(role)}</h1>
            <p className="m-0 text-[15px] text-[var(--muted)]">{organization.name} invited you to StudyBuddy.</p>
          </div>
        }
        panels={{
          signup: <JoinSignupFields email={email} onUseLogin={() => setTab('login')} />,
          login: <JoinLoginFields />,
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
