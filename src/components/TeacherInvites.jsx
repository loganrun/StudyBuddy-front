import { useCallback, useEffect, useState } from 'react';
import { useSelector } from 'react-redux';
import { apiClient, errorMessage } from '../api/client';
import { useOnReturn } from '../hooks/useOnReturn';
import TeacherInviteCard from './TeacherInviteCard';
import { ErrorText } from './tutor/Modal';

// What to say once an invite is answered, by the link's new status.
const ANSWERS = {
  active: (name) => `You’re connected to ${name}.`,
  awaiting_parent: (name) => `We emailed your parent to ask about ${name}. You’ll be connected once they say yes.`,
  declined: (name) => `You declined the invite from ${name}.`,
};

/** The student's unanswered teacher invites. Renders nothing when there are none. */
const TeacherInvites = () => {
  const token = useSelector((state) => state.auth.user?.token);
  const [invites, setInvites] = useState([]);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');

  const load = useCallback(async () => {
    try {
      const { data } = await apiClient(token).get('/invites');
      setInvites(data.invites);
      setError('');
    } catch (err) {
      setError(errorMessage(err, 'Couldn’t load your teacher invites.'));
    }
  }, [token]);

  useEffect(() => { load(); }, [load]);
  useOnReturn(load);

  const onAnswered = (invite, status) => {
    setInvites((list) => list.filter((i) => i.id !== invite.id));
    setNotice(ANSWERS[status](invite.tutor.name));
  };

  if (!invites.length && !error && !notice) return null;

  return (
    <section className="flex flex-col gap-4" aria-labelledby="teacher-invites-heading">
      <h2 id="teacher-invites-heading" className="m-0 text-[26px] font-extrabold tracking-tight">Teacher invites</h2>
      <ErrorText>{error}</ErrorText>
      {notice && <p role="status" className="m-0 rounded-xl bg-[var(--accent-soft)] px-4 py-2.5 text-[15px] text-[var(--accent-ink)]">{notice}</p>}
      {invites.length > 0 && (
        <div className="grid gap-4 [grid-template-columns:repeat(auto-fill,minmax(min(340px,100%),1fr))]">
          {invites.map((i) => <TeacherInviteCard key={i.id} invite={i} onAnswered={(status) => onAnswered(i, status)} />)}
        </div>
      )}
    </section>
  );
};

export default TeacherInvites;
