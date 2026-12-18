import { useState } from 'react';
import PropTypes from 'prop-types';
import { useSubmit } from '../../hooks/useSubmit';
import Modal, { ErrorText, fieldClass, labelClass, secondaryButton, solidButton } from './Modal';

/**
 * Put students in a group: a new one (name it) or an existing one.
 * `onSubmit({ groupId })` for an existing group, `onSubmit({ name })` for a new one.
 */
export const GroupDialog = ({ groups, count, onSubmit, onClose }) => {
  const [choice, setChoice] = useState(groups.length && count ? String(groups[0].id) : 'new');
  const [name, setName] = useState('');
  const { busy, error, setError, run } = useSubmit(onSubmit);
  // The students or the group can disappear while this is open.
  const isNew = !count || !groups.some((g) => String(g.id) === choice);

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
            <select id="grp-choice" className={fieldClass} value={isNew ? 'new' : choice} onChange={(e) => setChoice(e.target.value)}>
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

GroupDialog.propTypes = {
  groups: PropTypes.arrayOf(PropTypes.shape({
    id: PropTypes.string.isRequired,
    name: PropTypes.string.isRequired,
  })).isRequired,
  count: PropTypes.number.isRequired, // students being added; 0 for an empty new group
  onSubmit: PropTypes.func.isRequired,
  onClose: PropTypes.func.isRequired,
};
