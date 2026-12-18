import { useState } from 'react';
import Modal, { ErrorText, fieldClass, labelClass, secondaryButton, solidButton } from './Modal';

// Shared submit handling: busy state and the error from a rejected onSubmit.
const useSubmit = (onSubmit) => {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const run = async (e, payload) => {
    e.preventDefault();
    setError('');
    setBusy(true);
    try {
      await onSubmit(payload);
    } catch (err) {
      setError(err.message);
      setBusy(false);
    }
  };
  return { busy, error, setError, run };
};

/** Invite a student by email, for all subjects. They join the list once they accept. */
export const AddStudentDialog = ({ onSubmit, onClose }) => {
  const [email, setEmail] = useState('');
  const { busy, error, setError, run } = useSubmit(onSubmit);

  return (
    <Modal title="Add a student" labelId="add-title" onClose={onClose}>
      <form
        className="flex flex-col gap-4"
        onSubmit={(e) => {
          if (!email.trim().includes('@')) {
            e.preventDefault();
            return setError('Enter the student’s email address.');
          }
          return run(e, { email: email.trim() });
        }}
      >
        <p className="m-0 text-[15px] text-[var(--muted)]">We’ll email the student an invite. Once they accept, you’ll see their activity in all subjects.</p>
        <div>
          <label className={labelClass} htmlFor="add-email">Student email</label>
          <input id="add-email" type="email" autoComplete="off" className={fieldClass} value={email} onChange={(e) => setEmail(e.target.value)} placeholder="student@example.com" required />
        </div>
        <ErrorText>{error}</ErrorText>
        <div className="flex justify-end gap-2.5">
          <button type="button" className={secondaryButton} onClick={onClose}>Cancel</button>
          <button type="submit" className={solidButton} disabled={busy}>{busy ? 'Sending…' : 'Send invite'}</button>
        </div>
      </form>
    </Modal>
  );
};

/**
 * Put students in a group: a new one (name it) or an existing one.
 * `onSubmit({ groupId })` for an existing group, `onSubmit({ name })` for a new one.
 */
export const GroupDialog = ({ groups, count, onSubmit, onClose }) => {
  const [choice, setChoice] = useState(groups.length && count ? String(groups[0].id) : 'new');
  const [name, setName] = useState('');
  const { busy, error, setError, run } = useSubmit(onSubmit);
  const isNew = choice === 'new';

  return (
    <Modal title={count ? `Add ${count === 1 ? '1 student' : `${count} students`} to a group` : 'New group'} labelId="group-title" onClose={onClose}>
      <form
        className="flex flex-col gap-4"
        onSubmit={(e) => {
          if (isNew && !name.trim()) {
            e.preventDefault();
            return setError('Give the group a name.');
          }
          return run(e, isNew ? { name: name.trim() } : { groupId: choice });
        }}
      >
        {count > 0 && groups.length > 0 && (
          <div>
            <label className={labelClass} htmlFor="grp-choice">Group</label>
            <select id="grp-choice" className={fieldClass} value={choice} onChange={(e) => setChoice(e.target.value)}>
              {groups.map((g) => <option key={g.id} value={g.id}>{g.name}</option>)}
              <option value="new">New group…</option>
            </select>
          </div>
        )}
        {isNew && (
          <div>
            <label className={labelClass} htmlFor="grp-name">Group name</label>
            <input id="grp-name" className={fieldClass} maxLength={60} value={name} onChange={(e) => setName(e.target.value)} placeholder="For example: Algebra 7A" />
          </div>
        )}
        <ErrorText>{error}</ErrorText>
        <div className="flex justify-end gap-2.5">
          <button type="button" className={secondaryButton} onClick={onClose}>Cancel</button>
          <button type="submit" className={solidButton} disabled={busy}>{busy ? 'Saving…' : isNew ? 'Create group' : 'Add to group'}</button>
        </div>
      </form>
    </Modal>
  );
};
