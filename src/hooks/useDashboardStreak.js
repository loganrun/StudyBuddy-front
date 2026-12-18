import { useEffect, useState } from 'react';
import { useSelector } from 'react-redux';
import axios from 'axios';

const updateActivities = import.meta.env.VITE_UPDATE_ACTIVITIES;
const DAY = 1000 * 60 * 60 * 24;

/**
 * Keeps a study streak up to date and saves it to the backend.
 *
 * Same rules as the old streak counters: once per day, a visit counts as
 * study activity. A day after the last study day, or within a 3-day grace
 * period, extends the streak; a longer gap restarts it at 1. Nothing
 * happens if there is no last study date yet or it is already today.
 *
 * - path: 'user/<id>' or 'notebook/<id>' under VITE_UPDATE_ACTIVITIES.
 * - delay: ms to wait after mount before counting the visit.
 * - listen: also count a 'studyActivityDetected' window event.
 */
export function useStudyStreak({ path, current = 0, longest = 0, lastStudyDate = null, delay = 3000, listen = false }) {
  const token = useSelector((state) => state.auth.user?.token);
  const [streak, setStreak] = useState({ current: current || 0, longest: longest || 0, lastStudyDate });

  useEffect(() => {
    setStreak({ current: current || 0, longest: longest || 0, lastStudyDate });
  }, [current, longest, lastStudyDate]);

  useEffect(() => {
    if (!path || !streak.lastStudyDate) return;
    const today = new Date().toDateString();
    if (new Date(streak.lastStudyDate).toDateString() === today) return;

    let done = false;
    const update = async () => {
      if (done) return;
      done = true;
      if (!updateActivities) {
        console.error('Cannot update streak: VITE_UPDATE_ACTIVITIES is not set');
        return;
      }
      const yesterday = new Date(Date.now() - DAY).toDateString();
      const lastStudy = new Date(streak.lastStudyDate);
      const gap = Math.floor((Date.now() - lastStudy) / DAY);

      let next = streak.current;
      if (lastStudy.toDateString() === yesterday || streak.current === 0 || gap <= 3) next += 1;
      else next = 1;
      const best = Math.max(next, streak.longest);

      setStreak({ current: next, longest: best, lastStudyDate: today });
      try {
        await axios.put(
          `${updateActivities}/${path}`,
          { current: next, longest: best, lastStudyDate: today },
          { headers: token ? { 'x-auth-token': token } : {} }
        );
      } catch (error) {
        console.error('Error updating streak:', error.response?.data || error.message);
      }
    };

    const timer = setTimeout(update, delay);
    if (listen) window.addEventListener('studyActivityDetected', update);
    return () => {
      clearTimeout(timer);
      if (listen) window.removeEventListener('studyActivityDetected', update);
    };
  }, [path, streak, delay, listen, token]);

  return streak;
}

/** The student's overall streak, counted after 3 seconds on the dashboard. */
export function useDashboardStreak({ userId, current, longest, lastStudyDate }) {
  return useStudyStreak({ path: userId ? `user/${userId}` : null, current, longest, lastStudyDate, delay: 3000 });
}

/** A notebook's streak, counted after 5 seconds on its study page or when Tyson answers. */
export function useNotebookStreak({ notebookId, current, longest, lastStudyDate }) {
  return useStudyStreak({
    path: notebookId ? `notebook/${notebookId}` : null,
    current, longest, lastStudyDate, delay: 5000, listen: true,
  });
}
