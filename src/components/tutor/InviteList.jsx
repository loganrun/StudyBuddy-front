import { useState } from 'react';
import PropTypes from 'prop-types';
import { daysAgo, describeDays, shortDate } from '../../utils/dates';
import LinkStatus from './LinkStatus';
import { secondaryButton } from './Modal';

const RESENDABLE = ['invited', 'expired'];

// In UTC, like the date in the server's own message about the block.
const blockDate = (value) =>
  new Date(value).toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric', timeZone: 'UTC' });

// What the tutor needs to know about timing, depending on the status.
const timing = ({ status, sentAt, expiresAt, reinviteBlockedUntil }) => {
  const parts = [`Sent ${describeDays(daysAgo(sentAt)).toLowerCase()}`];
  if (status === 'invited' && expiresAt) parts.push(`Expires ${shortDate(expiresAt)}`);
  if (reinviteBlockedUntil && new Date(reinviteBlockedUntil) > new Date()) {
    parts.push(`You can invite them again after ${blockDate(reinviteBlockedUntil)}`);
  }
  return parts;
};

const InviteRow = ({ link, canResend, onResend }) => {
  const [busy, setBusy] = useState(false);
  const [result, setResult] = useState(null); // { ok, text } from the last resend

  const resend = async () => {
    setBusy(true);
    setResult(null);
    try {
      setResult({ ok: true, text: await onResend(link.id) });
    } catch (err) {
      setResult({ ok: false, text: err.message });
    } finally {
      setBusy(false);
    }
  };

  return (
    <li className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2 border-b border-[var(--line)] px-4 py-3 last:border-b-0">
      <div className="min-w-0">
        <p className="m-0 break-words text-[15px] font-bold">{link.email}</p>
        <p className="m-0 text-[13px] text-[var(--muted)]">{[link.subjects.join(', ') || 'All subjects', ...timing(link)].join(' · ')}</p>
        {result && (
          <p role={result.ok ? 'status' : 'alert'} className={`m-0 mt-1 text-[13px] font-semibold ${result.ok ? 'text-[var(--ok-ink)]' : 'text-[var(--danger)]'}`}>{result.text}</p>
        )}
      </div>
      <div className="flex items-center gap-3">
        <LinkStatus status={link.status} />
        {canResend && RESENDABLE.includes(link.status) && (
          <button type="button" className={`${secondaryButton} h-10`} onClick={resend} disabled={busy} aria-label={`Resend the invite to ${link.email}`}>
            {busy ? 'Sending…' : 'Resend'}
          </button>
        )}
      </div>
    </li>
  );
};

/**
 * The tutor's links that aren't active: invites waiting for an answer, and
 * ended ones. `canResend` is false while the tutor's invites are paused.
 * `onResend(id)` resolves to a message to show, or rejects with one.
 */
const InviteList = ({ links, canResend, onResend }) => (
  <section aria-labelledby="invites-heading" className="flex flex-col gap-2.5">
    <h3 id="invites-heading" className="m-0 text-[17px] font-bold">Invites</h3>
    <ul className="m-0 list-none rounded-[18px] border border-[var(--line)] bg-[var(--surface)] p-0">
      {links.map((l) => <InviteRow key={l.id} link={l} canResend={canResend} onResend={onResend} />)}
    </ul>
  </section>
);

const linkShape = PropTypes.shape({
  id: PropTypes.string.isRequired,
  status: PropTypes.string.isRequired,
  email: PropTypes.string.isRequired,
  subjects: PropTypes.arrayOf(PropTypes.string).isRequired, // empty means all
  sentAt: PropTypes.string.isRequired, // the latest send
  expiresAt: PropTypes.string, // only while invited
  reinviteBlockedUntil: PropTypes.string, // only after a decline; may be past
});

InviteRow.propTypes = { link: linkShape.isRequired, canResend: PropTypes.bool.isRequired, onResend: PropTypes.func.isRequired };
InviteList.propTypes = { links: PropTypes.arrayOf(linkShape).isRequired, canResend: PropTypes.bool.isRequired, onResend: PropTypes.func.isRequired };

export default InviteList;
