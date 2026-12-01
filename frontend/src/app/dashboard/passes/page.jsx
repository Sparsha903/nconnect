'use client';
import Link from 'next/link';
import useLoad from '@/hooks/useLoad';
import { myRegistrations } from '@/services/api';
import EntryPass from '@/components/EntryPass';
import Countdown from '@/components/Countdown';

export default function MyPasses() {
  const [rawRegs] = useLoad(myRegistrations);
  const valid = rawRegs.filter(r => r.event && r.status !== 'cancelled');
  const confirmed = valid.filter(r => r.status === 'confirmed');
  const pending = valid.filter(r => r.status === 'pending');

  return (
    <>
      <h2>My Event Pass</h2>
      {!valid.length && (
        <p className="muted">
          You don&apos;t have any event passes yet. <Link href="/register">Register for an event</Link> to get your pass.
        </p>
      )}
      {pending.length > 0 && !confirmed.length && (
        <>
          <p className="warn" style={{ marginBottom: 20 }}>
            Your registration is awaiting payment verification. Your official pass will appear here once payment is confirmed.{' '}
            <Link href="/dashboard/registrations">View registrations</Link>
          </p>
          {pending[0]?.event?.date && <Countdown date={pending[0].event.date} />}
        </>
      )}
      {confirmed.map(r => (
        <div key={r._id} style={{ marginBottom: 32 }}>
          <EntryPass registration={r} />
          {r.event?.date && <Countdown date={r.event.date} />}
        </div>
      ))}
    </>
  );
}
