'use client';
import { createContext, useContext, useEffect, useState } from 'react';
import * as auth from '../services/authService';
const Ctx = createContext(null);
export const useAuth = () => useContext(Ctx);
export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true); // true until we've checked localStorage (client only)
  useEffect(() => {
    if (!localStorage.getItem('nc_token')) { setLoading(false); return; }
    auth.getMe().then(setUser).catch(() => localStorage.removeItem('nc_token')).finally(() => setLoading(false));
  }, []);
  const accept = ({ token, user }) => { localStorage.setItem('nc_token', token); setUser(user); return user; };
  const value = {
    user, loading, setUser,
    login: async (email, password, adminOnly) => accept(await auth.login({ email, password, adminOnly })),
    register: async (data) => accept(await auth.register(data)),
    logout: () => { localStorage.removeItem('nc_token'); setUser(null); },
  };
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}
