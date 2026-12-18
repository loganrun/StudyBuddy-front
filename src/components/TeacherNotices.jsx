import { useCallback, useEffect, useState } from 'react';
import PropTypes from 'prop-types';
import { useSelector } from 'react-redux';
import { Link } from 'react-router-dom';
import { apiClient } from '../api/client';
import { useOnReturn } from '../hooks/useOnReturn';
import EndedTeachers from './EndedTeachers';
import { solidButton } from './tutor/Modal';

/**
 * News about the student's teachers, outside "My teachers": connections their
 * organization ended, and teachers asking for more subjects. A locked student
 * can't answer those, so `endedOnly` leaves them out.
 */
const TeacherNotices = ({ endedOnly = false }) => {
  const token = useSelector((state) => state.auth.user?.token);
  const [ended, setEnded] = useState([]);
  const [asking, setAsking] = useState([]); // names of teachers asking for more

  const load = useCallback(async () => {
    try {
      const { data } = await apiClient(token).get('/teachers');
      setEnded(data.ended || []);
      setAsking(data.teachers.filter((t) => t.pendingSubjects.length).map((t) => t.tutor.name));
    } catch {
      /* only a reminder: "My teachers" shows the same, and any error */
    }
  }, [token]);

  useEffect(() => { load(); }, [load]);
  useOnReturn(load);

  return (
    <>
      <EndedTeachers ended={ended} />
      {!endedOnly && asking.length > 0 && (
        <section aria-label="Subject requests" className="flex flex-wrap items-center justify-between gap-3 rounded-[18px] bg-[var(--accent-soft)] px-5 py-4 text-[var(--accent-ink)]">
          <p className="m-0 text-[15px] font-semibold">
            {asking.length === 1 ? `${asking[0]} is asking to see more of your notebooks.` : `${asking.length} teachers are asking to see more of your notebooks.`}
          </p>
          <Link to="/teachers" className={`${solidButton} no-underline`}>Review</Link>
        </section>
      )}
    </>
  );
};

TeacherNotices.propTypes = { endedOnly: PropTypes.bool };

export default TeacherNotices;
