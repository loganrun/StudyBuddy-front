import { useCallback, useEffect, useState } from 'react';
import { apiClient, errorMessage } from '../api/client';

/** The server's fixed subject list, in display order, for subject pickers. */
export function useSubjects() {
  const [subjects, setSubjects] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const load = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const { data } = await apiClient().get('/subjects');
      setSubjects(data.subjects);
    } catch (err) {
      setError(errorMessage(err, 'Couldn’t load the subjects.'));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { load(); }, [load]);

  return { subjects, loading, error, retry: load };
}
