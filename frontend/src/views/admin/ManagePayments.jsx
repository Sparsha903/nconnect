'use client';
import { useState } from 'react';
import useLoad from '../../hooks/useLoad';
import { allPayments, approvePayment, rejectPayment } from '../../services/paymentService';
import { fmtDateTime, inr } from '../../utils/format';

const STATUS_LABELS = {
  created:              { label: 'Created',              cls: '' },
  pending_verification: { label: 'Pending Verification', cls: 'warn-pill' },
  paid:                 { label: 'Paid',                 cls: 'confirmed' },
  failed:               { label: 'Failed',               cls: 'failed' },
  rejected:             { label: 'Rejected',             cls: 'failed' },
};

export default function ManagePayments() {
  const [pays, reload, loadErr] = useLoad(allPayments);
  const [busy, setBusy]  = useState('');
  const [err, setErr]    = useState('');
  const [preview, setPreview] = useState(null); // base64 img to show in lightbox

  const act = async (fn, id, note) => {
    setBusy(id); setErr('');
    try { await fn(id, note); reload(); }
    catch (e) { setErr(e?.response?.data?.message || e.message); }
    finally { setBusy(''); }
  };

  const pending = pays.filter(p => p.status === 'pending_verification');
  const others  = pays.filter(p => p.status !== 'pending_verification');

  return (
    <>
      <h2>Payments</h2>
      {err && <div className="err" style={{ marginBottom: 12 }}>{err}</div>}

      {/* ── Pending verification section ── */}
      {pending.length > 0 && (
        <section style={{ marginBottom: 32 }}>
          <h3 style={{ color: 'var(--red)', marginBottom: 12 }}>
            Awaiting Verification ({pending.length})
          </h3>
          {pending.map(p => (
            <div key={p._id} className="item" style={{ flexDirection: 'column', alignItems: 'stretch', gap: 10 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: 8 }}>
                <div>
                  <strong>{p.user?.name}</strong> <span className="muted">({p.user?.email})</span>
                  <br /><span className="note">{p.event?.title} · {inr(p.amount)} · {fmtDateTime(p.createdAt)}</span>
                </div>
                <span className="pill" style={{ background: '#fff3cd', borderColor: '#e9c04a', color: '#7a5c00' }}>
                  Pending Verification
                </span>
              </div>

              {/* Transaction ID */}
              {p.transactionId && (
                <div className="warn" style={{ padding: '8px 12px', fontSize: 14 }}>
                  Transaction ID: <strong>{p.transactionId}</strong>
                </div>
              )}

              {/* Screenshot thumbnail */}
              {p.screenshotUrl && (
                <div>
                  <p className="note" style={{ marginBottom: 4 }}>Payment Screenshot:</p>
                  <img
                    src={p.screenshotUrl}
                    alt="Payment screenshot"
                    onClick={() => setPreview(p.screenshotUrl)}
                    style={{
                      maxHeight: 120, borderRadius: 8, border: '1px solid var(--line)',
                      cursor: 'zoom-in', display: 'block',
                    }}
                  />
                </div>
              )}

              {/* Approve / Reject */}
              <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
                <button
                  className="btn"
                  style={{ background: 'var(--ok)', borderColor: 'var(--ok)', fontSize: 14, padding: '8px 16px' }}
                  disabled={busy === p._id}
                  onClick={() => act(approvePayment, p._id, '')}
                >
                  {busy === p._id ? 'Processing…' : '✓ Approve'}
                </button>
                <button
                  className="btn"
                  style={{ background: 'var(--red)', borderColor: 'var(--red)', fontSize: 14, padding: '8px 16px' }}
                  disabled={busy === p._id}
                  onClick={() => {
                    const note = window.prompt('Reason for rejection (optional):') ?? '';
                    act(rejectPayment, p._id, note);
                  }}
                >
                  ✕ Reject
                </button>
              </div>
            </div>
          ))}
        </section>
      )}

      {/* ── All other payments ── */}
      <h3 style={{ marginBottom: 10 }}>All Payments</h3>
      <div className="tablewrap">
        <table>
          <thead>
            <tr>
              <th>User</th><th>Event</th><th>Amount</th>
              <th>Status</th><th>Txn ID</th><th>Screenshot</th><th>Date</th><th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {pays.length === 0 && (
              <tr><td colSpan={8} className="muted" style={{ padding: 20 }}>No payments yet.</td></tr>
            )}
            {pays.map(p => {
              const s = STATUS_LABELS[p.status] || { label: p.status, cls: '' };
              return (
                <tr key={p._id}>
                  <td>{p.user?.name}<br /><span className="note">{p.user?.email}</span></td>
                  <td>{p.event?.title}</td>
                  <td>{inr(p.amount)}</td>
                  <td><span className={`pill ${s.cls}`}>{s.label}</span></td>
                  <td style={{ fontFamily: 'monospace', fontSize: 13 }}>{p.transactionId || '–'}</td>
                  <td>
                    {p.screenshotUrl
                      ? <button className="linkbtn" style={{ fontSize: 13 }} onClick={() => setPreview(p.screenshotUrl)}>View</button>
                      : <span className="muted">–</span>
                    }
                  </td>
                  <td>{fmtDateTime(p.createdAt)}</td>
                  <td>
                    {(p.status === 'pending_verification' || p.status === 'created') ? (
                      <div style={{ display: 'flex', gap: 6 }}>
                        <button
                          className="btn"
                          style={{ background: 'var(--ok)', borderColor: 'var(--ok)', fontSize: 12, padding: '4px 10px' }}
                          disabled={busy === p._id}
                          onClick={() => act(approvePayment, p._id, '')}
                        >✓</button>
                        <button
                          className="btn"
                          style={{ background: 'var(--red)', borderColor: 'var(--red)', fontSize: 12, padding: '4px 10px' }}
                          disabled={busy === p._id}
                          onClick={() => { const note = window.prompt('Reason (optional):') ?? ''; act(rejectPayment, p._id, note); }}
                        >✕</button>
                      </div>
                    ) : <span className="muted">–</span>}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {/* ── Screenshot lightbox ── */}
      {preview && (
        <div
          onClick={() => setPreview(null)}
          style={{
            position: 'fixed', inset: 0, background: 'rgba(0,0,0,.75)',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            zIndex: 1000, cursor: 'zoom-out', padding: 24,
          }}
        >
          <img
            src={preview}
            alt="Payment screenshot"
            style={{ maxWidth: '90vw', maxHeight: '90vh', borderRadius: 12, boxShadow: '0 20px 60px rgba(0,0,0,.5)' }}
          />
        </div>
      )}
    </>
  );
}
