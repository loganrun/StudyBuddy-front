import { useState } from 'react';
import PropTypes from 'prop-types';
import { shortDate } from '../utils/dates';

const KEY = 'dismissedEndedTeachers'; // link IDs, kept in this browser only

const readDismissed = () => {
  try {
    const ids = JSON.parse(localStorage.getItem(KEY));
    return Array.isArray(ids) ? ids : [];
  } catch {
    return []; // storage is blocked or damaged: show the notices again
  }
};

/**
 * Tells the student that their organization ended a connection. `ended` comes
 * from GET /teachers, which lists them for 30 days. Renders nothing when there
 * are none left to show.
 */
const EndedTeachers = ({ ended }) => {
  const [dismissed, setDismissed] = useState(readDismissed);
  const shown = ended.filter((e) => !dismissed.includes(e.id));

  const dismiss = (id) => {
    // Only those the server still lists, so the stored list stays short.
    const next = [...dismissed.filter((d) => ended.some((e) => e.id === d)), id];
    setDismissed(next);
    try {
      localStorage.setItem(KEY, JSON.stringify(next));
    } catch {
      /* dismissed until the page is loaded again */
    }
  };

  if (!shown.length) return null;

  return (
    <section aria-label="Teachers no longer connected" className="flex flex-col gap-3">
      {shown.map((e) => (
        <div key={e.id} className="flex flex-wrap items-center justify-between gap-3 rounded-[18px] bg-[var(--accent-soft)] px-5 py-4 text-left text-[15px] text-[var(--accent-ink)]">
          <p className="m-0 min-w-0 flex-[1_1_260px] break-words">
            <strong>{e.tutor.name} is no longer your teacher through {e.organization.name}.</strong>{' '}
            They stopped seeing your activity on {shortDate(e.endedAt)}. Your notebooks are still yours.
          </p>
          <button type="button" className="h-10 px-2 font-semibold" onClick={() => dismiss(e.id)} aria-label={`Dismiss the notice about ${e.tutor.name}`}>Dismiss</button>
        </div>
      ))}
    </section>
  );
};

EndedTeachers.propTypes = {
  ended: PropTypes.arrayOf(PropTypes.shape({
    id: PropTypes.string.isRequired,
    tutor: PropTypes.shape({ name: PropTypes.string.isRequired }).isRequired,
    organization: PropTypes.shape({ name: PropTypes.string.isRequired }).isRequired,
    endedAt: PropTypes.string.isRequired,
  })).isRequired,
};

export default EndedTeachers;
