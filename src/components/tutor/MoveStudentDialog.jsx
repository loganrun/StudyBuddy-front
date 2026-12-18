import { useState } from 'react';
import PropTypes from 'prop-types';
import { useSubmit } from '../../hooks/useSubmit';
import Modal, { ErrorText, fieldClass, labelClass, secondaryButton, solidButton } from './Modal';
import SubjectPicker from './SubjectPicker';

// What happens to the student's current connection, by the link's status.
const effect = ({ status, teacher }) => {
  if (status === 'active') return `${teacher.name} loses access to this student right away, and the student is told by email.`;
  if (status === 'invited' || status === 'awaiting_parent') return `The invite from ${teacher.name} stops working.`;
  if (status === 'revoked') return '';
  return `The student leaves ${teacher.name}’s list.`;
};

/**
 * Give a student to another teacher, after saying what that does. `teachers`
 * are the active members to choose from. Calls
 * `onSubmit({ teacher, subjects })`, with the teacher's email.
 */
const MoveStudentDialog = ({ student, teachers, onSubmit, onClose }) => {
  const [teacher, setTeacher] = useState('');
  const [subjects, setSubjects] = useState(student.subjects); // null if all are unpicked, [] for all
  const { busy, error, setError, run } = useSubmit(onSubmit);

  const submit = (e) => {
    // Without subjects, the server would quietly keep the old ones.
    const problem = !teacher ? 'Choose a teacher.' : !subjects ? 'Choose at least one subject, or all subjects.' : '';
    if (problem) {
      e.preventDefault();
      setError(problem);
      return;
    }
    run(e, { teacher, subjects });
  };

  return (
    <Modal title={`Move ${student.name}?`} labelId="move-student-title" onClose={onClose} wide>
      {teachers.length === 0 ? (
        <>
          <p className="m-0 text-[15px]">There’s no other teacher to move this student to. Add one first. They can be chosen here once they accept their invite.</p>
          <div className="flex justify-end">
            <button type="button" className={secondaryButton} onClick={onClose}>Go back</button>
          </div>
        </>
      ) : (
        <form className="flex flex-col gap-4" onSubmit={submit} noValidate>
          <p className="m-0 text-[15px]">
            {effect(student)} The new teacher then sends their own invite, and sees the student’s activity once the student accepts.
          </p>
          <div>
            <label className={labelClass} htmlFor="move-teacher">New teacher</label>
            <select id="move-teacher" className={fieldClass} value={teacher} onChange={(e) => setTeacher(e.target.value)}>
              <option value="">Choose a teacher</option>
              {teachers.map((t) => <option key={t.id} value={t.email}>{t.tutor.name} ({t.email})</option>)}
            </select>
          </div>
          <SubjectPicker legend="Subjects the new teacher will see" value={subjects} onChange={setSubjects} />
          <ErrorText>{error}</ErrorText>
          <div className="flex justify-end gap-2.5">
            <button type="button" className={secondaryButton} onClick={onClose}>Go back</button>
            <button type="submit" className={solidButton} disabled={busy}>{busy ? 'Moving…' : 'Yes, move'}</button>
          </div>
        </form>
      )}
    </Modal>
  );
};

MoveStudentDialog.propTypes = {
  student: PropTypes.shape({
    name: PropTypes.string.isRequired,
    status: PropTypes.string.isRequired,
    teacher: PropTypes.shape({ name: PropTypes.string.isRequired }).isRequired,
    subjects: PropTypes.arrayOf(PropTypes.string).isRequired, // empty means all
  }).isRequired,
  teachers: PropTypes.arrayOf(PropTypes.shape({
    id: PropTypes.string.isRequired,
    email: PropTypes.string.isRequired,
    tutor: PropTypes.shape({ name: PropTypes.string.isRequired }).isRequired,
  })).isRequired,
  onSubmit: PropTypes.func.isRequired,
  onClose: PropTypes.func.isRequired,
};

export default MoveStudentDialog;
