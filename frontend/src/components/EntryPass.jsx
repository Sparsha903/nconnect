'use client';
import { QRCodeSVG } from 'qrcode.react';
import { useAuth } from '../context/AuthContext';
import { fmtDate } from '../utils/format';
import SmokeyBackground from './SmokeyBackground';

const logo = '/logo.png';

export default function EntryPass({ registration }) {
  const { user } = useAuth();
  const ev = registration.event;
  const as = !user
    ? ''
    : user.userType === 'professional'
      ? `${user.jobRole || 'Professional'}${user.companyName ? `, ${user.companyName}` : ''}`
      : `${user.course || 'Student'}${user.graduationYear ? ` (${user.graduationYear})` : ''}`;

  const mapUrl = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(ev.venue || 'NammaQA, Bengaluru')}`;

  return (
    <div id="pass">
      <div className="ticket">
        <SmokeyBackground />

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
              <a href={mapUrl} target="_blank" rel="noopener noreferrer" style={{ color: 'inherit', textDecoration: 'underline', textUnderlineOffset: 3 }}>
                {ev.venue || 'Venue TBA'}
              </a>{' '}
              · {fmtDate(ev.date)}
            </div>
            <div>
              <strong>Registration ID</strong>
              {registration.registrationId}
            </div>
          </div>
        </div>

        <div className="ticket-stub">
          <div className="ticket-qr">
            <QRCodeSVG value={`${registration.registrationId}|${ev._id}|${mapUrl}`} size={96} fgColor="#10104c" bgColor="#ffffff" />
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
