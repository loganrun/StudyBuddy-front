import { useCallback, useMemo, useState } from 'react';
import { Brain } from 'lucide-react';
import { useDispatch, useSelector } from 'react-redux';
import { Outlet, useNavigate } from 'react-router-dom';
import { apiClient, errorMessage, fieldErrors } from '../../api/client';
import { useOnReturn } from '../../hooks/useOnReturn';
import { accountFlagsChanged, logoutSuccess } from '../../reducers/authReducer';
import { THEMES, useDarkMode } from '../../theme/appTheme';
import { BIRTH_MONTHS, birthYears } from '../../utils/birthDate';
import { ErrorText, fieldClass, labelClass, secondaryButton, solidButton } from '../tutor/Modal';
import LockedAccount from './LockedAccount';

/**
 * Wraps the student pages. Students with no birth date on file get a form
 * instead of the page they asked for, until the server has saved one. Those who
 * need a parent's approval are locked, and get a screen saying so.
 */
const AccountGate = () => {
  const dispatch = useDispatch();
  const token = useSelector((state) => state.auth.user?.token);
  const user = useSelector((state) => state.auth.user?.payload?.user);

  // A parent may have approved, or taken it back, while the student was away.
  useOnReturn(useCallback(async () => {
    if (!token) return;
    try {
      const { data } = await apiClient(token).get('/auth');
      dispatch(accountFlagsChanged(data));
    } catch {
      /* keep what we know; the server refuses what a locked account can't do */
    }
  }, [token, dispatch]));

  if (user?.birthDateMissing) return <BirthDateForm />;
  if (user?.waitingForParent) return <LockedAccount />;
  return <Outlet />;
};

const BirthDateForm = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const token = useSelector((state) => state.auth.user?.token);
  const api = useMemo(() => apiClient(token), [token]);
  const years = useMemo(birthYears, []);
  const [darkMode] = useDarkMode();
  const [form, setForm] = useState({ birthMonth: '', birthYear: '' });
  const [errors, setErrors] = useState({}); // by field, plus `general`
  const [saving, setSaving] = useState(false);

  const onChange = (e) => {
    const { name, value } = e.target;
    setForm((f) => ({ ...f, [name]: value }));
    setErrors((errs) => ({ ...errs, [name]: '' }));
  };

  const save = async () => {
    try {
      const { data } = await api.post('/users/birth-date', form);
      return data;
    } catch (err) {
      if (err.response?.data?.code !== 'birth_date_already_set') throw err;
      // Saved earlier, e.g. in another tab: carry on with what the server has.
      const { data } = await api.get('/auth');
      return data;
    }
  };

  const onSubmit = async (e) => {
    e.preventDefault();
    setErrors({});
    setSaving(true);
    try {
      dispatch(accountFlagsChanged(await save()));
    } catch (err) {
      const byField = fieldErrors(err);
      setErrors(byField.birthMonth || byField.birthYear ? byField : { general: errorMessage(err, 'Couldn’t save your birth month and year.') });
      setSaving(false);
    }
  };

  const logout = () => {
    dispatch(logoutSuccess());
    navigate('/');
  };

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

      <main className="w-full max-w-[460px] rounded-[20px] border border-[var(--line)] bg-[var(--surface)] p-6 sm:p-8">
        <form onSubmit={onSubmit} className="flex flex-col gap-5" noValidate>
          <div className="flex flex-col gap-2">
            <h1 className="m-0 text-2xl font-extrabold leading-tight">When were you born?</h1>
            <p className="m-0 text-[15px] text-[var(--muted)]">
              Add your birth month and year to continue. Check them before you save, because you can’t change them later.
            </p>
          </div>

          <ErrorText>{errors.general}</ErrorText>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label htmlFor="birthMonth" className={labelClass}>Birth month</label>
              <select id="birthMonth" name="birthMonth" value={form.birthMonth} onChange={onChange} className={fieldClass} aria-invalid={!!errors.birthMonth} aria-describedby="birthMonth-error">
                <option value="">Month</option>
                {BIRTH_MONTHS.map((m) => <option key={m.value} value={m.value}>{m.name}</option>)}
              </select>
              <p id="birthMonth-error" role="alert" className="m-0 mt-1 text-sm text-[var(--danger)]">{errors.birthMonth}</p>
            </div>
            <div>
              <label htmlFor="birthYear" className={labelClass}>Birth year</label>
              <select id="birthYear" name="birthYear" value={form.birthYear} onChange={onChange} className={fieldClass} aria-invalid={!!errors.birthYear} aria-describedby="birthYear-error">
                <option value="">Year</option>
                {years.map((y) => <option key={y} value={y}>{y}</option>)}
              </select>
              <p id="birthYear-error" role="alert" className="m-0 mt-1 text-sm text-[var(--danger)]">{errors.birthYear}</p>
            </div>
          </div>

          <div className="flex flex-wrap justify-end gap-2.5">
            <button type="button" className={secondaryButton} onClick={logout}>Log out</button>
            <button type="submit" className={solidButton} disabled={saving}>{saving ? 'Saving…' : 'Save and continue'}</button>
          </div>
        </form>
      </main>
    </div>
  );
};

export default AccountGate;
