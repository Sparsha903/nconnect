'use client';
import { useState } from 'react';
import useLoad from '../../hooks/useLoad';
import { allRegistrations } from '../../services/registrationService';
import { checkIn, setAttendance } from '../../services/adminService';
import DataTable from '../../components/DataTable';
import { errMsg } from '../../utils/format';
export default function ManageAttendance() {
  const [regs, reload] = useLoad(() => allRegistrations()); const [code, setCode] = useState(''); const [msg, setMsg] = useState({});
  const scan = async (e) => {
    e.preventDefault();
    const id = code.split('|')[0]; // the pass QR holds "registrationId|eventId"
    try { const r = await checkIn(id); setMsg({ ok: true, text: `Checked in: ${r.user?.name} (${r.event?.title})` }); setCode(''); reload(); } catch (er) { setMsg({ text: errMsg(er) }); }
  };
  const toggle = async (r) => { try { await setAttendance(r._id, !r.attended); reload(); } catch (er) { setMsg({ text: errMsg(er) }); } };
  return (<><h2>Attendance</h2>
    <form className="form" onSubmit={scan}><label>Check in by registration ID (or paste scanned QR value)
      <input value={code} onChange={e => setCode(e.target.value)} placeholder="NC-2026-ABC123" autoFocus /></label>
      <button className="btn">Check in</button>{msg.text && <div className={msg.ok ? 'okmsg' : 'err'} role="alert">{msg.text}</div>}</form>
    <DataTable rows={regs.filter(r => r.status === 'confirmed')} columns={[{ label: 'ID', key: 'registrationId' }, { label: 'Name', render: r => r.user?.name }, { label: 'Event', render: r => r.event?.title },
      { label: 'Attended', render: r => (r.attended ? 'Yes' : 'No') }, { label: '', render: r => <button className="linkbtn" onClick={() => toggle(r)}>{r.attended ? 'Undo' : 'Mark present'}</button> }]} /></>);
}
