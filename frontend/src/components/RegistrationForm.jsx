'use client';
import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useAuth } from '../context/AuthContext';
import { createRegistration, myRegistrations, myPayments } from '@/services/api';
import PaymentPanel from './PaymentPanel';
import EntryPass from './EntryPass';
import Countdown from './Countdown';
import OtpVerify from './OtpVerify';
import { fmtDate, inr, errMsg } from '../utils/format';

const THIS_YEAR = new Date().getFullYear();
const blank = {
  name: '', phone: '', email: '', linkedinUrl: '',
  userType: 'student', collegeName: '', course: '',
  graduationYear: THIS_YEAR + 1, jobRole: '', companyName: '',
  yearsOfExperience: '', emailUpdates: true,
};

export default function RegistrationForm({ events, eventId }) {
  const { user, register } = useAuth();
  const router = useRouter();
  const [f, setF]     = useState(blank);
  const [step, setStep] = useState('form'); // form | otp | pay | pass
  const [pendingUserId, setPendingUserId] = useState(null);
  const [pendingEmail, setPendingEmail]   = useState('');
  const [returningUser, setReturningUser] = useState(false);
  const [reg, setReg]   = useState(null);
  const [err, setErr]   = useState('');
  const [busy, setBusy] = useState(false);
  const [existingReg, setExistingReg] = useState(null);
  const [existingPay, setExistingPay] = useState(null);
  const set = (k) => (e) => setF({ ...f, [k]: e.target.type === 'checkbox' ? e.target.checked : e.target.value });
  const pro = f.userType === 'professional';

  const ev = events.find(x => x._id === eventId) || events[0];

  useEffect(() => {
    if (!user || user.role === 'admin' || !ev?._id) {
      setExistingReg(null);
      setExistingPay(null);
      return;
    }
    Promise.all([myRegistrations().catch(() => []), myPayments().catch(() => [])])
      .then(([regs, pays]) => {
        const regMatch = regs.find(r => (r.event?._id || r.event) === ev._id && r.status !== 'cancelled') || null;
        if (regMatch?.status === 'confirmed') {
          router.replace('/dashboard/passes');
          return;
        }
        const payMatch = pays.find(p =>
          ((p.registration?._id || p.registration) === regMatch?._id || (p.event?._id || p.event) === ev._id) &&
          (p.status === 'paid' || p.status === 'pending_verification')
        ) || null;
        setExistingReg(regMatch);
        setExistingPay(payMatch);
      });
  }, [user, ev?._id, router]);

  const validate = () => {
    if (!ev) return 'No upcoming events found.';
    if (!user) {
      if (!f.name.trim()) return 'Enter your full name.';
      if (!/^\S+@\S+\.\S+$/.test(f.email)) return 'Enter a valid email address.';
      if (f.phone.replace(/\D/g, '').length < 10) return 'Enter a contact number with at least 10 digits.';
      if (!/^(https?:\/\/)?(www\.)?linkedin\.com\/.+/i.test(f.linkedinUrl.trim())) return 'Enter a valid LinkedIn profile URL.';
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
      if (!user) {
        const res = await register(f);
        if (res.alreadyRegistered) {
          const regs = await myRegistrations().catch(() => []);
          const confirmed = regs.find(r => (r.event?._id || r.event) === ev._id && r.status === 'confirmed');
          if (confirmed) {
            router.replace('/dashboard/passes');
            return;
          }
        } else if (res.needsVerification) {
          setPendingUserId(res.userId);
          setPendingEmail(res.email);
          setReturningUser(false);
          setStep('otp');
          return;
        }
      }
      const r = await createRegistration(ev._id);
      if (r.status === 'confirmed') {
        router.replace('/dashboard/passes');
        return;
      }
      setReg({ ...r, event: r.event || ev });
      setStep('pay');
    } catch (er) {
      const existing = er?.response?.data?.registration;
      if (existing) {
        router.replace('/dashboard/passes');
      } else {
        setErr(errMsg(er));
      }
    } finally { setBusy(false); }
  };

  const again = () => { setStep('form'); setReg(null); setF(blank); setPendingUserId(null); setPendingEmail(''); setReturningUser(false); };

  if (user?.role === 'admin') return (
    <div>
      <h2>Admin account</h2>
      <p className="sub">Admin accounts manage events and attendees from the admin panel rather than registering for passes.</p>
      <Link className="btn" href="/admin">Go to Admin Panel</Link>
    </div>
  );

  /* ── OTP verification step ── */
  if (step === 'otp') return (
    <OtpVerify
      userId={pendingUserId}
      email={pendingEmail}
      onVerified={async () => {
        try {
          if (returningUser) {
            const regs = await myRegistrations().catch(() => []);
            const confirmed = regs.find(r => (r.event?._id || r.event) === ev._id && r.status === 'confirmed');
            if (confirmed) {
              router.replace('/dashboard/passes');
              return;
            }
          }
          const r = await createRegistration(ev._id);
          if (r.status === 'confirmed') {
            router.replace('/dashboard/passes');
            return;
          }
          setReg({ ...r, event: r.event || ev });
          setStep('pay');
        } catch (er) {
          const existing = er?.response?.data?.registration;
          if (existing) router.replace('/dashboard/passes');
          else { setStep('form'); setErr(errMsg(er)); }
        }
      }}
    />
  );

  /* ── Payment step ── */
  if (step === 'pay') return (
    <PaymentPanel registration={reg} onPaid={(r) => { setReg({ ...r, event: r.event || ev }); setStep('pass'); }} />
  );

  /* ── Entry pass + countdown ── */
  if (step === 'pass') return (
    <div>
      <h2>You&apos;re in!</h2>
      <EntryPass registration={reg} />
      {reg?.event?.date && <Countdown date={reg.event.date} />}
      <p className="sub noprint" style={{ marginTop: 12 }}>
        Keep your registration ID. You can also find this pass under{' '}
        <Link href="/dashboard/passes">Event Pass</Link>.
      </p>
      <button className="btn alt noprint" onClick={again}>Register for another event</button>
    </div>
  );

  /* ── Payment already submitted & awaiting verification ── */
  if (step === 'form' && existingPay?.status === 'pending_verification') return (
    <div>
      <h2>Payment submitted!</h2>
      <p className="sub">
        Your transaction ID <strong>{existingPay.transactionId || 'recorded'}</strong> has been received for{' '}
        <strong>{ev.title}</strong>. Your entry pass will be available once our team verifies your payment.
      </p>
      {ev?.date && <Countdown date={ev.date} />}
      <p className="note noprint" style={{ marginTop: 12 }}>
        Check your status anytime under <Link href="/dashboard/registrations">My registrations</Link>.
      </p>
    </div>
  );

  /* ── Registration form ── */
  return (
    <form onSubmit={submit} className="form" noValidate>
      <h2>Register for nConnect</h2>
      <p className="sub">
        {user ? `Signed in as ${user.name}.` : 'Fill in your details, verify your email, and complete payment.'}
      </p>

      {ev && (
        <div className="pay-sum" style={{ marginBottom: 4 }}>
          <div>
            <div style={{ fontWeight: 700, fontSize: 15 }}>{ev.title}</div>
            <div className="note" style={{ marginTop: 2 }}>
              {fmtDate(ev.date)}{ev.venue ? ` · ${ev.venue}` : ''}
            </div>
          </div>
          <span style={{
            background: 'var(--yellow)', color: 'var(--navy)',
            borderRadius: 999, padding: '4px 14px', fontWeight: 700, fontSize: 14,
          }}>
            {ev.fee === 0 ? 'Free' : inr(ev.fee)}
          </span>
        </div>
      )}

      {!user && (<>
        <div className="seg" role="radiogroup" aria-label="I am a">
          <label><input type="radio" checked={!pro} onChange={() => setF({ ...f, userType: 'student' })} /> I&apos;m a student</label>
          <label><input type="radio" checked={pro}  onChange={() => setF({ ...f, userType: 'professional' })} /> I&apos;m a working professional</label>
        </div>
        <div className="row">
          <label>Full name<input value={f.name} onChange={set('name')} autoComplete="name" /></label>
          <label>Contact number<input value={f.phone} onChange={set('phone')} type="tel" autoComplete="tel" /></label>
        </div>
        <div className="row">
          <label>Email address<input value={f.email} onChange={set('email')} type="email" autoComplete="email" /></label>
          <label>LinkedIn URL<input value={f.linkedinUrl} onChange={set('linkedinUrl')} type="url" placeholder="https://linkedin.com/in/your-profile" /></label>
        </div>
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
        <label className="chk">
          <input type="checkbox" checked={f.emailUpdates} onChange={set('emailUpdates')} />
          Email me about upcoming nConnect events
        </label>
      </>)}

      {err && <div className="err" role="alert">{err}</div>}
      <button className="btn" disabled={busy || !ev}>
        {busy ? 'Please wait…' : ev && ev.fee === 0 ? 'Register' : 'Continue to payment'}
      </button>
    </form>
  );
}
