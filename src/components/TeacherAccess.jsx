import PropTypes from 'prop-types';

/**
 * Tells a parent what a teacher can see. Says the same as the emails
 * (teacherSees in the backend's services/emailTemplates.js): change them together.
 */
const TeacherAccess = ({ title, subjects }) => (
  <section>
    <h2 className="m-0 text-base font-bold">{title}</h2>
    <ul className="m-0 mt-1 list-disc pl-5">
      <li>Their name, email, grade, streak and when they were last active</li>
      <li>Their notebooks in <strong>{subjects.join(', ') || 'all subjects'}</strong>: the names, and the titles of notes and homework in them</li>
    </ul>
    <p className="m-0 mt-2 text-[var(--muted)]">Teachers can’t see what their notes or chats say.</p>
  </section>
);

TeacherAccess.propTypes = {
  title: PropTypes.string.isRequired,
  subjects: PropTypes.arrayOf(PropTypes.string).isRequired, // empty means all
};

export default TeacherAccess;
