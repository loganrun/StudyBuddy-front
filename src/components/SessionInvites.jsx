import { Video } from 'lucide-react';
import { sessionTime } from '../utils/dates';

/** Cards for a student's tutoring session invites, with Join buttons. */
const SessionInvites = ({ invites, joining, onJoin }) => (
  <ul className="m-0 grid list-none gap-4 p-0 [grid-template-columns:repeat(auto-fill,minmax(280px,1fr))]">
    {invites.map((s) => {
      const isLive = s.status === 'live';
      return (
        <li
          key={s.id}
          className={`flex flex-col gap-3 rounded-[18px] border bg-[var(--surface)] p-[18px] ${isLive ? 'border-[var(--accent)]' : 'border-[var(--line)]'}`}
        >
          <span
            className={`inline-flex h-[26px] items-center self-start rounded-full px-2.5 text-[13px] font-semibold ${
              isLive ? 'bg-[var(--ok-soft)] text-[var(--ok-ink)]' : 'bg-[var(--accent-soft)] text-[var(--accent-ink)]'
            }`}
          >
            {isLive ? 'Live now' : sessionTime(s.startsAt)}
          </span>
          <div>
            <h3 className="m-0 text-[17px] font-bold leading-snug">{s.title}</h3>
            <p className="m-0 mt-0.5 text-sm text-[var(--muted)]">With {s.tutorName}</p>
          </div>
          {isLive ? (
            <button
              type="button"
              onClick={() => onJoin(s.id)}
              disabled={joining === s.id}
              className="mt-auto inline-flex h-11 items-center justify-center gap-2 rounded-xl bg-[var(--accent)] px-4 text-[15px] font-semibold text-white transition-colors hover:bg-[var(--accent-hover)] disabled:opacity-60"
            >
              <Video className="h-[18px] w-[18px]" aria-hidden="true" />
              {joining === s.id ? 'Joining…' : 'Join session'}
            </button>
          ) : (
            <p className="m-0 mt-auto text-sm text-[var(--muted)]">You can join when your tutor starts it.</p>
          )}
        </li>
      );
    })}
  </ul>
);

export default SessionInvites;
