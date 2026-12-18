import { useState } from 'react';

/** Submit handling: busy state and the error from a rejected onSubmit. */
export const useSubmit = (onSubmit) => {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const run = async (e, payload) => {
    e.preventDefault();
    setError('');
    setBusy(true);
    try {
      await onSubmit(payload);
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  };
  return { busy, error, setError, run };
};
