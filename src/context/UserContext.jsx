import { createContext, useContext, useEffect, useState } from 'react';
import { api } from '../api/client';

const UserContext = createContext(null);

export function UserProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (window.location.pathname === '/login') { setLoading(false); return; }
    api.get('/auth/me')
      .then(u => setUser(u))
      .catch(() => {
        setUser(null);
        if (window.location.pathname !== '/login') {
          window.location.href = '/login';
        }
      })
      .finally(() => setLoading(false));
  }, []);

  return (
    <UserContext.Provider value={{ user, loading, setUser }}>
      {children}
    </UserContext.Provider>
  );
}

export function useUser() {
  return useContext(UserContext);
}
