import { useState } from 'react';
import PropTypes from 'prop-types';
import { daysAgo, describeDays, shortDate } from '../../utils/dates';
import LinkStatus from './LinkStatus';
import { secondaryButton } from './Modal';

const SENDABLE = ['assigned', 'invited', 'expired'];

// In UTC, like the date in the server's own message about the block.
const blockDate = (value) =>
  new Date(value).toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric', timeZone: 'UTC' });

// What the tutor needs to know about timing, depending on the status. Assigned
// students haven't been sent an invite yet.
const timing = ({ status, paused, sentAt, expiresAt, reinviteBlockedUntil }) => {
  if (paused) return ['Their account is locked. You’ll see them again once a parent approves it'];
  const parts = sentAt ? [`Sent ${describeDays(daysAgo(sentAt)).toLowerCase()}`] : [];
  if (status === 'invited' && expiresAt) parts.push(`Expires ${shortDate(expiresAt)}`);
  if (status === 'awaiting_parent' && expiresAt) parts.push(`The student accepted. Their parent can answer until ${shortDate(expiresAt)}`);
  if (reinviteBlockedUntil && new Date(reinviteBlockedUntil) > new Date()) {
    parts.push(`You can invite them again after ${blockDate(reinviteBlockedUntil)}`);
  }
  return parts;
};

const InviteRow = ({ link, canSend, onSend }) => {
  const [busy, setBusy] = useState(false);
  const [result, setResult] = useState(null); // { ok, text } from the last send
  const first = link.status === 'assigned'; // never sent before
  const name = link.listedName || link.email;

  const send = async () => {
    setBusy(true);
    setResult(null);
    try {
      setResult({ ok: true, text: await onSend(link.id, first ? 'send' : 'resend') });
    } catch (err) {
      setResult({ ok: false, text: err.message });
    } finally {
      setBusy(false);
    }
  };

  return (
    <li className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2 border-b border-[var(--line)] px-4 py-3 last:border-b-0">
      <div className="min-w-0">
        <p className="m-0 break-words text-[15px] font-bold">{name}</p>
        <p className="m-0 break-words text-[13px] text-[var(--muted)]">{[link.listedName && link.email, link.organization?.name, link.subjects.join(', ') || 'All subjects', ...timing(link)].filter(Boolean).join(' · ')}</p>
        {result && (
          <p role={result.ok ? 'status' : 'alert'} className={`m-0 mt-1 text-[13px] font-semibold ${result.ok ? 'text-[var(--ok-ink)]' : 'text-[var(--danger)]'}`}>{result.text}</p>
        )}
      </div>
      <div className="flex items-center gap-3">
        <LinkStatus status={link.paused ? 'paused' : link.status} />
        {canSend && SENDABLE.includes(link.status) && (
          <button type="button" className={`${secondaryButton} h-10`} onClick={send} disabled={busy} aria-label={`${first ? 'Send' : 'Resend'} the invite to ${name}`}>
            {busy ? 'Sending…' : first ? 'Send invite' : 'Resend'}
          </button>
        )}
      </div>
    </li>
  );
};

/**
 * The tutor's links that aren't in use: students their organization gave them,
 * invites waiting for an answer or a parent, paused ones, and ended ones. `canSend` is false while the
 * tutor's invites are paused. `onSend(id, 'send' | 'resend')` resolves to a
 * message to show, or rejects with one.
 */
const InviteList = ({ links, canSend, onSend }) => (
  <section aria-labelledby="invites-heading" className="flex flex-col gap-2.5">
    <h3 id="invites-heading" className="m-0 text-[17px] font-bold">Invites</h3>
    {canSend && links.some((l) => l.status === 'assigned') && (
      <p className="m-0 text-[15px] text-[var(--muted)]">Your organization gave you students who aren’t invited yet. Send each one an invite to connect.</p>
    )}
    <ul className="m-0 list-none rounded-[18px] border border-[var(--line)] bg-[var(--surface)] p-0">
      {links.map((l) => <InviteRow key={l.id} link={l} canSend={canSend} onSend={onSend} />)}
    </ul>
  </section>
);

const linkShape = PropTypes.shape({
  id: PropTypes.string.isRequired,
  status: PropTypes.string.isRequired,
  email: PropTypes.string.isRequired,
  subjects: PropTypes.arrayOf(PropTypes.string).isRequired, // empty means all
  organization: PropTypes.shape({ name: PropTypes.string.isRequired }), // null for the tutor's own students
  listedName: PropTypes.string, // from the organization's class list
  sentAt: PropTypes.string, // the latest send; null if not sent yet
  expiresAt: PropTypes.string, // only while invited or waiting for a parent
  paused: PropTypes.bool, // active, but the student's account is locked
  reinviteBlockedUntil: PropTypes.string, // only after a decline; may be past
});

InviteRow.propTypes = { link: linkShape.isRequired, canSend: PropTypes.bool.isRequired, onSend: PropTypes.func.isRequired };
InviteList.propTypes = { links: PropTypes.arrayOf(linkShape).isRequired, canSend: PropTypes.bool.isRequired, onSend: PropTypes.func.isRequired };

export default InviteList;
