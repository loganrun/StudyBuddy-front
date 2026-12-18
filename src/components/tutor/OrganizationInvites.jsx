import { useMemo, useState } from 'react';
import PropTypes from 'prop-types';
import { Building2 } from 'lucide-react';
import { useSelector } from 'react-redux';
import { apiClient, errorMessage } from '../../api/client';
import { ErrorText, secondaryButton, solidButton } from './Modal';

/**
 * Invites for this tutor to join an organization, with Accept and Decline.
 * Renders nothing when there are none. `onAnswered(message)` runs after one
 * was answered, or turned out to be gone, to load the rest again.
 */
const OrganizationInvites = ({ invites, onAnswered }) => {
  const token = useSelector((state) => state.tutorauth.tutor?.token);
  const api = useMemo(() => apiClient(token), [token]);
  const [busy, setBusy] = useState('');  // the ID of the invite being answered
  const [error, setError] = useState('');

  const answer = async ({ id, organization }, action) => {
    setBusy(id);
    setError('');
    try {
      await api.post(`/organizations/invites/${id}/${action}`);
      await onAnswered(action === 'accept' ? `You joined ${organization.name}.` : `You declined the invite from ${organization.name}.`);
    } catch (err) {
      const message = errorMessage(err, 'Couldn’t send your answer.');
      if (err.response?.data?.code === 'invite_not_found') await onAnswered(message);
      else setError(message);
    } finally {
      setBusy('');
    }
  };

  if (!invites.length) return null;

  return (
    <section aria-label="Organization invites" className="flex flex-col gap-3">
      {invites.map((i) => (
        <div key={i.id} className="flex flex-wrap items-center justify-between gap-3 rounded-[18px] border border-[var(--accent)] bg-[var(--surface)] p-5">
          <div className="flex min-w-0 flex-[1_1_320px] items-center gap-3">
            <span className="grid h-11 w-11 flex-none place-items-center rounded-xl bg-[var(--accent-soft)] text-[var(--accent-ink)]">
              <Building2 className="h-6 w-6" aria-hidden="true" />
            </span>
            <div className="min-w-0">
              <p className="m-0 break-words text-[17px] font-bold leading-snug">{i.organization.name} invited you to join</p>
              <p className="m-0 text-sm text-[var(--muted)]">
                {i.role === 'admin' ? 'As an admin, you can manage its members and students, and teach students it gives you.' : 'As a teacher, you can teach students it gives you. Your own students stay yours.'}
              </p>
            </div>
          </div>
          <div className="flex gap-2.5">
            <button type="button" className={solidButton} onClick={() => answer(i, 'accept')} disabled={!!busy} aria-label={`Accept the invite from ${i.organization.name}`}>Accept</button>
            <button type="button" className={secondaryButton} onClick={() => answer(i, 'decline')} disabled={!!busy} aria-label={`Decline the invite from ${i.organization.name}`}>Decline</button>
          </div>
        </div>
      ))}
      <ErrorText>{error}</ErrorText>
    </section>
  );
};

OrganizationInvites.propTypes = {
  invites: PropTypes.arrayOf(PropTypes.shape({
    id: PropTypes.string.isRequired,
    organization: PropTypes.shape({ name: PropTypes.string.isRequired }).isRequired,
    role: PropTypes.oneOf(['admin', 'teacher']).isRequired,
  })).isRequired,
  onAnswered: PropTypes.func.isRequired,
};

export default OrganizationInvites;
