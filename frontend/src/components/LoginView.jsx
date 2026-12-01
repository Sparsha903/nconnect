'use client';
import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import Navbar from '@/components/Navbar';
import OtpVerify from '@/components/OtpVerify';
import { useAuth } from '@/context/AuthContext';
import { errMsg } from '@/utils/format';

export default function LoginView({ admin = false }) {
  const { login } = useAuth();
  const nav = useRouter().push;
  const [f, setF]   = useState({ email: '', password: '' });
  const [err, setErr] = useState('');
  const [busy, setBusy] = useState(false);
  const [pendingUserId, setPendingUserId] = useState(null);
  const [pendingEmail, setPendingEmail]   = useState('');

  const submit = async (e) => {
    e.preventDefault(); setBusy(true); setErr('');
    try {
      const res = await login(f.email, f.password, admin);
      if (res?.needsVerification) {
        setPendingUserId(res.userId);
        setPendingEmail(res.email);
        return;
      }
      nav(res.role === 'admin' ? '/admin' : '/dashboard');
    } catch (er) { setErr(errMsg(er)); }
    finally { setBusy(false); }
  };

  if (pendingUserId) return (
    <>
      <Navbar />
      <main className="wrap pad">
        <OtpVerify
          userId={pendingUserId}
          email={pendingEmail}
          onVerified={(u) => nav(u?.role === 'admin' ? '/admin' : '/dashboard')}
        />
      </main>
    </>
  );

  return (
    <>
      <Navbar />
      <main className="wrap pad">
        <div>
          <h2>{admin ? 'Admin login' : 'Log in'}</h2>
          <form className="form" onSubmit={submit}>
            <label>Email<input type="email" value={f.email} onChange={e => setF({ ...f, email: e.target.value })} autoComplete="email" required /></label>
            <label>Password<input type="password" value={f.password} onChange={e => setF({ ...f, password: e.target.value })} autoComplete="current-password" required /></label>
            {err && <div className="err" role="alert">{err}</div>}
            <button className="btn" disabled={busy}>{busy ? 'Logging in…' : 'Log in'}</button>
            {!admin && <p className="note">New here? <Link href="/register">Register for an event</Link></p>}
          </form>
        </div>
      </main>
    </>
  );
}
