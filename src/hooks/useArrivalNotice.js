import { useEffect, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';

/**
 * A message passed to this page by navigate(…, { state: { notice } }), such
 * as "You joined …" from the /join page. It's then cleared from the history
 * entry, so reloading the page or coming back to it doesn't show it again.
 */
export function useArrivalNotice() {
  const { state, pathname, search } = useLocation();
  const navigate = useNavigate();
  const [notice] = useState(state?.notice || '');
  useEffect(() => {
    if (state?.notice) navigate(`${pathname}${search}`, { replace: true, state: null });
  }, [state, pathname, search, navigate]);
  return notice;
}
