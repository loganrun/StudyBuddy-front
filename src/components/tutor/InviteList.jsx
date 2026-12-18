import PropTypes from 'prop-types';
import { shortDate } from '../../utils/dates';
import LinkStatus from './LinkStatus';

/** The tutor's links that aren't active: invites waiting for an answer, and ended ones. */
const InviteList = ({ links }) => (
  <section aria-labelledby="invites-heading" className="flex flex-col gap-2.5">
    <h3 id="invites-heading" className="m-0 text-[17px] font-bold">Invites</h3>
    <ul className="m-0 list-none rounded-[18px] border border-[var(--line)] bg-[var(--surface)] p-0">
      {links.map((l) => (
        <li key={l.id} className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2 border-b border-[var(--line)] px-4 py-3 last:border-b-0">
          <div className="min-w-0">
            <p className="m-0 break-words text-[15px] font-bold">{l.email}</p>
            <p className="m-0 text-[13px] text-[var(--muted)]">{l.subjects.join(', ') || 'All subjects'} · Invited {shortDate(l.invitedAt)}</p>
          </div>
          <LinkStatus status={l.status} />
        </li>
      ))}
    </ul>
  </section>
);

InviteList.propTypes = {
  links: PropTypes.arrayOf(PropTypes.shape({
    id: PropTypes.string.isRequired,
    status: PropTypes.string.isRequired,
    email: PropTypes.string.isRequired,
    subjects: PropTypes.arrayOf(PropTypes.string).isRequired, // empty means all
    invitedAt: PropTypes.string.isRequired,
  })).isRequired,
};

export default InviteList;
