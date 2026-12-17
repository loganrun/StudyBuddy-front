import { useCallback, useEffect, useMemo, useState } from 'react';
import { useSelector } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import { apiClient, errorMessage } from '../api/client';
import { useRealtime } from './useRealtime';

const byStart = (a, b) => new Date(a.startsAt) - new Date(b.startsAt);

/**
 * The logged-in student's live and upcoming tutoring sessions, kept current
 * through socket updates. `join(id)` records attendance and opens the room.
 */
export function useSessionInvites() {
  const navigate = useNavigate();
  const auth = useSelector((state) => state.auth.user);
  const user = auth?.payload?.user;
  const token = auth?.token;
  const api = useMemo(() => apiClient(token), [token]);

  const [invites, setInvites] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [joining, setJoining] = useState(null);

  const refresh = useCallback(async () => {
    try {
      const { data } = await api.get('/sessions/mine');
      setInvites(data.sort(byStart));
      setError('');
    } catch (err) {
      setError(errorMessage(err, 'Couldn’t load your tutoring sessions.'));
    } finally {
      setLoading(false);
    }
  }, [api]);

  useEffect(() => {
    if (token) refresh();
    else setLoading(false);
  }, [token, refresh]);

  useRealtime(token, {
    'session:invite': (s) => setInvites((list) => [...list.filter((x) => x.id !== s.id), s].sort(byStart)),
    'session:updated': (s) =>
      setInvites((list) =>
        s.status === 'live' || s.status === 'scheduled'
          ? list.map((x) => (x.id === s.id ? { ...x, ...s } : x))
          : list.filter((x) => x.id !== s.id),
      ),
  });

  const join = async (id) => {
    setJoining(id);
    setError('');
    try {
      const { data } = await api.post(`/sessions/${id}/join`);
      navigate(`/tutoring/${data.documentId}/${data.roomId}/${user.id}/student`);
    } catch (err) {
      setError(errorMessage(err, 'Couldn’t join the session.'));
      setJoining(null);
      refresh();
    }
  };

  return { invites, loading, error, joining, join };
}
