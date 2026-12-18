import { useState } from 'react';
import PropTypes from 'prop-types';
import { useSubmit } from '../../hooks/useSubmit';
import Modal, { ErrorText, fieldClass, labelClass, secondaryButton, solidButton } from './Modal';

const ROLES = [
  { value: 'teacher', label: 'Teacher', can: 'Can teach students the organization gives them.' },
  { value: 'admin', label: 'Admin', can: 'Can also manage members and students.' },
];

/** Invite someone to the organization. Calls `onSubmit({ email, role })`. */
export const InviteMemberDialog = ({ onSubmit, onClose }) => {
  const [email, setEmail] = useState('');
  const [role, setRole] = useState('teacher');
  const { busy, error, run } = useSubmit(onSubmit);

  return (
    <Modal title="Add a teacher or admin" labelId="invite-member-title" onClose={onClose}>
      <form className="flex flex-col gap-4" onSubmit={(e) => run(e, { email: email.trim(), role })} noValidate>
        <p className="m-0 text-[15px] text-[var(--muted)]">We’ll email them an invite. They join once they accept it in their tutor account.</p>
        <div>
          <label className={labelClass} htmlFor="member-email">Email</label>
          <input id="member-email" type="email" autoComplete="off" className={fieldClass} value={email} onChange={(e) => setEmail(e.target.value)} placeholder="teacher@example.com" />
        </div>
        <fieldset className="m-0 flex flex-col gap-2 border-0 p-0">
          <legend className={labelClass}>Role</legend>
          {ROLES.map((r) => (
            <label key={r.value} className="flex items-start gap-2.5 text-[15px]">
              <input type="radio" name="role" value={r.value} checked={role === r.value} onChange={() => setRole(r.value)} className="mt-1 text-[var(--accent)] focus:ring-[var(--accent)]" />
              <span><strong>{r.label}</strong><span className="block text-sm text-[var(--muted)]">{r.can}</span></span>
            </label>
          ))}
        </fieldset>
        <ErrorText>{error}</ErrorText>
        <div className="flex justify-end gap-2.5">
          <button type="button" className={secondaryButton} onClick={onClose}>Cancel</button>
          <button type="submit" className={solidButton} disabled={busy}>{busy ? 'Sending…' : 'Send invite'}</button>
        </div>
      </form>
    </Modal>
  );
};

InviteMemberDialog.propTypes = {
  onSubmit: PropTypes.func.isRequired,
  onClose: PropTypes.func.isRequired,
};

/** Asks before changing a member or student. `onConfirm()` may reject with a message. */
export const ConfirmDialog = ({ title, body, confirmLabel, danger = false, onConfirm, onClose }) => {
  const { busy, error, run } = useSubmit(onConfirm);
  return (
    <Modal title={title} labelId="confirm-title" onClose={onClose}>
      <p className="m-0 text-[15px]">{body}</p>
      <ErrorText>{error}</ErrorText>
      <div className="flex justify-end gap-2.5">
        <button type="button" className={secondaryButton} onClick={onClose}>Go back</button>
        <button type="button" className={danger ? 'h-11 rounded-xl bg-[var(--danger)] px-4 text-[15px] font-semibold text-[var(--surface)] disabled:opacity-50' : solidButton} onClick={run} disabled={busy}>
          {busy ? 'Saving…' : confirmLabel}
        </button>
      </div>
    </Modal>
  );
};

ConfirmDialog.propTypes = {
  title: PropTypes.string.isRequired,
  body: PropTypes.string.isRequired,
  confirmLabel: PropTypes.string.isRequired,
  danger: PropTypes.bool,
  onConfirm: PropTypes.func.isRequired,
  onClose: PropTypes.func.isRequired,
};
