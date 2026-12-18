import { useMemo, useState } from 'react';
import PropTypes from 'prop-types';
import { useSubmit } from '../../hooks/useSubmit';
import { BIRTH_DATE_PROBLEMS, BIRTH_MONTHS, birthYears } from '../../utils/birthDate';
import Modal, { ErrorText, fieldClass, labelClass, secondaryButton, solidButton } from './Modal';
import SubjectPicker from './SubjectPicker';

/**
 * Give one student to a teacher. `teachers` are the organization's active
 * members. Calls `onSubmit(student)`, which may reject with `fields`: messages
 * by field name.
 */
const AddStudentDialog = ({ teachers, onSubmit, onClose }) => {
  const years = useMemo(birthYears, []);
  const [form, setForm] = useState({ name: '', email: '', birthMonth: '', birthYear: '', teacher: '' });
  const [subjects, setSubjects] = useState(null); // null until picked, [] for all
  const [fields, setFields] = useState({});
  const { busy, error, run } = useSubmit(async (student) => {
    setFields({});
    try {
      await onSubmit(student);
    } catch (err) {
      setFields(err.fields || {});
      throw err;
    }
  });

  const input = (name) => ({
    id: `student-${name}`,
    className: fieldClass,
    value: form[name],
    onChange: (e) => setForm((f) => ({ ...f, [name]: e.target.value })),
    'aria-invalid': !!fields[name],
    'aria-describedby': `student-${name}-error`,
  });
  const label = (name, text) => <label className={labelClass} htmlFor={`student-${name}`}>{text}</label>;
  const problem = (name) => <p id={`student-${name}-error`} className="m-0 mt-1 text-sm text-[var(--danger)]">{fields[name] && (BIRTH_DATE_PROBLEMS[name] || fields[name])}</p>;

  return (
    <Modal title="Add a student" labelId="add-student-title" onClose={onClose} wide>
      <form className="flex flex-col gap-4" onSubmit={(e) => run(e, { ...form, subjects })} noValidate>
        <p className="m-0 text-[15px] text-[var(--muted)]">The student goes on the teacher’s list. We don’t email the student until the teacher sends the invite.</p>
        <div>
          {label('name', 'Student name')}
          <input type="text" autoComplete="off" {...input('name')} />
          {problem('name')}
        </div>
        <div>
          {label('email', 'Student email')}
          <input type="email" autoComplete="off" placeholder="student@example.com" {...input('email')} />
          {problem('email')}
        </div>
        <div className="grid grid-cols-2 gap-3">
          <div>
            {label('birthMonth', 'Birth month')}
            <select {...input('birthMonth')}>
              <option value="">Month</option>
              {BIRTH_MONTHS.map((m) => <option key={m.value} value={m.value}>{m.name}</option>)}
            </select>
            {problem('birthMonth')}
          </div>
          <div>
            {label('birthYear', 'Birth year')}
            <select {...input('birthYear')}>
              <option value="">Year</option>
              {years.map((y) => <option key={y} value={y}>{y}</option>)}
            </select>
            {problem('birthYear')}
          </div>
        </div>
        <div>
          {label('teacher', 'Teacher')}
          <select {...input('teacher')}>
            <option value="">Choose a teacher</option>
            {teachers.map((t) => <option key={t.id} value={t.email}>{t.tutor.name} ({t.email})</option>)}
          </select>
          {problem('teacher')}
        </div>
        <div>
          <SubjectPicker legend="Subjects the teacher will see" value={subjects} onChange={setSubjects} />
          {problem('subjects')}
        </div>
        <ErrorText>{error}</ErrorText>
        <div className="flex justify-end gap-2.5">
          <button type="button" className={secondaryButton} onClick={onClose}>Cancel</button>
          <button type="submit" className={solidButton} disabled={busy}>{busy ? 'Adding…' : 'Add student'}</button>
        </div>
      </form>
    </Modal>
  );
};

AddStudentDialog.propTypes = {
  teachers: PropTypes.arrayOf(PropTypes.shape({
    id: PropTypes.string.isRequired,
    email: PropTypes.string.isRequired,
    tutor: PropTypes.shape({ name: PropTypes.string.isRequired }).isRequired,
  })).isRequired,
  onSubmit: PropTypes.func.isRequired,
  onClose: PropTypes.func.isRequired,
};

export default AddStudentDialog;
