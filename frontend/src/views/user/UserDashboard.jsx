'use client';
import Link from 'next/link';
import { useAuth } from '../../context/AuthContext';
import useLoad from '../../hooks/useLoad';
import { myRegistrations } from '../../services/registrationService';
import { getEvents } from '../../services/eventService';
import EventCard from '../../components/EventCard';
import Countdown from '../../components/Countdown';
import EntryPass from '../../components/EntryPass';
import { fmtDate } from '../../utils/format';

export default function UserDashboard() {
  const { user } = useAuth();
  const [regs] = useLoad(myRegistrations);
  const [events] = useLoad(() => getEvents('upcoming'));

  const valid = regs.filter(r => r.event);
  const confirmed = valid.filter(r => r.status === 'confirmed');
  const pending = valid.filter(r => r.status === 'pending');
  const registeredIds = new Set(valid.map(r => r.event._id));

  const nextEvent = valid
    .filter(r => r.status !== 'cancelled' && r.event?.date && new Date(r.event.date) > new Date())
    .sort((a, b) => new Date(a.event.date) - new Date(b.event.date))[0];

  const availableEvents = events.filter(e => !registeredIds.has(e._id));
  const passReg = confirmed[0] || nextEvent;

  return (
    <>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', flexWrap: 'wrap', gap: 16, marginBottom: 24 }}>
        <div>
          <p style={{ fontSize: 11, fontWeight: 700, letterSpacing: 1.5, textTransform: 'uppercase', color: 'var(--red)', margin: '0 0 4px' }}>
            My Account
          </p>
          <h2 style={{ margin: 0, fontSize: 'clamp(28px, 3.5vw, 36px)' }}>
            Hi, {user.name.split(' ')[0]}
          </h2>
        </div>
        {confirmed.length > 0 && (
          <Link href="/dashboard/passes" className="btn">
            View Event Pass
          </Link>
        )}
      </div>

      {nextEvent && (
        <div
          style={{
            borderTop: '2px solid var(--navy)',
            borderBottom: '1px solid var(--line)',
            padding: '20px 0',
            marginBottom: 8,
            display: 'flex',
            flexWrap: 'wrap',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: 24,
          }}
        >
          <div style={{ flex: '1 1 280px' }}>
            <p style={{ fontSize: 11, fontWeight: 700, letterSpacing: 1.4, textTransform: 'uppercase', color: 'var(--red)', margin: '0 0 6px' }}>
              Next Upcoming Event
            </p>
            <h3 style={{ margin: '0 0 6px', fontSize: 20 }}>{nextEvent.event.title}</h3>
            <p className="note" style={{ margin: 0 }}>
              {fmtDate(nextEvent.event.date)} · {nextEvent.event.venue || 'Venue TBA'} · ID {nextEvent.registrationId}
            </p>
          </div>
          <Countdown date={nextEvent.event.date} />
        </div>
      )}

      {passReg && (
        <div style={{ margin: '20px 0 28px' }}>
          <EntryPass registration={passReg} />
        </div>
      )}

      <div className="stats" style={nextEvent ? { borderTop: 0, marginTop: 0 } : undefined}>
        <div><b>{confirmed.length}</b>Confirmed passes</div>
        <div><b>{pending.length}</b>Awaiting payment</div>
        <div><b>{availableEvents.length}</b>Open events</div>
      </div>

      {pending.length > 0 && (
        <p className="warn" style={{ marginBottom: 24 }}>
          You have {pending.length} registration(s) awaiting payment.{' '}
          <Link href="/dashboard/registrations">Finish paying</Link>
        </p>
      )}

      <h3 style={{ marginBottom: 12 }}>Upcoming events</h3>
      {availableEvents.length > 0 ? (
        <div className="events">
          {availableEvents.map(e => (
            <EventCard key={e._id} event={e} onRegister={() => (window.location.href = '/#register')} />
          ))}
        </div>
      ) : (
        <p className="muted">You&apos;re registered for all upcoming events.</p>
      )}
    </>
  );
}
