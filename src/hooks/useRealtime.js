import { useEffect, useRef } from 'react';
import io from 'socket.io-client';
import { socketOrigin } from '../api/client';

/**
 * Live updates from the backend. Connects with the login token so the server
 * can put this client in its private room, then calls `handlers[event](data)`
 * for each event it receives. Handlers can change between renders.
 */
export function useRealtime(token, handlers) {
  const handlersRef = useRef(handlers);
  handlersRef.current = handlers;

  useEffect(() => {
    const origin = socketOrigin();
    if (!token || !origin) return undefined;

    const socket = io(origin);
    socket.on('connect', () => socket.emit('identify', { token }));
    Object.keys(handlersRef.current).forEach((event) => {
      socket.on(event, (data) => handlersRef.current[event]?.(data));
    });
    return () => socket.disconnect();
  }, [token]);
}
