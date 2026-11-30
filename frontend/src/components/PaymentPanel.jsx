'use client';
import { useState } from 'react';
import Link from 'next/link';
import { QRCodeSVG } from 'qrcode.react';
import { initiateUpiPayment, submitUpiPayment } from '../services/paymentService';
import Countdown from './Countdown';
import EntryPass from './EntryPass';
import { fmtDate, inr, errMsg } from '../utils/format';

/* Step 1 – show QR + amount
   Step 2 – upload screenshot + enter txn ID */

export default function PaymentPanel({ registration, onPaid }) {
  const ev = registration.event;

  /* UPI session returned by /upi/initiate */
  const [upiSession, setUpiSession] = useState(null);
  const [step, setStep]             = useState(1);   // 1 = QR shown, 2 = proof form
  const [txnId, setTxnId]           = useState('');
  const [screenshot, setScreenshot] = useState(null);  // { name, base64 }
  const [busy, setBusy]             = useState(false);
  const [err, setErr]               = useState('');
  const [submitted, setSubmitted]   = useState(false);

  /* ── Kick off: get UPI details from server ── */
  const startPayment = async () => {
    setBusy(true); setErr('');
    try {
      const data = await initiateUpiPayment(registration._id);
      setUpiSession(data);
      setStep(1);
    } catch (e) { setErr(errMsg(e)); }
    finally { setBusy(false); }
  };

  /* ── Screenshot file → base64 ── */
  const handleFile = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => setScreenshot({ name: file.name, base64: reader.result });
    reader.readAsDataURL(file);
  };

  /* ── Submit proof ── */
  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!txnId.trim()) return setErr('Please enter the transaction / UTR ID.');
    setBusy(true); setErr('');
    try {
      await submitUpiPayment(upiSession.paymentId, txnId, screenshot?.base64 || '');
      if (onPaid) {
        onPaid({ ...registration, transactionId: txnId });
        return;
      }
      setSubmitted(true);
    } catch (e) { setErr(errMsg(e)); }
    finally { setBusy(false); }
  };

  /* ── Build UPI deep-link for QR ── */
  const upiLink = upiSession
    ? `upi://pay?pa=${encodeURIComponent(upiSession.upiId)}&pn=${encodeURIComponent(upiSession.upiName)}&am=${upiSession.amount}&cu=INR&tn=${encodeURIComponent('nConnect ' + ev.title)}`
    : '';

  /* ────────────────── VIEWS ────────────────── */

  /* Submitted – awaiting admin */
  if (submitted) return (
    <div style={{ marginTop: 24 }}>
      <h2 style={{ marginTop: 8 }}>You&apos;re registered!</h2>
      <p className="sub">Your transaction ID <strong>{txnId}</strong> has been recorded.
        Our team will verify your payment and confirm your registration shortly.
      </p>
      <EntryPass registration={{ ...registration, transactionId: txnId }} />
      {ev?.date && <Countdown date={ev.date} />}
      <p className="note" style={{ marginTop: 12 }}>You can also view this pass anytime under <Link href="/dashboard/passes">Event Pass</Link>.</p>
    </div>
  );

  /* Before initiating */
  if (!upiSession) return (
    <div>
      <h2>Complete your payment</h2>
      <p className="sub">Pay via UPI and upload your payment screenshot to confirm your spot.</p>
      <div className="pay-sum">
        <span>{ev.title}<br /><small>{fmtDate(ev.date)} · ID {registration.registrationId}</small></span>
        <b>{inr(ev.fee)}</b>
      </div>
      {err && <div className="err" role="alert">{err}</div>}
      <button className="btn" onClick={startPayment} disabled={busy}>
        {busy ? 'Loading…' : `Pay ${inr(ev.fee)} via UPI`}
      </button>
    </div>
  );

  /* Step 1 – QR code */
  if (step === 1) return (
    <div>
      <h2>Scan &amp; Pay</h2>
      <p className="sub">
        Scan the QR code below with any UPI app (GPay, PhonePe, Paytm, etc.)
        and pay <strong>{inr(upiSession.amount)}</strong> to&nbsp;
        <strong>{upiSession.upiName}</strong> (<code>{upiSession.upiId}</code>).
      </p>

      <div className="pay-sum">
        <span>{ev.title}<br /><small>ID {registration.registrationId}</small></span>
        <b>{inr(upiSession.amount)}</b>
      </div>

      {/* QR code */}
      <div style={{
        display: 'flex', flexDirection: 'column', alignItems: 'center',
        gap: 12, padding: '24px 0',
      }}>
        <div style={{
          background: '#fff', padding: 16, borderRadius: 16,
          border: '2px solid var(--line)', boxShadow: '0 8px 32px rgba(16,16,76,.1)',
        }}>
          <QRCodeSVG value={upiLink} size={200} />
        </div>
        <p className="note" style={{ textAlign: 'center' }}>
          UPI ID: <strong>{upiSession.upiId}</strong>
        </p>
        <a href={upiLink} className="btn ghost" style={{ fontSize: 14 }}>
          Open in UPI App
        </a>
      </div>

      <div className="warn" style={{ marginBottom: 16 }}>
        After paying, click <strong>I&apos;ve Paid</strong> to upload your screenshot and transaction ID.
        Your registration will be confirmed once our team verifies the payment.
      </div>

      <button className="btn" onClick={() => setStep(2)}>
        I've Paid — Upload Proof
      </button>
    </div>
  );

  /* Step 2 – Upload proof */
  return (
    <div>
      <h2>Upload Payment Proof</h2>
      <p className="sub">Enter your UPI transaction / UTR ID and optionally attach a screenshot.</p>

      <div className="pay-sum" style={{ marginBottom: 20 }}>
        <span>{ev.title}<br /><small>ID {registration.registrationId}</small></span>
        <b>{inr(upiSession.amount)}</b>
      </div>

      <form className="form" onSubmit={handleSubmit}>
        <label>
          Transaction / UTR ID <span style={{ color: 'var(--red)' }}>*</span>
          <input
            type="text"
            placeholder="e.g. 123456789012"
            value={txnId}
            onChange={e => setTxnId(e.target.value)}
            required
            autoFocus
          />
          <span className="note">12-digit number shown in your UPI app after payment.</span>
        </label>

        <label>
          Payment Screenshot <span className="muted">(optional but recommended)</span>
          <input
            type="file"
            accept="image/*"
            onChange={handleFile}
            style={{ padding: '8px 10px' }}
          />
          {screenshot && (
            <div style={{ marginTop: 8 }}>
              <img
                src={screenshot.base64}
                alt="Payment screenshot preview"
                style={{ maxWidth: '100%', maxHeight: 220, borderRadius: 10, border: '1px solid var(--line)' }}
              />
              <p className="note" style={{ marginTop: 4 }}>Attached: {screenshot.name}</p>
            </div>
          )}
        </label>

        {err && <div className="err" role="alert">{err}</div>}

        <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
          <button type="submit" className="btn" disabled={busy}>
            {busy ? 'Submitting…' : 'Submit for Verification'}
          </button>
          <button type="button" className="btn ghost" onClick={() => setStep(1)}>
            ← Back to QR
          </button>
        </div>
      </form>
    </div>
  );
}
