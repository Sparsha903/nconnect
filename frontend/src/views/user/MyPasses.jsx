'use client';
import Link from 'next/link';
import useLoad from '../../hooks/useLoad';
import { myRegistrations } from '../../services/registrationService';
import EntryPass from '../../components/EntryPass';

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
          You don&apos;t have any event passes yet. <Link href="/#register">Register for an event</Link> to get your pass.
        </p>
      )}
      {pending.length > 0 && !confirmed.length && (
        <p className="warn">
          Your registration is awaiting payment verification. Once confirmed, your official pass will appear below.{' '}
          <Link href="/dashboard/registrations">View registrations</Link>
        </p>
      )}
      {confirmed.map(r => (
        <div key={r._id} style={{ marginBottom: 28 }}>
          <EntryPass registration={r} />
        </div>
      ))}
    </>
  );
}
