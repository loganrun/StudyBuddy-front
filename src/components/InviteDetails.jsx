import PropTypes from 'prop-types';
import { GraduationCap } from 'lucide-react';

/** Who a teacher's invite is from, and what they see if it's accepted. */
const InviteDetails = ({ invite: { tutor, organization, subjects } }) => (
  <>
    <div className="flex items-center gap-3">
      <span className="grid h-11 w-11 flex-none place-items-center rounded-xl bg-[var(--accent-soft)] text-[var(--accent-ink)]">
        <GraduationCap className="h-6 w-6" aria-hidden="true" />
      </span>
      <div className="min-w-0">
        <h3 className="m-0 break-words text-[17px] font-bold leading-snug">{tutor.name}</h3>
        <p className="m-0 text-sm text-[var(--muted)]">{organization?.name ? `From ${organization.name}. ` : ''}Wants to connect as your teacher</p>
      </div>
    </div>
    <div className="text-[15px]">
      <p className="m-0 font-semibold">If you accept, they can see:</p>
      <ul className="m-0 mt-1 list-disc pl-5">
        <li>Your notebooks in <strong>{subjects.join(', ') || 'all subjects'}</strong>: their names, and the titles of notes and homework in them</li>
        <li>Your name, email, grade, streak and when you were last active</li>
      </ul>
      <p className="m-0 mt-2 text-[var(--muted)]">They can’t see what your notes or chats say.</p>
    </div>
  </>
);

InviteDetails.propTypes = {
  invite: PropTypes.shape({
    tutor: PropTypes.shape({ name: PropTypes.string.isRequired }).isRequired,
    organization: PropTypes.shape({ name: PropTypes.string }), // null for independent tutors
    subjects: PropTypes.arrayOf(PropTypes.string).isRequired, // empty means all
  }).isRequired,
};

export default InviteDetails;
