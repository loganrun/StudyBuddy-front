import PropTypes from 'prop-types';

const PENDING = 'bg-[var(--accent-soft)] text-[var(--accent-ink)]';
const ENDED = 'bg-[var(--chip)] text-[var(--ink)]';
const STATUSES = {
  assigned: ['Not invited yet', PENDING],
  invited: ['Invited', PENDING],
  awaiting_parent: ['Waiting for parent', PENDING],
  active: ['Active', 'bg-[var(--ok-soft)] text-[var(--ok-ink)]'],
  declined: ['Declined', 'bg-[var(--flame-soft)] text-[var(--flame-ink)]'],
  expired: ['Expired', ENDED],
  revoked: ['Ended', ENDED],
};

/** A link's status in plain words. */
const LinkStatus = ({ status }) => {
  const [label, colors] = STATUSES[status] || [status, ENDED];
  return <span className={`inline-flex h-[26px] items-center whitespace-nowrap rounded-full px-2.5 text-[13px] font-semibold ${colors}`}>{label}</span>;
};

LinkStatus.propTypes = { status: PropTypes.string.isRequired };

export default LinkStatus;
