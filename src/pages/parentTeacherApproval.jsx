import { useState } from 'react';
import ParentLinkCard from '../components/ParentLinkCard';
import TeacherAccess from '../components/TeacherAccess';
import { ErrorText, secondaryButton, solidButton } from '../components/tutor/Modal';
import { useParentLink } from '../hooks/useParentLink';
import { shortDate } from '../utils/dates';

/**
 * Opened from the email asking a parent about a tutor we haven't verified,
 * without a login: /parent-teacher-approval?token=…&answer=approve|decline.
 * `answer` only decides which button stands out.
 */
const ParentTeacherApproval = () => {
  const { params, request, linkError, load, send, sending, sendError } = useParentLink('teacher-approval');
  const declining = params.get('answer') === 'decline';
  const [answering, setAnswering] = useState(''); // 'approve' or 'decline', the latest pressed
  const [result, setResult] = useState(''); // the link's status: 'active' or 'declined'

  const answer = async (choice) => {
    setAnswering(choice);
    const data = await send({ answer: choice });
    if (data) setResult(data.status);
  };

  if (result && !linkError) {
    const { studentName, teacherName } = request;
    return (
      <ParentLinkCard title={result === 'active' ? `You approved ${teacherName}` : `You declined ${teacherName}`}>
        <div role="status" className="flex flex-col gap-3 text-[var(--muted)]">
          {result === 'active' ? (
            <>
              <p className="m-0">{teacherName} is now connected with {studentName} as a teacher.</p>
              <p className="m-0">We’ll email you a confirmation. Keep it: it has a link to remove this teacher at any time.</p>
            </>
          ) : (
            <p className="m-0">{teacherName} isn’t connected with {studentName} and can’t see their activity. {studentName} can still use Study Buddy.</p>
          )}
        </div>
      </ParentLinkCard>
    );
  }

  const button = (choice, label, busyLabel) => (
    <button type="button" className={(choice === 'decline') === declining ? solidButton : secondaryButton} onClick={() => answer(choice)} disabled={sending}>
      {sending && answering === choice ? busyLabel : label}
    </button>
  );

  return (
    <ParentLinkCard title={request ? `Can ${request.teacherName} teach ${request.studentName}?` : 'A teacher wants to connect'} error={linkError} onRetry={load}>
      {request ? (
        <>
          <p className="m-0">
            {request.teacherName} would like to connect with {request.studentName} as a teacher on Study Buddy, and {request.studentName} accepted. This is an independent tutor we haven’t verified, so we need your approval first.
          </p>
          <TeacherAccess title={`If you approve, ${request.teacherName} can see`} subjects={request.subjects} />
          <ErrorText>{sendError}</ErrorText>
          <div className="flex flex-wrap gap-2.5">
            {button('approve', 'Approve', 'Approving…')}
            {button('decline', 'Decline', 'Declining…')}
          </div>
          <p className="m-0 text-sm text-[var(--muted)]">
            Nothing is shared unless you approve. If you or your child don’t know this person, choose Decline. You can answer until {shortDate(request.expiresAt)}.
          </p>
        </>
      ) : (
        <p className="m-0 text-[var(--muted)]">Loading…</p>
      )}
    </ParentLinkCard>
  );
};

export default ParentTeacherApproval;
