import { useState } from 'react';
import PropTypes from 'prop-types';
import { Brain, Eye, EyeOff } from 'lucide-react';
import { useDispatch } from 'react-redux';
import { Link, useNavigate } from 'react-router-dom';
import { apiClient, errorMessage, fieldErrors } from '../../api/client';
import { loginError, loginSuccess } from '../../reducers/tutorauthReducer';
import { THEMES } from '../../theme/appTheme';
import { ErrorText, fieldClass, labelClass, solidButton } from './Modal';

const TABS = [
  { id: 'login', label: 'Log in' },
  { id: 'signup', label: 'Sign up' },
];

export const PasswordInput = ({ id, value, onChange, autoComplete, describedBy, invalid }) => {
  const [shown, setShown] = useState(false);
  return (
    <div className="relative">
      <input
        id={id}
        name="password"
        type={shown ? 'text' : 'password'}
        value={value}
        onChange={onChange}
        autoComplete={autoComplete}
        className={`${fieldClass} pr-11`}
        aria-invalid={invalid}
        aria-describedby={describedBy}
      />
      <button
        type="button"
        onClick={() => setShown((s) => !s)}
        className="absolute right-1 top-1/2 grid h-9 w-9 -translate-y-1/2 place-items-center rounded-lg text-[var(--muted)] hover:bg-[var(--hover)] hover:text-[var(--ink)]"
        aria-label={shown ? 'Hide password' : 'Show password'}
        aria-pressed={shown}
      >
        {shown ? <EyeOff className="h-4 w-4" aria-hidden="true" /> : <Eye className="h-4 w-4" aria-hidden="true" />}
      </button>
    </div>
  );
};
PasswordInput.propTypes = {
  id: PropTypes.string.isRequired,
  value: PropTypes.string.isRequired,
  onChange: PropTypes.func.isRequired,
  autoComplete: PropTypes.string,
  describedBy: PropTypes.string,
  invalid: PropTypes.bool,
};

/** The login form: email and password. */
const LoginFields = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const [form, setForm] = useState({ email: '', password: '' });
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
      dispatch(loginSuccess(data));
      navigate('/tutordashboard');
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
        <h1 className="m-0 text-2xl font-extrabold leading-tight">Welcome back</h1>
        <p className="m-0 text-[15px] text-[var(--muted)]">Log in to see your students and sessions.</p>
      </div>

      <ErrorText>{error}</ErrorText>

      <div>
        <label htmlFor="login-email" className={labelClass}>Email</label>
        <input id="login-email" name="email" type="email" autoComplete="email" value={form.email} onChange={onChange} className={fieldClass} />
      </div>

      <div>
        <label htmlFor="login-password" className={labelClass}>Password</label>
        <PasswordInput id="login-password" value={form.password} onChange={onChange} autoComplete="current-password" />
      </div>

      <button type="submit" className={`${solidButton} w-full`} disabled={saving}>
        {saving ? 'Logging in…' : 'Log in'}
      </button>

      <p className="m-0 text-center text-sm text-[var(--muted)]">
        Not a tutor? <Link to="/login" className="font-semibold text-[var(--accent)]">Student login</Link>
      </p>
    </form>
  );
};

const SIGNUP_FIELDS = ['firstName', 'lastName', 'email', 'password'];

/** Checks the signup form before sending it; the server checks again. */
const signupProblems = ({ firstName, lastName, email, password }) => ({
  ...(!firstName.trim() && { firstName: 'Enter your first name' }),
  ...(!lastName.trim() && { lastName: 'Enter your last name' }),
  ...(!/^\S+@\S+\.\S+$/.test(email.trim()) && { email: 'Enter a valid email address' }),
  ...(password.length < 6 && { password: 'Use at least 6 characters' }),
});

/**
 * The signup form. An individual tutor is logged in straight away and lands on
 * the dashboard, which asks them to confirm their email before they can
 * invite students.
 */
const SignupFields = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const [form, setForm] = useState({ firstName: '', lastName: '', email: '', password: '' });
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
      document.getElementById(`signup-${SIGNUP_FIELDS.find((f) => found[f])}`)?.focus();
      return;
    }
    setErrors({});
    setSaving(true);
    try {
      const { data } = await apiClient().post('/tutor', form);
      dispatch(loginSuccess(data));
      navigate('/tutordashboard');
    } catch (err) {
      const byField = fieldErrors(err);
      setErrors(SIGNUP_FIELDS.some((f) => byField[f]) ? byField : { general: errorMessage(err, 'Couldn’t create your account.') });
      setSaving(false);
    }
  };

  const field = (name, label, props = {}) => (
    <div>
      <label htmlFor={`signup-${name}`} className={labelClass}>{label}</label>
      <input
        id={`signup-${name}`}
        name={name}
        value={form[name]}
        onChange={onChange}
        className={fieldClass}
        aria-invalid={!!errors[name]}
        aria-describedby={`signup-${name}-error`}
        {...props}
      />
      <p id={`signup-${name}-error`} role="alert" className="m-0 mt-1 text-sm text-[var(--danger)]">{errors[name]}</p>
    </div>
  );

  return (
    <form onSubmit={onSubmit} className="flex flex-col gap-5" noValidate>
      <div className="flex flex-col gap-2">
        <h1 className="m-0 text-2xl font-extrabold leading-tight">Create your tutor account</h1>
        <p className="m-0 text-[15px] text-[var(--muted)]">
          For tutors working with their own students. After you sign up, confirm your email and then invite your students.
        </p>
      </div>

      <ErrorText>{errors.general}</ErrorText>

      <div className="grid gap-5 sm:grid-cols-2 sm:gap-3">
        {field('firstName', 'First name', { autoComplete: 'given-name', maxLength: 40 })}
        {field('lastName', 'Last name', { autoComplete: 'family-name', maxLength: 40 })}
      </div>
      {field('email', 'Email', { type: 'email', autoComplete: 'email' })}

      <div>
        <label htmlFor="signup-password" className={labelClass}>Password</label>
        <PasswordInput
          id="signup-password"
          value={form.password}
          onChange={onChange}
          autoComplete="new-password"
          describedBy="signup-password-hint signup-password-error"
          invalid={!!errors.password}
        />
        <p id="signup-password-hint" className="m-0 mt-1 text-sm text-[var(--muted)]">At least 6 characters.</p>
        <p id="signup-password-error" role="alert" className="m-0 mt-1 text-sm text-[var(--danger)]">{errors.password}</p>
      </div>

      <button type="submit" className={`${solidButton} w-full`} disabled={saving}>
        {saving ? 'Creating your account…' : 'Create account'}
      </button>
    </form>
  );
};

/** The logo above the card. */
export const TutorLogo = () => (
  <div className="flex items-center gap-2.5">
    <span className="grid h-10 w-10 place-items-center rounded-xl bg-[var(--accent)]">
      <Brain className="h-6 w-6 text-white" aria-hidden="true" />
    </span>
    <span className="text-xl font-extrabold tracking-tight">Study Buddy</span>
  </div>
);

/**
 * Logo and card with Log in | Sign up tabs. The tabs switch the form in place;
 * they don't change the page. Always dark, to sit on the tutor login page.
 *
 * Other pages built from the same parts (the /join page) can pass a `heading`
 * shown above the tabs, their own `panels` for each tab, a `footer` below them, and control the tab
 * with `tab` and `onTabChange`. Without them it's the tutor login card.
 */
const TutorAccessCard = ({ initialTab = 'login', heading, panels, footer, tab: controlledTab, onTabChange }) => {
  const [ownTab, setOwnTab] = useState(initialTab);
  const tab = controlledTab ?? ownTab;
  const selectTab = onTabChange ?? setOwnTab;
  const panel = panels ? panels[tab] : tab === 'login' ? <LoginFields /> : <SignupFields />;
  return (
    <div style={THEMES.dark} className="flex w-full flex-col items-center gap-6 font-['Inter',system-ui,sans-serif] text-[var(--ink)]">
      <TutorLogo />

      <main className="flex w-full max-w-[460px] flex-col gap-5 rounded-[20px] border border-[var(--line)] bg-[var(--surface)] p-6 sm:p-8">
        {heading}
        <div role="tablist" aria-label="Tutor account" className="grid grid-cols-2 gap-1 rounded-xl bg-[var(--hover)] p-1">
          {TABS.map(({ id, label }) => (
            <button
              key={id}
              type="button"
              role="tab"
              id={`tutor-tab-${id}`}
              aria-selected={tab === id}
              aria-controls="tutor-tab-panel"
              onClick={() => selectTab(id)}
              className={
                'flex h-10 items-center justify-center rounded-lg text-[15px] font-semibold transition-colors ' +
                (tab === id
                  ? 'bg-[var(--surface)] text-[var(--ink)] shadow-sm ring-1 ring-[var(--line)]'
                  : 'text-[var(--muted)] hover:text-[var(--ink)]')
              }
            >
              {label}
            </button>
          ))}
        </div>
        <div role="tabpanel" id="tutor-tab-panel" aria-labelledby={`tutor-tab-${tab}`}>
          {panel}
        </div>
        {footer}
      </main>
    </div>
  );
};

TutorAccessCard.propTypes = {
  initialTab: PropTypes.oneOf(['login', 'signup']),
  heading: PropTypes.node,
  panels: PropTypes.shape({ login: PropTypes.node, signup: PropTypes.node }),
  footer: PropTypes.node,
  tab: PropTypes.oneOf(['login', 'signup']),
  onTabChange: PropTypes.func,
};

export default TutorAccessCard;
