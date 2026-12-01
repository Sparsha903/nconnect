'use client';
import { createContext, useContext, useEffect, useState } from 'react';
import * as auth from '@/services/api';

const Ctx = createContext(null);
export const useAuth = () => useContext(Ctx);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!localStorage.getItem('nc_token')) { setLoading(false); return; }
    auth.getMe().then(setUser).catch(() => localStorage.removeItem('nc_token')).finally(() => setLoading(false));
  }, []);

  const accept = ({ token, user }) => {
    localStorage.setItem('nc_token', token);
    setUser(user);
    return user;
  };

  const value = {
    user, loading, setUser,
    login: async (email, password, adminOnly) => {
      const res = await auth.login({ email, password, adminOnly });
      if (res.needsVerification) return res;
      return accept(res);
    },
    register: async (data) => {
      const res = await auth.register(data);
      if (res.token && res.user) accept(res);
      return res;
    },
    verifyOtp: async (userId, otp) => accept(await auth.verifyOtp({ userId, otp })),
    logout: () => { localStorage.removeItem('nc_token'); setUser(null); },
  };

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}
