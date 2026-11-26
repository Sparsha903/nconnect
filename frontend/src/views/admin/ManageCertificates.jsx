'use client';
import { useState } from 'react';
import useLoad from '../../hooks/useLoad';
import { allRegistrations } from '../../services/registrationService';
import { allCertificates, generateCertificate, downloadCertificate } from '../../services/certificateService';
import DataTable from '../../components/DataTable';
import { errMsg } from '../../utils/format';
export default function ManageCertificates() {
  const [regs] = useLoad(() => allRegistrations()); const [certs, reload] = useLoad(allCertificates); const [err, setErr] = useState('');
  const issued = new Set(certs.map(c => c.registration || c._id));
  const eligible = regs.filter(r => r.status === 'confirmed' && r.attended);
  const gen = async (r) => { try { await generateCertificate(r._id); reload(); } catch (e) { setErr(errMsg(e)); } };
  return (<><h2>Certificates</h2>{err && <div className="err">{err}</div>}
    <h3>Eligible participants (paid and checked in)</h3>
    <DataTable empty="No one is eligible yet. Check people in from the Attendance page." rows={eligible} columns={[{ label: 'Name', render: r => r.user?.name }, { label: 'Event', render: r => r.event?.title }, { label: 'ID', key: 'registrationId' },
      { label: '', render: r => (certs.some(c => String(c.registration) === String(r._id)) ? 'Issued' : <button className="linkbtn" onClick={() => gen(r)}>Generate</button>) }]} />
    <h3>Issued certificates</h3>
    <DataTable rows={certs} empty="None issued." columns={[{ label: 'Certificate', key: 'certificateId' }, { label: 'Name', render: c => c.user?.name }, { label: 'Event', render: c => c.event?.title }, { label: '', render: c => <button className="linkbtn" onClick={() => downloadCertificate(c)}>Download</button> }]} /></>);
}
