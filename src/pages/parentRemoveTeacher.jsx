import { useState } from 'react';
import ParentLinkCard from '../components/ParentLinkCard';
import TeacherAccess from '../components/TeacherAccess';
import { ErrorText, solidButton } from '../components/tutor/Modal';
import { useParentLink } from '../hooks/useParentLink';

/**
 * Opened from the emails telling a parent about a teacher, without a login:
 * /parent-remove-teacher?token=… Nothing changes until the button is pressed.
 */
const ParentRemoveTeacher = () => {
  const { request, linkError, load, send, sending, sendError } = useParentLink('remove-teacher');
  const [removed, setRemoved] = useState(false);

  const remove = async () => {
    if (await send()) setRemoved(true);
  };

  if (removed) {
    const { studentName, teacherName } = request;
    return (
      <ParentLinkCard title={`${teacherName} is removed`}>
        <div role="status" className="flex flex-col gap-3 text-[var(--muted)]">
          <p className="m-0">{teacherName} can’t see {studentName}’s activity any more.</p>
          <p className="m-0">They can send {studentName} a new invite. If they connect again, we’ll email you.</p>
        </div>
      </ParentLinkCard>
    );
  }

  return (
    <ParentLinkCard title={request ? `Remove ${request.teacherName}?` : 'Remove a teacher'} error={linkError} onRetry={load}>
      {request ? (
        <>
          <p className="m-0">
            {request.teacherName}{request.organization ? ` from ${request.organization}` : ', an independent tutor,'} is connected with {request.studentName} as a teacher on Study Buddy. If you remove them, they lose access right away. {request.studentName}’s notebooks aren’t affected.
          </p>
          <TeacherAccess title={`${request.teacherName} can see now`} subjects={request.subjects} />
          <ErrorText>{sendError}</ErrorText>
          <button type="button" className={`${solidButton} self-start`} onClick={remove} disabled={sending}>{sending ? 'Removing…' : 'Remove this teacher'}</button>
          <p className="m-0 text-sm text-[var(--muted)]">To keep this teacher, just close this page.</p>
        </>
      ) : (
        <p className="m-0 text-[var(--muted)]">Loading…</p>
      )}
    </ParentLinkCard>
  );
};

export default ParentRemoveTeacher;
