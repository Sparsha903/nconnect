'use client';
import useLoad from '@/hooks/useLoad';
import { myCertificates, myRegistrations, downloadCertificate } from '@/services/api';
import { fmtDate } from '@/utils/format';

const isDone = (ev) => Boolean(ev && (ev.status === 'completed' || (ev.date && new Date(ev.date) < new Date())));

export default function MyCertificates() {
  const [certs] = useLoad(myCertificates);
  const [regs] = useLoad(myRegistrations);
  const hasCompleted = regs.some(r => r.status === 'confirmed' && isDone(r.event));

  if (!hasCompleted && !certs.length) {
    return (
      <>
        <h2>Certificates</h2>
        <p className="muted">Certificates will be available once the event is completed.</p>
      </>
    );
  }

  return (
    <>
      <h2>Certificates</h2>
      <p className="sub">Certificates are issued after you&apos;ve attended an event.</p>
      {!certs.length && <p className="muted">No certificates yet.</p>}
      {certs.map(c => (
        <div className="item" key={c._id}>
          <div><b>{c.event?.title}</b><br /><small>{c.certificateId} · {fmtDate(c.issuedAt)}</small></div>
          <button className="btn" onClick={() => downloadCertificate(c)}>Download PDF</button>
        </div>
      ))}
    </>
  );
}
