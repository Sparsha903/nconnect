'use client';
import { useState, useRef, useEffect } from 'react';
import api from '../services/api';

/**
 * OtpVerify — shown after registration, before the user gets their token.
 * Props:
 *   userId   – string  — Mongo ID of the newly created user
 *   email    – string  — shown so user knows where to look
 *   onVerified(token, user) — called when OTP is confirmed
 */
export default function OtpVerify({ userId, email, onVerified }) {
  const [digits, setDigits] = useState(['', '', '', '', '', '']);
  const [err, setErr]       = useState('');
  const [msg, setMsg]       = useState('');
  const [busy, setBusy]     = useState(false);
  const [cooldown, setCooldown] = useState(0);
  const refs = useRef([]);

  // Countdown for resend button
  useEffect(() => {
    if (cooldown <= 0) return;
    const t = setTimeout(() => setCooldown(c => c - 1), 1000);
    return () => clearTimeout(t);
  }, [cooldown]);

  const otp = digits.join('');

  const handleKey = (i, e) => {
    const val = e.target.value.replace(/\D/g, '').slice(-1);
    const next = [...digits];
    next[i] = val;
    setDigits(next);
    if (val && i < 5) refs.current[i + 1]?.focus();
  };

  const handlePaste = (e) => {
    const pasted = e.clipboardData.getData('text').replace(/\D/g, '').slice(0, 6);
    if (pasted.length === 6) {
      setDigits(pasted.split(''));
      refs.current[5]?.focus();
    }
  };

  const handleBackspace = (i, e) => {
    if (e.key === 'Backspace' && !digits[i] && i > 0) {
      refs.current[i - 1]?.focus();
    }
  };

  const submit = async (e) => {
    e.preventDefault();
    if (otp.length < 6) { setErr('Enter all 6 digits.'); return; }
    setErr(''); setMsg(''); setBusy(true);
    try {
      const { data } = await api.post('/auth/verify-otp', { userId, otp });
      onVerified(data.token, data.user);
    } catch (er) {
      setErr(er?.response?.data?.message || 'Verification failed. Try again.');
    } finally { setBusy(false); }
  };

  const resend = async () => {
    if (cooldown > 0) return;
    setErr(''); setMsg(''); setBusy(true);
    try {
      await api.post('/auth/resend-otp', { userId });
      setMsg('A new code has been sent.');
      setCooldown(60);
    } catch (er) {
      setErr(er?.response?.data?.message || 'Could not resend OTP.');
    } finally { setBusy(false); }
  };

  return (
    <form onSubmit={submit} className="form" noValidate style={{ maxWidth: 400 }}>
      <h2 style={{ marginBottom: 6 }}>Verify your email</h2>
      <p className="sub" style={{ marginBottom: 24 }}>
        We sent a 6-digit code to <strong>{email}</strong>. Enter it below to confirm your account.
      </p>

      <div style={{ display: 'flex', gap: 10, justifyContent: 'center', marginBottom: 20 }}>
        {digits.map((d, i) => (
          <input
            key={i}
            ref={el => (refs.current[i] = el)}
            value={d}
            onChange={e => handleKey(i, e)}
            onKeyDown={e => handleBackspace(i, e)}
            onPaste={handlePaste}
            type="text"
            inputMode="numeric"
            maxLength={1}
            style={{
              width: 48, height: 56,
              textAlign: 'center',
              fontSize: 24, fontWeight: 700,
              border: '1.5px solid var(--line)',
              borderRadius: 8,
              outline: 'none',
              color: 'var(--navy)',
              fontFamily: 'inherit',
              caretColor: 'var(--yellow)',
              transition: 'border-color 0.15s',
            }}
            onFocus={e => (e.target.style.borderColor = 'var(--navy)')}
            onBlur={e => (e.target.style.borderColor = 'var(--line)')}
          />
        ))}
      </div>

      {err && <div className="err" role="alert">{err}</div>}
      {msg && <p className="note" style={{ color: 'var(--navy)', marginBottom: 8 }}>{msg}</p>}

      <button className="btn" disabled={busy || otp.length < 6}>
        {busy ? 'Verifying…' : 'Verify email'}
      </button>

      <p className="note" style={{ marginTop: 14, textAlign: 'center' }}>
        Did not get the code?{' '}
        <button
          type="button"
          onClick={resend}
          disabled={busy || cooldown > 0}
          style={{
            background: 'none', border: 'none', padding: 0,
            color: cooldown > 0 ? '#999' : 'var(--navy)',
            fontWeight: 600, cursor: cooldown > 0 ? 'default' : 'pointer',
            textDecoration: cooldown > 0 ? 'none' : 'underline',
            fontFamily: 'inherit', fontSize: 'inherit',
          }}
        >
          {cooldown > 0 ? `Resend in ${cooldown}s` : 'Resend code'}
        </button>
      </p>
    </form>
  );
}
