'use client';
import { useState } from 'react';
import Link from 'next/link';
import useLoad from '../../hooks/useLoad';
import { myRegistrations } from '../../services/registrationService';
import EntryPass from '../../components/EntryPass';
import Countdown from '../../components/Countdown';
import { fmtDate } from '../../utils/format';

export default function MyRegistrations() {
  const [rawRegs] = useLoad(myRegistrations);
  const regs = rawRegs.filter(r => r.event);
  const [open, setOpen] = useState(null);

  return (<>
    <h2>My registrations</h2>
    {!regs.length && (
      <p className="muted">
        You haven't registered for an event yet.{' '}
        <Link href="/#register">Register now</Link>
      </p>
    )}
    {regs.map(r => (
      <div className="item" key={r._id} style={{ flexDirection: 'column', alignItems: 'stretch', gap: 10 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 8 }}>
          <div>
            <b>{r.event.title}</b>
            <br />
            <small>{fmtDate(r.event.date)} · {r.registrationId}</small>
          </div>
          <div style={{ display: 'flex', gap: 10, alignItems: 'center', flexWrap: 'wrap' }}>
            <span className={`pill ${r.status}`}>
              {r.status === 'confirmed' ? (r.attended ? 'Attended' : 'Confirmed') : r.status}
            </span>
            {r.status === 'pending' && (
              <Link className="btn" href={`/dashboard/payment/${r._id}`}>Pay now</Link>
            )}
            {r.status === 'confirmed' && (
              <button className="btn ghost" onClick={() => setOpen(open === r._id ? null : r._id)}>
                {open === r._id ? 'Hide pass' : 'View pass'}
              </button>
            )}
          </div>
        </div>

        {/* Countdown for upcoming registrations */}
        {r.status !== 'cancelled' && !r.attended && r.event?.date && (
          <Countdown date={r.event.date} />
        )}

        {open === r._id && (
          <div className="full">
            <EntryPass registration={r} />
          </div>
        )}
      </div>
    ))}
  </>);
}
