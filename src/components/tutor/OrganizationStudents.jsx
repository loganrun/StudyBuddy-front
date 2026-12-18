import { useMemo, useState } from 'react';
import PropTypes from 'prop-types';
import { Search } from 'lucide-react';
import { shortDate } from '../../utils/dates';
import { statusLabel } from '../../utils/linkStatus';
import LinkStatus from './LinkStatus';
import { secondaryButton } from './Modal';

const PAGE = 50; // a class list can hold 1000 students
const ENDED = ['declined', 'revoked']; // nothing left to remove
const selectClass = 'h-11 max-w-full rounded-xl border border-[var(--line)] bg-[var(--surface)] text-[15px] text-[var(--ink)]';
const rowButton = 'h-10 px-2 text-sm font-semibold';

/**
 * The students an organization gave to its teachers, with each link's status.
 * One with two teachers is listed twice. Calls `onMove(student)` and
 * `onRemove(student)`.
 */
const OrganizationStudents = ({ students, onMove, onRemove }) => {
  const [query, setQuery] = useState('');
  const [teacherId, setTeacherId] = useState('');
  const [status, setStatus] = useState('');
  const [limit, setLimit] = useState(PAGE);

  // From the students, so that teachers who left can be chosen too.
  const teachers = useMemo(
    () => [...new Map(students.map((s) => [s.teacher.id, s.teacher])).values()].sort((a, b) => a.name.localeCompare(b.name)),
    [students],
  );
  const statuses = useMemo(() => [...new Set(students.map((s) => s.status))], [students]);

  const needle = query.trim().toLowerCase();
  const found = students.filter((s) =>
    (!teacherId || s.teacher.id === teacherId)
    && (!status || s.status === status)
    && (!needle || `${s.name} ${s.email}`.toLowerCase().includes(needle)));

  const filter = (set) => (e) => {
    set(e.target.value);
    setLimit(PAGE);
  };

  if (!students.length) {
    return <p className="m-0 rounded-[18px] border border-dashed border-[var(--line)] p-6 text-[var(--muted)]">No students yet. Add one, or upload a class list.</p>;
  }

  return (
    <div className="flex flex-col gap-3">
      <div className="flex flex-wrap gap-2.5">
        <label htmlFor="org-student-search" className="flex h-11 w-60 max-w-full items-center gap-2 rounded-xl border border-[var(--line)] bg-[var(--surface)] px-3.5 text-[var(--muted)]">
          <Search className="h-[18px] w-[18px] flex-none" aria-hidden="true" />
          <input id="org-student-search" type="search" placeholder="Search students" aria-label="Search students" value={query} onChange={filter(setQuery)} className="min-w-0 flex-1 border-0 bg-transparent p-0 text-base text-[var(--ink)] placeholder:text-[var(--muted)] focus:ring-0" />
        </label>
        <select aria-label="Filter by teacher" className={selectClass} value={teacherId} onChange={filter(setTeacherId)}>
          <option value="">All teachers</option>
          {teachers.map((t) => <option key={t.id} value={t.id}>{t.name}</option>)}
        </select>
        <select aria-label="Filter by status" className={selectClass} value={status} onChange={filter(setStatus)}>
          <option value="">Any status</option>
          {statuses.map((s) => <option key={s} value={s}>{statusLabel(s)}</option>)}
        </select>
      </div>

      {found.length === 0 ? (
        <p className="m-0 text-[15px] text-[var(--muted)]">No students match.</p>
      ) : (
        <ul aria-label="Students" className="m-0 list-none rounded-[18px] border border-[var(--line)] bg-[var(--surface)] p-0">
          {found.slice(0, limit).map((s) => (
            <li key={s.id} className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2 border-b border-[var(--line)] px-4 py-3 last:border-b-0">
              <div className="min-w-0 flex-[1_1_280px]">
                <p className="m-0 break-words text-[15px] font-bold">{s.name}</p>
                <p className="m-0 break-words text-[13px] text-[var(--muted)]">{s.email}</p>
                <p className="m-0 break-words text-[13px] text-[var(--muted)]">
                  With <strong className="text-[var(--ink)]">{s.teacher.name}</strong> · {s.subjects.join(', ') || 'All subjects'}
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <span className="text-[13px] text-[var(--muted)]">Since {shortDate(s.since)}</span>
                <LinkStatus status={s.status} />
                <button type="button" className={`${rowButton} text-[var(--accent-ink)]`} onClick={() => onMove(s)} aria-label={`Move ${s.name} from ${s.teacher.name}`}>Move</button>
                {!ENDED.includes(s.status) && (
                  <button type="button" className={`${rowButton} text-[var(--danger)]`} onClick={() => onRemove(s)} aria-label={`Remove ${s.name} from ${s.teacher.name}`}>Remove</button>
                )}
              </div>
            </li>
          ))}
        </ul>
      )}
      {found.length > limit && (
        <button type="button" className={`${secondaryButton} self-start`} onClick={() => setLimit(limit + PAGE)}>
          Show more ({found.length - limit} left)
        </button>
      )}
    </div>
  );
};

OrganizationStudents.propTypes = {
  students: PropTypes.arrayOf(PropTypes.shape({
    id: PropTypes.string.isRequired,
    status: PropTypes.string.isRequired,
    name: PropTypes.string.isRequired,
    email: PropTypes.string.isRequired,
    teacher: PropTypes.shape({ id: PropTypes.string.isRequired, name: PropTypes.string.isRequired }).isRequired,
    subjects: PropTypes.arrayOf(PropTypes.string).isRequired, // empty means all
    since: PropTypes.string.isRequired, // when it got this status
  })).isRequired,
  onMove: PropTypes.func.isRequired,
  onRemove: PropTypes.func.isRequired,
};

export default OrganizationStudents;
