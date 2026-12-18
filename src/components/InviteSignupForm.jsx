import { useState } from 'react';
import PropTypes from 'prop-types';
import { Link } from 'react-router-dom';
import { apiClient, errorMessage, fieldErrors } from '../api/client';
import InviteDetails from './InviteDetails';
import { ErrorText, fieldClass, labelClass, solidButton } from './tutor/Modal';

// A first guess from the name on the class list, for the student to correct.
const splitName = (listed) => {
  const [last, ...first] = listed.split(',').map((s) => s.trim()); // "Li, Ana"
  if (first.length) return { firstName: first.join(' '), lastName: last };
  const [firstName, ...rest] = listed.trim().split(/\s+/);
  return { firstName, lastName: rest.join(' ') };
};

/**
 * Creates a student account from an organization's invite, which also accepts
 * it. The email comes from the class list and can't be changed. Calls
 * `onJoined({ user, token })` with the new login. `loginState` brings the
 * student back here if they log in instead.
 */
const InviteSignupForm = ({ invite, inviteToken, loginState, onJoined }) => {
  const [form, setForm] = useState({ ...splitName(invite.studentName || ''), grade: '', password: '' });
  const [errors, setErrors] = useState({}); // by field
  const [error, setError] = useState('');
  const [hasAccount, setHasAccount] = useState(false); // the invited email is already in use
  const [busy, setBusy] = useState(false);

  const input = (name) => ({
    id: `signup-${name}`,
    className: fieldClass,
    value: form[name],
    onChange: (e) => {
      setForm((f) => ({ ...f, [name]: e.target.value }));
      setErrors((errs) => ({ ...errs, [name]: '' }));
    },
    'aria-invalid': !!errors[name],
    'aria-describedby': `signup-${name}-error`,
  });
  const label = (name, text) => <label className={labelClass} htmlFor={`signup-${name}`}>{text}</label>;
  const problem = (name) => <p id={`signup-${name}-error`} role="alert" className="m-0 mt-1 text-sm text-[var(--danger)]">{errors[name]}</p>;

  const submit = async (e) => {
    e.preventDefault();
    setBusy(true);
    setErrors({});
    setError('');
    try {
      const { data } = await apiClient().post('/invites/signup', { token: inviteToken, ...form });
      onJoined(data);
    } catch (err) {
      const byField = fieldErrors(err);
      setErrors(byField);
      setHasAccount(err.response?.data?.code === 'account_exists');
      if (!Object.keys(byField).length) setError(errorMessage(err, 'Couldn’t create your account. Please try again.'));
      setBusy(false);
    }
  };

  return (
    <div className="flex flex-col gap-5 rounded-[20px] border border-[var(--line)] bg-[var(--surface)] p-5 text-left sm:p-6">
      <InviteDetails invite={invite} />
      <p className="m-0 rounded-xl bg-[var(--surface-2)] px-4 py-3 text-[15px]">
        Already have a Study Buddy account, even with a different email?{' '}
        <Link to="/login" state={loginState} className="font-semibold text-[var(--accent-ink)]">Log in</Link>
      </p>
      <form onSubmit={submit} noValidate className="flex flex-col gap-4">
        <h2 className="m-0 text-[17px] font-bold">Create your account</h2>
        <div>
          <label className={labelClass} htmlFor="signup-email">Email</label>
          <input id="signup-email" type="email" autoComplete="username" readOnly value={invite.email} className={`${fieldClass} opacity-75`} />
        </div>
        <div className="grid grid-cols-2 gap-3">
          <div>
            {label('firstName', 'First name')}
            <input type="text" autoComplete="given-name" {...input('firstName')} />
            {problem('firstName')}
          </div>
          <div>
            {label('lastName', 'Last name')}
            <input type="text" autoComplete="family-name" {...input('lastName')} />
            {problem('lastName')}
          </div>
        </div>
        <div>
          {label('grade', 'Grade')}
          <select {...input('grade')}>
            <option value="">Select your grade</option>
            <option value="K">Kindergarten</option>
            {[...Array(12)].map((_, i) => <option key={i + 1} value={i + 1}>Grade {i + 1}</option>)}
          </select>
          {problem('grade')}
        </div>
        <div>
          {label('password', 'Password')}
          <input type="password" autoComplete="new-password" {...input('password')} />
          {problem('password')}
        </div>
        <ErrorText>{error}</ErrorText>
        {hasAccount ? (
          <Link to="/login" state={loginState} className={`${solidButton} no-underline`}>Log in</Link>
        ) : (
          <button type="submit" className={solidButton} disabled={busy}>{busy ? 'Creating your account…' : 'Create account and accept'}</button>
        )}
        <p className="m-0 text-sm text-[var(--muted)]">This also connects you to {invite.tutor.name}. If you don’t know them, close this page instead.</p>
      </form>
    </div>
  );
};

InviteSignupForm.propTypes = {
  invite: PropTypes.shape({
    tutor: PropTypes.shape({ name: PropTypes.string.isRequired }).isRequired,
    email: PropTypes.string.isRequired,
    studentName: PropTypes.string,
  }).isRequired,
  inviteToken: PropTypes.string.isRequired,
  loginState: PropTypes.shape({ from: PropTypes.string.isRequired }).isRequired,
  onJoined: PropTypes.func.isRequired,
};

export default InviteSignupForm;
