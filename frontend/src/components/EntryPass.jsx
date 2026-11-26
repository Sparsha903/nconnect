'use client';
import { QRCodeSVG } from 'qrcode.react';
import { useAuth } from '../context/AuthContext';
import { fmtDate } from '../utils/format';

const logo = '/logo.png';

export default function EntryPass({ registration }) {
  const { user } = useAuth();
  const ev = registration.event;
  const as = !user
    ? ''
    : user.userType === 'professional'
      ? `${user.jobRole || 'Professional'}${user.companyName ? `, ${user.companyName}` : ''}`
      : `${user.course || 'Student'}${user.graduationYear ? ` (${user.graduationYear})` : ''}`;

  const txn = registration.transactionId || (ev.fee === 0 ? 'FREE EVENT' : '—');

  return (
    <div id="pass">
      <div className="ticket">
        <div className="ticket-main">
          <div className="ticket-top">
            <img src={logo} alt="nConnect" />
            <span className="paid" style={registration.status !== 'confirmed' ? { background: 'var(--red)' } : undefined}>
              {registration.status === 'confirmed' ? 'CONFIRMED' : 'PENDING'}
            </span>
          </div>

          <div>
            <p className="ticket-eyebrow">nConnect by NammaQA Presents</p>
            <p className="ticket-event">{ev.title}</p>
            <div className="ticket-name">{user?.name || 'Guest'}</div>
            {as && <p className="ticket-role">{as}</p>}
          </div>

          <div className="ticket-meta">
            <div>
              <strong>Venue &amp; Date</strong>
              {ev.venue || 'Venue TBA'} · {fmtDate(ev.date)}
            </div>
            <div>
              <strong>Registration ID</strong>
              {registration.registrationId}
            </div>
            <div>
              <strong>Transaction ID</strong>
              {txn}
            </div>
          </div>
        </div>

        <div className="ticket-stub">
          <div className="ticket-qr">
            <QRCodeSVG value={`${registration.registrationId}|${ev._id}`} size={96} fgColor="#10104c" bgColor="#ffffff" />
          </div>
          <span className="ticket-admit">ADMIT ONE</span>
        </div>
      </div>

      <button className="btn ghost noprint" onClick={() => window.print()}>
        Print or save as PDF
      </button>
    </div>
  );
}
