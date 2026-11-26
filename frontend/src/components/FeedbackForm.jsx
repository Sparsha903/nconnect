'use client';
import { useState } from 'react';
import { submitFeedback } from '../services/feedbackService';
import { fmtDate, errMsg } from '../utils/format';
export default function FeedbackForm({ events }) {
  const [f, setF] = useState({ eventId: '', rating: 0, experience: '', suggestions: '', comments: '' });
  const [msg, setMsg] = useState({ ok: false, text: '' }); const [busy, setBusy] = useState(false);
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value });
  const submit = async (e) => {
    e.preventDefault(); setMsg({});
    if (!f.eventId) return setMsg({ text: 'Select the event you attended.' });
    if (!f.rating) return setMsg({ text: 'Choose a rating from 1 to 5 stars.' });
    if (!f.experience.trim()) return setMsg({ text: 'Describe your event experience.' });
    setBusy(true);
    try { await submitFeedback(f); setMsg({ ok: true, text: 'Thank you! Your feedback has been sent.' }); setF({ eventId: '', rating: 0, experience: '', suggestions: '', comments: '' }); }
    catch (er) { setMsg({ text: errMsg(er) }); } finally { setBusy(false); }
  };
  return (<form onSubmit={submit} className="form">
    <label>Event<select value={f.eventId} onChange={set('eventId')}><option value="">Select event</option>
      {(events || []).filter(Boolean).map(ev => <option key={ev._id} value={ev._id}>{ev.title} – {fmtDate(ev.date)}</option>)}</select></label>
    <fieldset className="plain"><legend>Overall rating</legend>
      <div className="stars" role="radiogroup" aria-label="Rating">
        {[1, 2, 3, 4, 5].map(n => <button type="button" key={n} aria-label={`${n} star${n > 1 ? 's' : ''}`} aria-pressed={f.rating >= n} className={f.rating >= n ? 'on' : ''} onClick={() => setF({ ...f, rating: n })}>★</button>)}
      </div></fieldset>
    <label>Event experience<textarea value={f.experience} onChange={set('experience')} /></label>
    <label>Suggestions to improve<textarea value={f.suggestions} onChange={set('suggestions')} /></label>
    <label>Additional comments<textarea value={f.comments} onChange={set('comments')} /></label>
    {msg.text && <div className={msg.ok ? 'okmsg' : 'err'} role="alert">{msg.text}</div>}
    <button className="btn" disabled={busy}>{busy ? 'Sending…' : 'Send feedback'}</button>
  </form>);
}
