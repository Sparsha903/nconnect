'use client';
import { useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import { updateMe } from '../../services/authService';
import { errMsg } from '../../utils/format';
export default function UserProfile() {
  const { user, setUser } = useAuth();
  const [f, setF] = useState({ ...user }); const [msg, setMsg] = useState({});
  const set = (k) => (e) => setF({ ...f, [k]: e.target.type === 'checkbox' ? e.target.checked : e.target.value });
  const save = async (e) => {
    e.preventDefault();
    try { setUser(await updateMe(f)); setMsg({ ok: true, text: 'Profile saved.' }); } catch (er) { setMsg({ text: errMsg(er) }); }
  };
  const pro = f.userType === 'professional';
  return (<><h2>Profile</h2><form className="form" onSubmit={save}>
    <div className="row"><label>Full name<input value={f.name || ''} onChange={set('name')} /></label><label>Contact number<input value={f.phone || ''} onChange={set('phone')} /></label></div>
    <label>Email<input value={f.email} disabled /></label>
    {!pro ? (<><div className="row"><label>College name<input value={f.collegeName || ''} onChange={set('collegeName')} /></label><label>Degree<input value={f.course || ''} onChange={set('course')} /></label></div>
      <div className="row"><label>Department<input value={f.department || ''} onChange={set('department')} /></label><label>Current year of study<input value={f.currentYear || ''} onChange={set('currentYear')} /></label></div>
      <label>Graduation year<input type="number" value={f.graduationYear || ''} onChange={set('graduationYear')} /></label></>)
      : (<><div className="row"><label>Role<input value={f.jobRole || ''} onChange={set('jobRole')} /></label><label>Company<input value={f.companyName || ''} onChange={set('companyName')} /></label></div>
        <label>Years of experience<input type="number" step="0.5" value={f.yearsOfExperience ?? ''} onChange={set('yearsOfExperience')} /></label></>)}
    <label className="chk"><input type="checkbox" checked={!!f.emailUpdates} onChange={set('emailUpdates')} /> Email me about upcoming events</label>
    {msg.text && <div className={msg.ok ? 'okmsg' : 'err'} role="alert">{msg.text}</div>}
    <button className="btn">Save profile</button></form></>);
}
