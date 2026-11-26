'use client';
import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useParams } from 'next/navigation';
import Navbar from '../../components/Navbar';
import Footer from '../../components/Footer';
import { getEvent } from '../../services/eventService';
import Countdown from '../../components/Countdown';
import { fmtDateTime, inr } from '../../utils/format';
export default function EventDetails() {
  const { id } = useParams(); const [ev, setEv] = useState(null); const [err, setErr] = useState('');
  useEffect(() => { getEvent(id).then(setEv).catch(() => setErr('Event not found.')); }, [id]);
  return (<><Navbar /><main className="wrap pad">
    {err && <p className="err">{err}</p>}
    {ev && (<><h1>{ev.title}</h1><p className="lead">{ev.description}</p>
      <dl className="facts"><dt>When</dt><dd>{fmtDateTime(ev.date)}</dd><dt>Where</dt><dd>{ev.venue || 'To be announced'}</dd><dt>Fee</dt><dd>{inr(ev.fee)}</dd></dl>
      {ev.date && <Countdown date={ev.date} />}
      <Link className="btn" href="/#register">Register</Link></>)}
  </main><Footer /></>);
}
