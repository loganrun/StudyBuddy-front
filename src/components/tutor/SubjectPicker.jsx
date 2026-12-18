import PropTypes from 'prop-types';
import { useSubjects } from '../../hooks/useSubjects';
import { labelClass } from './Modal';

const chip = (on) =>
  `h-10 rounded-full border px-3.5 text-sm font-semibold transition-colors ${
    on ? 'border-[var(--accent)] bg-[var(--accent)] text-white' : 'border-[var(--line)] bg-[var(--surface)] text-[var(--ink)] hover:bg-[var(--hover)]'
  }`;

/**
 * Pick some subjects, or all of them. `value` is null until something is
 * picked, and an empty list means all subjects, as on the server: so nobody
 * gets access to everything without picking it on purpose.
 */
const SubjectPicker = ({ legend, value, onChange }) => {
  const { subjects, loading, error, retry } = useSubjects();
  const all = value?.length === 0;

  const toggle = (subject) => {
    const list = value || [];
    const next = list.includes(subject) ? list.filter((s) => s !== subject) : [...list, subject];
    onChange(next.length ? next : null);
  };

  return (
    <fieldset className="m-0 min-w-0 border-0 p-0">
      <legend className={labelClass}>{legend}</legend>
      <div className="flex flex-wrap gap-2">
        <button type="button" aria-pressed={all} className={chip(all)} onClick={() => onChange(all ? null : [])}>All subjects</button>
        {subjects.map((s) => (
          <button key={s} type="button" aria-pressed={!!value?.includes(s)} className={chip(value?.includes(s))} onClick={() => toggle(s)}>{s}</button>
        ))}
      </div>
      {loading && <p className="m-0 mt-2 text-sm text-[var(--muted)]">Loading subjects…</p>}
      {error && (
        <p role="alert" className="m-0 mt-2 text-sm text-[var(--danger)]">
          {error} <button type="button" className="font-semibold underline" onClick={retry}>Try again</button>
        </p>
      )}
    </fieldset>
  );
};

SubjectPicker.propTypes = {
  legend: PropTypes.string.isRequired,
  value: PropTypes.arrayOf(PropTypes.string),
  onChange: PropTypes.func.isRequired,
};

export default SubjectPicker;
