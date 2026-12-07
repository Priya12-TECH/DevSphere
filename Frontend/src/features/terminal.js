import { io } from 'socket.io-client';

export const getTerminalUrl = () => {
  return import.meta.env.VITE_TERMINAL_URL || 'http://localhost:8005';
};

/**
 * Creates and configures a Socket.IO connection for the terminal service.
 * @param {Object} options Socket.IO client options
 * @returns {Socket}
 */
export const createTerminalSocket = (options = {}) => {
  const url = getTerminalUrl();
  return io(url, {
    transports: ['websocket', 'polling'],
    reconnection: true,
    reconnectionAttempts: 10,
    reconnectionDelay: 1500,
    autoConnect: false,
    ...options,
  });
};

/**
 * Performs a health check against the terminal service.
 */
export const checkTerminalHealth = async () => {
  try {
    const url = getTerminalUrl();
    const res = await fetch(`${url}/health`, { method: 'GET' });
    if (!res.ok) {
      return { success: false, status: res.status };
    }
    const data = await res.json();
    return { success: true, ...data };
  } catch (error) {
    return { success: false, error: error.message };
  }
};

/**
 * Triggers a file sync between the terminal disk workspace and the File Service.
 */
export const triggerTerminalSync = async (projectId, userId) => {
  try {
    const url = getTerminalUrl();
    const res = await fetch(`${url}/sync/${projectId}`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-user-id': String(userId),
      },
    });
    return await res.json();
  } catch (error) {
    return { success: false, error: error.message };
  }
};


