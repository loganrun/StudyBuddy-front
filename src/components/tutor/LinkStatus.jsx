import PropTypes from 'prop-types';
import { statusLabel } from '../../utils/linkStatus';

const PENDING = 'bg-[var(--accent-soft)] text-[var(--accent-ink)]';
const ENDED = 'bg-[var(--chip)] text-[var(--ink)]';
const COLORS = {
  assigned: PENDING,
  invited: PENDING,
  awaiting_parent: PENDING,
  active: 'bg-[var(--ok-soft)] text-[var(--ok-ink)]',
  paused: 'bg-[var(--flame-soft)] text-[var(--flame-ink)]',
  declined: 'bg-[var(--flame-soft)] text-[var(--flame-ink)]',
};

/** A link's status in plain words. */
const LinkStatus = ({ status }) => (
  <span className={`inline-flex h-[26px] items-center whitespace-nowrap rounded-full px-2.5 text-[13px] font-semibold ${COLORS[status] || ENDED}`}>{statusLabel(status)}</span>
);

LinkStatus.propTypes = { status: PropTypes.string.isRequired };

export default LinkStatus;
