import { useState } from 'react';
import { Eye, EyeOff } from 'lucide-react';
import { useDispatch } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import { apiClient, errorMessage, fieldErrors } from '../api/client';
import PublicPage from '../components/PublicPage';
import { ErrorText, fieldClass, labelClass, solidButton } from '../components/tutor/Modal';
import TutorAuthTabs from '../components/tutor/TutorAuthTabs';
import { loginSuccess } from '../reducers/tutorauthReducer';

const FIELDS = ['name', 'email', 'password'];

/** Checks the form before sending it; the server checks again. */
const problems = ({ name, email, password }) => ({
  ...(!name.trim() && { name: 'Enter your name' }),
  ...(!/^\S+@\S+\.\S+$/.test(email.trim()) && { email: 'Enter a valid email address' }),
  ...(password.length < 6 && { password: 'Use at least 6 characters' }),
});

/**
 * /tutorsignup: an individual tutor creates an account. They are logged in
 * straight away and land on the dashboard, which asks them to confirm their
 * email before they can invite students.
 */
const TutorSignup = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const [form, setForm] = useState({ name: '', email: '', password: '' });
  const [errors, setErrors] = useState({}); // by field, plus `general`
  const [showPassword, setShowPassword] = useState(false);
  const [saving, setSaving] = useState(false);

  const onChange = (e) => {
    const { name, value } = e.target;
    setForm((f) => ({ ...f, [name]: value }));
    setErrors((errs) => ({ ...errs, [name]: '', general: '' }));
  };

  const onSubmit = async (e) => {
    e.preventDefault();
    const found = problems(form);
    if (Object.keys(found).length) {
      setErrors(found);
      document.getElementById(FIELDS.find((f) => found[f]))?.focus();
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
      setErrors(FIELDS.some((f) => byField[f]) ? byField : { general: errorMessage(err, 'Couldn’t create your account.') });
      setSaving(false);
    }
  };

  const field = (name, label, props = {}) => (
    <div>
      <label htmlFor={name} className={labelClass}>{label}</label>
      <input
        id={name}
        name={name}
        value={form[name]}
        onChange={onChange}
        className={fieldClass}
        aria-invalid={!!errors[name]}
        aria-describedby={`${name}-error`}
        {...props}
      />
      <p id={`${name}-error`} role="alert" className="m-0 mt-1 text-sm text-[var(--danger)]">{errors[name]}</p>
    </div>
  );

  return (
    <PublicPage>
      <main className="w-full max-w-[460px] rounded-[20px] border border-[var(--line)] bg-[var(--surface)] p-6 sm:p-8">
        <form onSubmit={onSubmit} className="flex flex-col gap-5" noValidate>
          <TutorAuthTabs />
          <div className="flex flex-col gap-2">
            <h1 className="m-0 text-2xl font-extrabold leading-tight">Create your tutor account</h1>
            <p className="m-0 text-[15px] text-[var(--muted)]">
              For tutors working with their own students. After you sign up, confirm your email and then invite your students.
            </p>
          </div>

          <ErrorText>{errors.general}</ErrorText>

          {field('name', 'Your name', { autoComplete: 'name', maxLength: 80 })}
          {field('email', 'Email', { type: 'email', autoComplete: 'email' })}

          <div>
            <label htmlFor="password" className={labelClass}>Password</label>
            <div className="relative">
              <input
                id="password"
                name="password"
                type={showPassword ? 'text' : 'password'}
                value={form.password}
                onChange={onChange}
                autoComplete="new-password"
                className={`${fieldClass} pr-11`}
                aria-invalid={!!errors.password}
                aria-describedby="password-hint password-error"
              />
              <button
                type="button"
                onClick={() => setShowPassword((s) => !s)}
                className="absolute right-1 top-1/2 grid h-9 w-9 -translate-y-1/2 place-items-center rounded-lg text-[var(--muted)] hover:bg-[var(--hover)] hover:text-[var(--ink)]"
                aria-label={showPassword ? 'Hide password' : 'Show password'}
                aria-pressed={showPassword}
              >
                {showPassword ? <EyeOff className="h-4 w-4" aria-hidden="true" /> : <Eye className="h-4 w-4" aria-hidden="true" />}
              </button>
            </div>
            <p id="password-hint" className="m-0 mt-1 text-sm text-[var(--muted)]">At least 6 characters.</p>
            <p id="password-error" role="alert" className="m-0 mt-1 text-sm text-[var(--danger)]">{errors.password}</p>
          </div>

          <button type="submit" className={`${solidButton} w-full`} disabled={saving}>
            {saving ? 'Creating your account…' : 'Create account'}
          </button>
        </form>
      </main>
    </PublicPage>
  );
};

export default TutorSignup;
