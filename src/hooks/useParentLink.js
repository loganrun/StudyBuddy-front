import { useCallback, useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { apiClient, errorMessage } from '../api/client';
import { INCOMPLETE_LINK } from '../utils/parentLink';

/**
 * A parent's emailed link: /page?token=…, without a login. Loads what it is
 * about from `/parent/<path>/<token>`, which changes nothing. `send` posts the
 * parent's answer, so call it only when they press a button: mail scanners
 * open links too.
 */
export const useParentLink = (path) => {
  const [params] = useSearchParams();
  const token = params.get('token') || '';
  const [request, setRequest] = useState(null); // what the link is about, once loaded
  const [linkError, setLinkError] = useState(null); // { code, message }: the link can't be used
  const [sendError, setSendError] = useState(''); // trying again may help
  const [sending, setSending] = useState(false);

  const load = useCallback(async () => {
    setLinkError(null);
    if (!token) {
      setLinkError(INCOMPLETE_LINK);
      return;
    }
    try {
      const { data } = await apiClient().get(`/parent/${path}/${encodeURIComponent(token)}`);
      setRequest(data);
    } catch (err) {
      setLinkError({ code: err.response?.data?.code, message: errorMessage(err, 'Couldn’t load this request.') });
    }
  }, [path, token]);

  useEffect(() => { load(); }, [load]);

  /** Resolves to the response, or null if it failed (then an error is set). */
  const send = async (body) => {
    setSending(true);
    setSendError('');
    try {
      const { data } = await apiClient().post(`/parent/${path}`, { token, ...body });
      return data;
    } catch (err) {
      const code = err.response?.data?.code;
      const message = errorMessage(err, 'Something went wrong. Please try again.');
      if (code) setLinkError({ code, message });
      else setSendError(message);
      return null;
    } finally {
      setSending(false);
    }
  };

  return { params, request, linkError, load, send, sending, sendError };
};
