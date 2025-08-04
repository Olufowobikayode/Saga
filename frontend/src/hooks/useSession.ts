'use client';

import { useState, useEffect } from 'react';

const SESSION_STORAGE_KEY = 'saga_session_id';
const API_BASE_URL = process.env.NEXT_PUBLIC_SAGA_API_URL;

interface SessionHook {
  sessionId: string | null;
  isLoading: boolean;
}

interface SessionResponse {
  _id: string;
}

/**
 * A custom hook to manage the anonymous user session ID.
 * It checks localStorage for an existing ID, and if not found,
 * fetches a new one from the backend and persists it.
 */
export const useSession = (): SessionHook => {
  const [sessionId, setSessionId] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(true);

  useEffect(() => {
    const initializeSession = async () => {
      try {
        if (typeof window === 'undefined') {
          return;
        }

        const storedSessionId = localStorage.getItem(SESSION_STORAGE_KEY);
        if (storedSessionId) {
          setSessionId(storedSessionId);
        } else {
          if (!API_BASE_URL) {
            throw new Error('API_BASE_URL is not configured');
          }
          
          const response = await fetch(`${API_BASE_URL}/session/create`, {
            method: 'POST',
          });

          if (!response.ok) {
            throw new Error(`HTTP error! status: ${response.status}`);
          }

          let data: SessionResponse;
          try {
            data = await response.json();
          } catch (parseError) {
            throw new Error('Invalid JSON response from server');
          }
          
          const newSessionId = data._id;

          if (newSessionId && typeof newSessionId === 'string' && newSessionId.trim().length > 0) {
            localStorage.setItem(SESSION_STORAGE_KEY, newSessionId);
            setSessionId(newSessionId);
          } else {
            throw new Error('Failed to create a new session.');
          }
        }
      } catch (error) {
        console.error('Session initialization failed:', error);
        setSessionId(null);
      } finally {
        setIsLoading(false);
      }
    };

    initializeSession();
  }, []);

  return { sessionId, isLoading };
};

import { useState, useEffect } from 'react';

const SESSION_STORAGE_KEY = 'saga_session_id';
const API_BASE_URL = process.env.NEXT_PUBLIC_SAGA_API_URL;

interface SessionHook {
  sessionId: string | null;
  isLoading: boolean;
}

interface SessionResponse {
  _id: string;
}

/**
 * A custom hook to manage the anonymous user session ID.
 * It checks localStorage for an existing ID, and if not found,
 * fetches a new one from the backend and persists it.
 */
export const useSession = (): SessionHook => {
  const [sessionId, setSessionId] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  useEffect(() => {
    let isCancelled = false;
    
    const initializeSession = async () => {
      try {
        if (typeof window === 'undefined') {
          return;
        }

        const storedSessionId = localStorage.getItem(SESSION_STORAGE_KEY);
        if (storedSessionId) {
          if (!isCancelled) {
            setSessionId(storedSessionId);
          }
        } else {
          if (!API_BASE_URL) {
            throw new Error('API_BASE_URL is not configured');
          }
          
          const controller = new AbortController();
          const response = await fetch(`${API_BASE_URL}/session/create`, {
            method: 'POST',
            signal: controller.signal,
          });

          if (!response.ok) {
            throw new Error(`HTTP error! status: ${response.status}`);
          }

          let data: SessionResponse;
          try {
            data = await response.json();
          } catch (parseError) {
            throw new Error('Invalid JSON response from server');
          }
          
          const newSessionId = data._id;

          if (newSessionId && typeof newSessionId === 'string' && newSessionId.trim().length > 0) {
            if (!isCancelled) {
              localStorage.setItem(SESSION_STORAGE_KEY, newSessionId);
              setSessionId(newSessionId);
            }
          } else {
            throw new Error('Failed to create a new session.');
          }
        }
      } catch (error) {
        if (!isCancelled) {
          console.error('Session initialization failed:', error);
          setSessionId(null);
        }
      } finally {
        if (!isCancelled) {
          setIsLoading(false);
        }
      }
    };

    initializeSession();
    
    return () => {
      isCancelled = true;
    };
  }, []);
  useEffect(() => {
    const initializeSession = async () => {
      try {
        if (typeof window === 'undefined') {
          return;
        }

        const storedSessionId = localStorage.getItem(SESSION_STORAGE_KEY);
        let storedSessionId: string | null = null;
        try {
          storedSessionId = localStorage.getItem(SESSION_STORAGE_KEY);
        } catch (storageError) {
          console.warn('localStorage access failed:', storageError);
        }
          setSessionId(storedSessionId);
        } else {
          if (!API_BASE_URL) {
            throw new Error('API_BASE_URL is not configured');
          }
          
          const response = await fetch(`${API_BASE_URL}/session/create`, {
            method: 'POST',
          });

          if (!response.ok) {
            throw new Error(`HTTP error! status: ${response.status}`);
          }

          let data: SessionResponse;
          try {
            data = await response.json();
          } catch (parseError) {
            throw new Error('Invalid JSON response from server');
          }
          try {
            localStorage.setItem(SESSION_STORAGE_KEY, newSessionId);
          } catch (storageError) {
            console.warn('Failed to store session ID in localStorage:', storageError);
          }
          const newSessionId = data._id;

          if (newSessionId && typeof newSessionId === 'string' && newSessionId.trim().length > 0) {
            localStorage.setItem(SESSION_STORAGE_KEY, newSessionId);
            setSessionId(newSessionId);
          } else {
            throw new Error('Failed to create a new session.');
          }
        }
      } catch (error) {
        console.error('Session initialization failed:', error);
        setSessionId(null);
      } finally {
        setIsLoading(false);
      }
    };

    initializeSession();
  }, []);

  return { sessionId, isLoading };
};

import { useState, useEffect } from 'react';

const SESSION_STORAGE_KEY = 'saga_session_id';
const API_BASE_URL = process.env.NEXT_PUBLIC_SAGA_API_URL;

interface SessionHook {
  sessionId: string | null;
  isLoading: boolean;
}

/**
 * A custom hook to manage the anonymous user session ID.
 * It checks localStorage for an existing ID, and if not found,
 * fetches a new one from the backend and persists it.
 */
export const useSession = (): SessionHook => {
  const [sessionId, setSessionId] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(true);

  useEffect(() => {
    const initializeSession = async () => {
      try {
        if (typeof window === 'undefined') {
          return;
        }

        const storedSessionId = localStorage.getItem(SESSION_STORAGE_KEY);
        if (storedSessionId) {
          setSessionId(storedSessionId);
        } else {
          if (!API_BASE_URL) {
            throw new Error('API_BASE_URL is not configured');
          }
          
          const response = await fetch(`${API_BASE_URL}/session/create`, {
            method: 'POST',
          });

          if (!response.ok) {
            throw new Error(`HTTP error! status: ${response.status}`);
          }

          let data;
          try {
            data = await response.json();
          } catch (parseError) {
            throw new Error('Invalid JSON response from server');
          }
          
          const newSessionId = data._id;

          if (newSessionId && typeof newSessionId === 'string' && newSessionId.trim().length > 0) {
            localStorage.setItem(SESSION_STORAGE_KEY, newSessionId);
            setSessionId(newSessionId);
          } else {
            throw new Error('Failed to create a new session.');
          }
        }
      } catch (error) {
        console.error('Session initialization failed:', error);
        setSessionId(null);
      } finally {
        setIsLoading(false);
      }
    };

    initializeSession();
  }, []);

  return { sessionId, isLoading };
};

import { useState, useEffect } from 'react';

const SESSION_STORAGE_KEY = 'saga_session_id';
const API_BASE_URL = process.env.NEXT_PUBLIC_SAGA_API_URL;

interface SessionHook {
  sessionId: string | null;
  isLoading: boolean;
}

/**
 * A custom hook to manage the anonymous user session ID.
 * It checks localStorage for an existing ID, and if not found,
 * fetches a new one from the backend and persists it.
 */
export const useSession = (): SessionHook => {
  const [sessionId, setSessionId] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(true);

  useEffect(() => {
    const initializeSession = async () => {
      try {
        if (typeof window === 'undefined') {
          return;
        }

        const storedSessionId = localStorage.getItem(SESSION_STORAGE_KEY);
        if (storedSessionId) {
          setSessionId(storedSessionId);
        } else {
          if (!API_BASE_URL) {
            throw new Error('API_BASE_URL is not configured');
          }
          
          const response = await fetch(`${API_BASE_URL}/session/create`, {
            method: 'POST',
          });

          if (!response.ok) {
            throw new Error(`HTTP error! status: ${response.status}`);
          }
interface SessionResponse {
  _id: string;
}

const SESSION_STORAGE_KEY = 'saga_session_id';
          let data;
          try {
            data = await response.json();
          } catch (parseError) {
            throw new Error('Invalid JSON response from server');
          }
          
          const newSessionId = data._id;

          if (newSessionId && typeof newSessionId === 'string' && newSessionId.trim().length > 0) {
            localStorage.setItem(SESSION_STORAGE_KEY, newSessionId);
            setSessionId(newSessionId);
          } else {
            throw new Error('Failed to create a new session.');
'use client';

import { useState, useEffect } from 'react';

const SESSION_STORAGE_KEY = 'saga_session_id';
const API_BASE_URL = process.env.NEXT_PUBLIC_SAGA_API_URL;

interface SessionHook {
  sessionId: string | null;
  isLoading: boolean;
}

/**
 * A custom hook to manage the anonymous user session ID.
 * It checks localStorage for an existing ID, and if not found,
 * fetches a new one from the backend and persists it.
 */
export const useSession = (): SessionHook => {
  const [sessionId, setSessionId] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(true);

  useEffect(() => {
    const initializeSession = async () => {
      try {
        if (typeof window === 'undefined') {
          return;
        }

        const storedSessionId = localStorage.getItem(SESSION_STORAGE_KEY);
        if (storedSessionId) {
          setSessionId(storedSessionId);
        } else {
          if (!API_BASE_URL) {
            throw new Error('API_BASE_URL is not configured');
          }
          
          const response = await fetch(`${API_BASE_URL}/session/create`, {
            method: 'POST',
          });

          if (!response.ok) {
            throw new Error(`HTTP error! status: ${response.status}`);
          }

          let data;
          try {
            data = await response.json();
          } catch (parseError) {
            throw new Error('Invalid JSON response from server');
          }
          
          const newSessionId = data._id;

          if (newSessionId && typeof newSessionId === 'string' && newSessionId.trim().length > 0) {
            localStorage.setItem(SESSION_STORAGE_KEY, newSessionId);
            setSessionId(newSessionId);
          } else {
            throw new Error('Failed to create a new session.');
          }
        }
      } catch (error) {
        console.error('Session initialization failed:', error);
        setSessionId(null);
      } finally {
        setIsLoading(false);
      }
    };

    initializeSession();
  }, []);

  return { sessionId, isLoading };
};
        }
      } catch (error) {
        console.error('Session initialization failed:', error);
        setSessionId(null);
      } finally {
        setIsLoading(false);
      }
    };

    initializeSession();
  }, []);

  return { sessionId, isLoading };
};
'use client';

import { useState, useEffect } from 'react';

const SESSION_STORAGE_KEY = 'saga_session_id';
const API_BASE_URL = process.env.NEXT_PUBLIC_SAGA_API_URL;

interface SessionHook {
  sessionId: string | null;
  isLoading: boolean;
/**
 * A custom hook to manage the anonymous user session ID.
 * It checks localStorage for an existing ID, and if not found,
 * fetches a new one from the backend and persists it.
 */
/**
 * A custom hook to manage the anonymous user session ID.
 * It checks localStorage for an existing ID, and if not found,
 * fetches a new one from the backend and persists it.
 */
/**
  useEffect(() => {
    const storedSessionId = localStorage.getItem(SESSION_STORAGE_KEY);
 * It checks localStorage for an existing ID, and if not found,
 * fetches a new one from the backend and persists it.
    const initializeSession = async () => {
      try {
        if (storedSessionId) {
          setSessionId(storedSessionId);
        } else {
          if (!API_BASE_URL) {
            throw new Error('API_BASE_URL is not configured');
          }
          
          const response = await fetch(`${API_BASE_URL}/session/create`, {
            method: 'POST',
          });

          if (!response.ok) {
            throw new Error(`HTTP error! status: ${response.status}`);
          }

          let data;
          try {
            data = await response.json();
          } catch (parseError) {
            throw new Error('Invalid JSON response from server');
          }
          
          const newSessionId = data._id;

          if (newSessionId && typeof newSessionId === 'string' && newSessionId.trim().length > 0) {
            if (typeof window !== 'undefined') {
              localStorage.setItem(SESSION_STORAGE_KEY, newSessionId);
            }
            setSessionId(newSessionId);
          } else {
            throw new Error('Failed to create a new session.');
          }
        }
      } catch (error) {
        console.error('Session initialization failed:', error);
        setSessionId(null);
      } finally {
        setIsLoading(false);
      }
    };
  const [sessionId, setSessionId] = useState<string | null>(null);
        const storedSessionId = localStorage.getItem(SESSION_STORAGE_KEY);
  useEffect(() => {
  useEffect(() => {
    const initializeSession = async () => {
      try {
        const storedSessionId = localStorage.getItem(SESSION_STORAGE_KEY);
        if (storedSessionId) {
          setSessionId(storedSessionId);
        } else {
          if (!API_BASE_URL) {
            throw new Error('API_BASE_URL is not configured');
          }
          const response = await fetch(`${API_BASE_URL}/session/create`, {
            method: 'POST',
          });

          if (!response.ok) {
            throw new Error(`HTTP error! status: ${response.status}`);
          }

          let data;
          try {
            data = await response.json();
          } catch (parseError) {
            throw new Error('Invalid JSON response from server');
          }
          const newSessionId = data._id;

          if (newSessionId && typeof newSessionId === 'string' && newSessionId.trim().length > 0) {
            if (typeof window !== 'undefined') {
              localStorage.setItem(SESSION_STORAGE_KEY, newSessionId);
            }
            setSessionId(newSessionId);
          } else {
            throw new Error('Failed to create a new session.');
          }
        }
      } catch (error) {
        console.error('Session initialization failed:', error);
        setSessionId(null);
      } finally {
        setIsLoading(false);
      }
    };

    initializeSession();
        if (storedSessionId) {
          setSessionId(storedSessionId);
        } else {
          if (!API_BASE_URL) {
            throw new Error('API_BASE_URL is not configured');
          }
          const response = await fetch(`${API_BASE_URL}/session/create`, {
            method: 'POST',
          });

          if (!response.ok) {
            throw new Error(`HTTP error! status: ${response.status}`);
          }

        if (storedSessionId) {
          if (!API_BASE_URL) {
            throw new Error('API_BASE_URL is not configured');
          const response = await fetch(`${API_BASE_URL}/session/create`, {
            method: 'POST',
          });

          if (!response.ok) {
            throw new Error(`HTTP error! status: ${response.status}`);
          }
            method: 'POST',
          });
            throw new Error('API_BASE_URL is not configured');
          }
          const response = await fetch(`${API_BASE_URL}/session/create`, {
          const response = await fetch(`${API_BASE_URL}/session/create`, {
        } else {
          // If not, we must petition the Oracle for a new identity.
          if (newSessionId && typeof newSessionId === 'string' && newSessionId.trim().length > 0) {
            if (typeof window !== 'undefined') {
              localStorage.setItem(SESSION_STORAGE_KEY, newSessionId);
            }
            setSessionId(newSessionId);
            throw new Error('Failed to create a new session.');
            method: 'POST',
          let data;
          try {
            data = await response.json();
          } catch (parseError) {
            throw new Error('Invalid JSON response from server');
          }
          const newSessionId = data._id;

          if (newSessionId && typeof newSessionId === 'string' && newSessionId.trim().length > 0) {
            if (typeof window !== 'undefined') {
              localStorage.setItem(SESSION_STORAGE_KEY, newSessionId);
            throw new Error('Failed to create a new session.');
          }

          const data = await response.json();
          const newSessionId = data._id; // The backend returns the ID as '_id'

          if (newSessionId) {
            localStorage.setItem(SESSION_STORAGE_KEY, newSessionId);
            setSessionId(newSessionId);
          } else {
             throw new Error("The Oracle did not provide a valid session ID.");
          }
        }
      } catch (error) {
        console.error("The Rite of Remembrance failed:", error);
        // The app can continue, but some functionality might be limited.
        // We set a null session ID to indicate failure.
        setSessionId(null);
      } finally {
        setIsLoading(false);
      }
    };

    initializeSession();
  }, []); // The empty dependency array ensures this rite is performed only once.

  return { sessionId, isLoading };
};
// --- END OF FILE frontend/src/hooks/useSession.ts ---