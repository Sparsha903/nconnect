'use client';
import { useState } from 'react';
import useLoad from '../../hooks/useLoad';
import { getEvents, createEvent, updateEvent, deleteEvent } from '../../services/eventService';
import DataTable from '../../components/DataTable';
import { fmtDate, inr, errMsg } from '../../utils/format';
const blank = { title: '', description: '', date: '', venue: '', fee: 0, capacity: 0, status: 'upcoming' };
export default function ManageEvents() {
  const [events, reload] = useLoad(() => getEvents()); const [f, setF] = useState(blank); const [editing, setEditing] = useState(null); const [err, setErr] = useState('');
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value });
  const save = async (e) => {
    e.preventDefault(); setErr('');
    try {
      const body = { ...f, fee: Number(f.fee), capacity: Number(f.capacity) };
      editing ? await updateEvent(editing, body) : await createEvent(body);
      setF(blank); setEditing(null); reload();
    } catch (er) { setErr(errMsg(er)); }
  };
  const edit = (ev) => { setEditing(ev._id); setF({ ...ev, date: new Date(ev.date).toISOString().slice(0, 16) }); window.scrollTo({ top: 0 }); };
  const del = async (ev) => { if (!window.confirm(`Delete "${ev.title}"?`)) return; try { await deleteEvent(ev._id); reload(); } catch (er) { setErr(errMsg(er)); } };
  return (<><h2>Events</h2>
    <form className="form" onSubmit={save}>
      <div className="row"><label>Title<input value={f.title} onChange={set('title')} required /></label><label>Date and time<input type="datetime-local" value={f.date} onChange={set('date')} required /></label></div>
      <label>Description<textarea value={f.description || ''} onChange={set('description')} /></label>
      <div className="row"><label>Venue<input value={f.venue || ''} onChange={set('venue')} /></label><label>Status<select value={f.status} onChange={set('status')}><option>upcoming</option><option>completed</option><option>cancelled</option></select></label></div>
      <div className="row"><label>Fee (₹, 0 = free)<input type="number" min="0" value={f.fee} onChange={set('fee')} /></label><label>Capacity (0 = unlimited)<input type="number" min="0" value={f.capacity} onChange={set('capacity')} /></label></div>
      {err && <div className="err" role="alert">{err}</div>}
      <div className="row"><button className="btn">{editing ? 'Save changes' : 'Create event'}</button>{editing && <button type="button" className="btn ghost" onClick={() => { setEditing(null); setF(blank); }}>Cancel</button>}</div>
    </form>
    <DataTable rows={events} columns={[{ label: 'Event', key: 'title' }, { label: 'Date', render: e => fmtDate(e.date) }, { label: 'Fee', render: e => inr(e.fee) }, { label: 'Status', key: 'status' },
      { label: '', render: e => <><button className="linkbtn" onClick={() => edit(e)}>Edit</button> <button className="linkbtn danger" onClick={() => del(e)}>Delete</button></> }]} /></>);
}
