'use client';
import { useState } from 'react';
import useLoad from '@/hooks/useLoad';
import { allRegistrations, allCertificates, generateCertificate, publishCertificates, downloadCertificate, getEvents } from '@/services/api';
import DataTable from '@/components/DataTable';
import { errMsg, fmtDate } from '@/utils/format';

export default function ManageCertificates() {
  const [regs] = useLoad(() => allRegistrations());
  const [certs, reload] = useLoad(allCertificates);
  const [events] = useLoad(() => getEvents());
  const [err, setErr] = useState('');
  const [msg, setMsg] = useState('');
  const [busyId, setBusyId] = useState('');

  const eligible = regs.filter(r => r.status === 'confirmed' && r.attended);
  const completedEvents = events.filter(ev => ev.status === 'completed' || (ev.date && new Date(ev.date) < new Date()));

  const gen = async (r) => {
    setErr(''); setMsg('');
    try { await generateCertificate(r._id); reload(); } catch (e) { setErr(errMsg(e)); }
  };

  const publish = async (ev) => {
    setErr(''); setMsg(''); setBusyId(ev._id);
    try {
      const res = await publishCertificates(ev._id);
      setMsg(res.message);
      reload();
    } catch (e) { setErr(errMsg(e)); }
    finally { setBusyId(''); }
  };

  return (
    <>
      <h2>Certificates</h2>
      {err && <div className="err">{err}</div>}
      {msg && <p className="ok">{msg}</p>}

      <h3>Publish certificates for completed events</h3>
      {completedEvents.length ? (
        <div style={{ display: 'grid', gap: 10, marginBottom: 28 }}>
          {completedEvents.map(ev => {
            const count = eligible.filter(r => (r.event?._id || r.event) === ev._id).length;
            return (
              <div className="item" key={ev._id}>
                <div>
                  <b>{ev.title}</b><br />
                  <small>{fmtDate(ev.date)} · {count} checked-in attendee(s)</small>
                </div>
                <button className="btn" disabled={busyId === ev._id || count === 0} onClick={() => publish(ev)}>
                  {busyId === ev._id ? 'Publishing…' : 'Publish to all attendees'}
                </button>
              </div>
            );
          })}
        </div>
      ) : (
        <p className="muted" style={{ marginBottom: 24 }}>
          Certificates can be published once an event is over (or marked completed in Events).
        </p>
      )}

      <h3>Eligible participants (paid and checked in)</h3>
      <DataTable
        empty="No one is eligible yet. Check people in from the Attendance page."
        rows={eligible}
        columns={[
          { label: 'Name', render: r => r.user?.name },
          { label: 'Event', render: r => r.event?.title },
          { label: 'ID', key: 'registrationId' },
          { label: '', render: r => (certs.some(c => String(c.registration) === String(r._id)) ? 'Issued' : <button className="linkbtn" onClick={() => gen(r)}>Generate</button>) },
        ]}
      />

      <h3>Issued certificates</h3>
      <DataTable
        rows={certs}
        empty="None issued."
        columns={[
          { label: 'Certificate', key: 'certificateId' },
          { label: 'Name', render: c => c.user?.name },
          { label: 'Event', render: c => c.event?.title },
          { label: '', render: c => <button className="linkbtn" onClick={() => downloadCertificate(c)}>Download</button> },
        ]}
      />
    </>
  );
}
