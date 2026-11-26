'use client';
import { fmtDate, inr } from '../utils/format';
export default function EventCard({ event, onRegister, action = 'Register' }) {
  return (<article className="ev">
    <span className="date">{fmtDate(event.date)}</span>
    <h3>{event.title}</h3>
    <p>{event.description}</p>
    <p className="muted">{event.venue} · {inr(event.fee)}</p>
    {onRegister && <button className="btn ghost" onClick={() => onRegister(event)}>{action}</button>}
  </article>);
}
