import { useCallback, useEffect, useState } from 'react';
import { useSelector } from 'react-redux';
import { apiClient, errorMessage } from '../api/client';
import { useOnReturn } from './useOnReturn';

/** The logged-in tutor's organizations, and invites to join one. */
export function useOrganizations() {
  const token = useSelector((state) => state.tutorauth.tutor?.token);
  const [{ organizations, invites }, setData] = useState({ organizations: [], invites: [] });
  const [error, setError] = useState('');

  const reload = useCallback(async () => {
    try {
      const { data } = await apiClient(token).get('/organizations');
      setData(data);
      setError('');
    } catch (err) {
      setError(errorMessage(err, 'Couldn’t load your organizations.'));
    }
  }, [token]);

  useEffect(() => { reload(); }, [reload]);
  useOnReturn(reload);

  return { organizations, invites, error, reload };
}
