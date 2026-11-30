'use client';
import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useAuth } from '../context/AuthContext';
import { createRegistration, myRegistrations } from '../services/registrationService';
import { myPayments } from '../services/paymentService';
import PaymentPanel from './PaymentPanel';
import EntryPass from './EntryPass';
import Countdown from './Countdown';
import { fmtDate, inr, errMsg } from '../utils/format';

const THIS_YEAR = new Date().getFullYear();
const blank = {
  name: '', phone: '', email: '', password: '', confirmPassword: '',
  userType: 'student', collegeName: '', course: '',
  graduationYear: THIS_YEAR + 1, jobRole: '', companyName: '',
  yearsOfExperience: '', emailUpdates: true,
};

export default function RegistrationForm({ events, eventId, onEventChange }) {
  const { user, register } = useAuth();
  const [f, setF]     = useState(blank);
  const [step, setStep] = useState('form'); // form | pay | pass
  const [reg, setReg]   = useState(null);
  const [err, setErr]   = useState('');
  const [busy, setBusy] = useState(false);
  const [existingReg, setExistingReg] = useState(null);
  const [existingPay, setExistingPay] = useState(null);
  const set = (k) => (e) => setF({ ...f, [k]: e.target.type === 'checkbox' ? e.target.checked : e.target.value });
  const pro = f.userType === 'professional';

  // Auto-pick the first event; parent still controls eventId for multi-event compat
  const ev = events.find(x => x._id === eventId) || events[0];

  useEffect(() => {
    if (!user || !ev?._id) {
      setExistingReg(null);
      setExistingPay(null);
      return;
    }
    Promise.all([myRegistrations().catch(() => []), myPayments().catch(() => [])])
      .then(([regs, pays]) => {
        const regMatch = regs.find(r => (r.event?._id || r.event) === ev._id && r.status !== 'cancelled') || null;
        const payMatch = pays.find(p =>
          ((p.registration?._id || p.registration) === regMatch?._id || (p.event?._id || p.event) === ev._id) &&
          (p.status === 'paid' || p.status === 'pending_verification')
        ) || null;
        setExistingReg(regMatch);
        setExistingPay(payMatch);
      });
  }, [user, ev?._id]);

  const validate = () => {
    if (!ev) return 'No upcoming events found.';
    if (!user) {
      if (!f.name.trim()) return 'Enter your full name.';
      if (!/^\S+@\S+\.\S+$/.test(f.email)) return 'Enter a valid email address.';
      if (f.phone.replace(/\D/g, '').length < 10) return 'Enter a contact number with at least 10 digits.';
      if (f.password.length < 6) return 'Password must be at least 6 characters.';
      if (f.password !== f.confirmPassword) return 'Passwords do not match.';
      if (!pro && !f.course.trim()) return 'Enter your degree.';
      if (pro && (!f.jobRole.trim() || !f.companyName.trim() || f.yearsOfExperience === ''))
        return 'Enter your role, company and years of experience.';
    }
    return '';
  };

  const submit = async (e) => {
    e.preventDefault();
    const v = validate(); setErr(v); if (v) return;
    setBusy(true);
    try {
      if (!user) await register(f);
      const r = await createRegistration(ev._id);
      setReg({ ...r, event: r.event || ev });
      setStep(r.status === 'confirmed' ? 'pass' : 'pay');
    } catch (er) {
      const existing = er?.response?.data?.registration;
      if (existing) { setReg({ ...existing, event: ev }); setStep('pass'); }
      else setErr(errMsg(er));
    } finally { setBusy(false); }
  };

  const again = () => { setStep('form'); setReg(null); setF(blank); };

  /* ── Payment step ── */
  if (step === 'pay') return (
    <PaymentPanel registration={reg} onPaid={(r) => { setReg({ ...r, event: r.event || ev }); setStep('pass'); }} />
  );

  /* ── Entry pass + countdown ── */
  if (step === 'pass') return (
    <div>
      <h2>You&apos;re in!</h2>
      <EntryPass registration={reg} />

      {/* Countdown to event */}
      {reg?.event?.date && <Countdown date={reg.event.date} />}

      <p className="sub noprint" style={{ marginTop: 12 }}>
        Keep your registration ID. You can also find this pass under{' '}
        <Link href="/dashboard/registrations">My registrations</Link>.
      </p>
      <button className="btn alt noprint" onClick={again}>Register for another event</button>
    </div>
  );

  /* ── Already confirmed for this event ── */
  if (step === 'form' && existingReg?.status === 'confirmed') return (
    <div>
      <h2>You&apos;re registered!</h2>
      <p className="sub">
        Your spot for <strong>{ev.title}</strong> is confirmed.
      </p>
      <EntryPass registration={{ ...existingReg, event: existingReg.event || ev }} />
      {ev?.date && <Countdown date={ev.date} />}
      <p className="sub noprint" style={{ marginTop: 12 }}>
        You can also view your pass anytime under{' '}
        <Link href="/dashboard/passes">Event Pass</Link>.
      </p>
    </div>
  );

  /* ── Payment already submitted & awaiting verification ── */
  if (step === 'form' && existingPay?.status === 'pending_verification') return (
    <div>
      <h2>You&apos;re registered!</h2>
      <p className="sub">
        Your transaction ID <strong>{existingPay.transactionId || 'recorded'}</strong> has been received for{' '}
        <strong>{ev.title}</strong>. Our team will verify your payment and confirm your spot shortly.
      </p>
      <EntryPass registration={{ ...(existingReg || {}), registrationId: existingReg?.registrationId || 'PENDING', event: existingReg?.event || ev, transactionId: existingPay.transactionId }} />
      {ev?.date && <Countdown date={ev.date} />}
      <p className="note noprint" style={{ marginTop: 12 }}>
        You can also view your pass anytime under <Link href="/dashboard/passes">Event Pass</Link>.
      </p>
    </div>
  );

  /* ── Registration form ── */
  return (
    <form onSubmit={submit} className="form" noValidate>
      <h2>Register for nConnect</h2>
      <p className="sub">
        {user ? `Signed in as ${user.name}.` : 'Fill in your details, then pay to get your entry pass.'}
      </p>

      {/* Event summary – no dropdown */}
      {ev && (
        <div style={{
          background: 'var(--bg)', border: '1.5px solid var(--line)', borderRadius: 12,
          padding: '12px 14px', display: 'flex', justifyContent: 'space-between',
          alignItems: 'center', gap: 10, flexWrap: 'wrap',
        }}>
          <div>
            <div style={{ fontWeight: 700, fontSize: 15 }}>{ev.title}</div>
            <div className="note" style={{ marginTop: 2 }}>
              {fmtDate(ev.date)}{ev.venue ? ` · ${ev.venue}` : ''}
            </div>
          </div>
          <span style={{
            background: 'var(--navy)', color: 'var(--on-navy)',
            borderRadius: 999, padding: '4px 14px', fontWeight: 700, fontSize: 14,
          }}>
            {ev.fee === 0 ? 'Free' : inr(ev.fee)}
          </span>
        </div>
      )}

      {!user && (<>
        <div className="seg" role="radiogroup" aria-label="I am a">
          <label><input type="radio" checked={!pro} onChange={() => setF({ ...f, userType: 'student' })} /> I'm a student</label>
          <label><input type="radio" checked={pro}  onChange={() => setF({ ...f, userType: 'professional' })} /> I'm a working professional</label>
        </div>
        <div className="row">
          <label>Full name<input value={f.name} onChange={set('name')} autoComplete="name" /></label>
          <label>Contact number<input value={f.phone} onChange={set('phone')} type="tel" autoComplete="tel" /></label>
        </div>
        <label>Email address<input value={f.email} onChange={set('email')} type="email" autoComplete="email" /></label>
        {!pro ? (
          <div className="row">
            <label>Degree<input value={f.course} onChange={set('course')} placeholder="e.g. B.E. Computer Science" /></label>
            <label>Graduation year
              <select value={f.graduationYear} onChange={set('graduationYear')}>
                {Array.from({ length: 15 }, (_, i) => THIS_YEAR - 8 + i).map(y => <option key={y}>{y}</option>)}
              </select>
            </label>
          </div>
        ) : (<>
          <div className="row">
            <label>Role<input value={f.jobRole} onChange={set('jobRole')} placeholder="e.g. QA Engineer" /></label>
            <label>Company<input value={f.companyName} onChange={set('companyName')} /></label>
          </div>
          <label>Years of experience<input type="number" min="0" max="50" step="0.5" value={f.yearsOfExperience} onChange={set('yearsOfExperience')} /></label>
        </>)}
        <div className="row">
          <label>Password<input type="password" value={f.password} onChange={set('password')} autoComplete="new-password" /></label>
          <label>Confirm password<input type="password" value={f.confirmPassword} onChange={set('confirmPassword')} autoComplete="new-password" /></label>
        </div>
        <label className="chk">
          <input type="checkbox" checked={f.emailUpdates} onChange={set('emailUpdates')} />
          Email me about upcoming nConnect events
        </label>
        <p className="note">Already registered? <Link href="/login">Log in</Link></p>
      </>)}

      {err && <div className="err" role="alert">{err}</div>}
      <button className="btn" disabled={busy || !ev}>
        {busy ? 'Please wait…' : ev && ev.fee === 0 ? 'Register' : 'Continue to payment'}
      </button>
    </form>
  );
}
