import { useCallback, useEffect, useState } from 'react';
import { useSelector } from 'react-redux';
import { Link } from 'react-router-dom';
import { apiClient } from '../api/client';
import { useOnReturn } from '../hooks/useOnReturn';
import { solidButton } from './tutor/Modal';

/** Tells the student on their dashboard that teachers are asking for more subjects. */
const SubjectRequestNotice = () => {
  const token = useSelector((state) => state.auth.user?.token);
  const [names, setNames] = useState([]);

  const load = useCallback(async () => {
    try {
      const { data } = await apiClient(token).get('/teachers');
      setNames(data.teachers.filter((t) => t.pendingSubjects.length).map((t) => t.tutor.name));
    } catch {
      /* only a reminder: "My teachers" shows the requests and any error */
    }
  }, [token]);

  useEffect(() => { load(); }, [load]);
  useOnReturn(load);

  if (!names.length) return null;

  return (
    <section aria-label="Subject requests" className="flex flex-wrap items-center justify-between gap-3 rounded-[18px] bg-[var(--accent-soft)] px-5 py-4 text-[var(--accent-ink)]">
      <p className="m-0 text-[15px] font-semibold">
        {names.length === 1 ? `${names[0]} is asking to see more of your notebooks.` : `${names.length} teachers are asking to see more of your notebooks.`}
      </p>
      <Link to="/teachers" className={`${solidButton} no-underline`}>Review</Link>
    </section>
  );
};

export default SubjectRequestNotice;
