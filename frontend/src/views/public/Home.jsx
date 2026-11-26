'use client';
import { useEffect, useState } from 'react';
import Link from 'next/link';
import Navbar from '../../components/Navbar';
import Footer from '../../components/Footer';
import RegistrationForm from '../../components/RegistrationForm';
import FeedbackForm from '../../components/FeedbackForm';
import Countdown from '../../components/Countdown';
import { getEvents } from '../../services/eventService';
import { myRegistrations } from '../../services/registrationService';
import { useAuth } from '../../context/AuthContext';
import { fmtDate, inr } from '../../utils/format';

const stripItems = [
  ['01 · MENTORS', 'Learn from IT Leaders', 'var(--navy)', '#fff'],
  ['02 · INSIGHTS', 'Real Hiring Trends', 'var(--red)', '#fff'],
  ['03 · NETWORKING', 'Connect with Peers', 'var(--yellow)', 'var(--navy)'],
  ['04 · CAREERS', 'Campus to Industry', 'var(--navy)', '#fff'],
  ['05 · COMMUNITY', '~500 Builders in BLR', 'var(--red)', '#fff'],
];

const words = ['OPPORTUNITIES', 'CAREERS', 'NETWORKING', 'INNOVATION'];

const marqueeText = ['CONFERENCES', 'MENTORS', 'NETWORKING', 'WORKSHOPS', 'CAREER INSIGHTS'];

export default function Home() {
  const { user } = useAuth();
  const hash = typeof window !== 'undefined' ? window.location.hash : '';
  const [events, setEvents] = useState([]);
  const [eventId, setEventId] = useState('');
  const [attended, setAttended] = useState([]);
  const [loadErr, setLoadErr] = useState('');

  // Typewriter state
  const [wordIdx, setWordIdx] = useState(0);
  const [charIdx, setCharIdx] = useState(0);
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    getEvents('upcoming')
      .then((e) => {
        setEvents(e);
        if (e[0]) setEventId((x) => x || e[0]._id);
      })
      .catch(() => setLoadErr('Could not load events. Please refresh.'));
  }, []);

  useEffect(() => {
    if (user) {
      myRegistrations()
        .then((r) => setAttended(r.filter((x) => x.status === 'confirmed' && x.event).map((x) => x.event)))
        .catch(() => {});
    }
  }, [user]);

  useEffect(() => {
    if (hash) document.querySelector(hash)?.scrollIntoView();
  }, [hash, events.length]);

  useEffect(() => {
    const current = words[wordIdx];
    const speed = deleting ? 55 : 95;
    const timer = setTimeout(() => {
      if (!deleting && charIdx < current.length) {
        setCharIdx((c) => c + 1);
      } else if (!deleting && charIdx === current.length) {
        setTimeout(() => setDeleting(true), 1100);
      } else if (deleting && charIdx > 0) {
        setCharIdx((c) => c - 1);
      } else {
        setDeleting(false);
        setWordIdx((w) => (w + 1) % words.length);
      }
    }, speed);
    return () => clearTimeout(timer);
  }, [charIdx, deleting, wordIdx]);

  const choose = (ev) => {
    setEventId(ev._id);
    document.getElementById('register')?.scrollIntoView({ behavior: 'smooth' });
  };

  const ev = events[0];

  return (
    <>
      <Navbar />

      {/* 1. Hero: Headline + Scrolling Marquee + CTA */}
      <section style={{ paddingTop: 28, paddingBottom: 32, overflow: 'hidden' }}>
        <div className="wrap" style={{ textAlign: 'center' }}>
          <h1 style={{ maxWidth: '18ch', margin: '0 auto 12px' }}>
            Turn conversations into opportunities.
          </h1>
          <p className="lead" style={{ margin: '0 auto', maxWidth: '58ch' }}>
            Bringing students, working professionals, and industry experts into one room in Bengaluru.
          </p>
        </div>

        <div className="marquee-wrap" aria-hidden="true">
          <div className="marquee-track">
            {[...marqueeText, ...marqueeText, ...marqueeText].map((item, i) => (
              <span key={i} className="marquee-item">
                {item} <span className="marquee-dot">•</span>
              </span>
            ))}
          </div>
        </div>


      </section>

      {/* 2. Registration Form Section */}
      <section className="block" id="register">
        <div className="wrap hero" style={{ paddingTop: 0, paddingBottom: 0 }}>
          <div>
            <h2>Reserve your seat</h2>
            <p className="lead">
              Fill in your details and complete the quick UPI payment to lock in your spot for the upcoming event.
            </p>
            <ul className="offers">
              <li><b>Industry interaction</b><span>Practical insights straight from people working in IT.</span></li>
              <li><b>Career insights</b><span>What hiring teams expect and the paths people actually took.</span></li>
              <li><b>Professional networking</b><span>Meet peers, mentors and industry professionals.</span></li>
            </ul>
          </div>
          <div>
            {loadErr ? <div className="err">{loadErr}</div> : <RegistrationForm events={events} eventId={eventId} onEventChange={setEventId} />}
          </div>
        </div>
      </section>

      {/* 3. Upcoming Event Spotlight + Live Countdown */}
      <section
        id="events"
        style={{
          background: 'var(--navy)',
          color: '#fff',
          padding: '64px 0',
          borderTop: '4px solid var(--yellow)',
          borderBottom: '4px solid var(--red)',
        }}
      >
        <div className="wrap">
          <p style={{ fontSize: 12, fontWeight: 700, letterSpacing: 1.6, textTransform: 'uppercase', color: 'var(--yellow)', margin: '0 0 8px' }}>
            Upcoming Event
          </p>
          {ev ? (
            <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between', gap: 36 }}>
              <div style={{ flex: '1 1 460px', display: 'grid', gap: 12, justifyItems: 'start' }}>
                <span className="date">{fmtDate(ev.date)} · 10:00 AM</span>
                <h2 style={{ color: '#fff', fontSize: 'clamp(26px, 3.6vw, 40px)', margin: 0 }}>
                  {ev.title}
                </h2>
                <p style={{ margin: 0, color: '#cbd3f0', maxWidth: '58ch', fontSize: 16 }}>
                  {ev.description}
                </p>
                <p style={{ margin: 0, color: 'var(--yellow)', fontWeight: 700 }}>
                  {ev.venue} · {inr(ev.fee)} · ~500 expected
                </p>
                <button className="btn" onClick={() => choose(ev)} style={{ marginTop: 6 }}>
                  Join Event
                </button>
              </div>
              <div style={{ flex: '0 1 auto' }}>
                <Countdown date={ev.date} dark />
              </div>
            </div>
          ) : (
            <p style={{ color: '#cbd3f0' }}>New events will be announced here soon.</p>
          )}
        </div>
      </section>

      {/* 4. Typewriter Take Action Banner */}
      <section className="block" style={{ textAlign: 'center', padding: '56px 0' }}>
        <div className="wrap">
          <p style={{ fontSize: 12, fontWeight: 700, letterSpacing: 1.6, textTransform: 'uppercase', color: 'var(--muted)', margin: '0 0 8px' }}>
            Take Action
          </p>
          <h2 style={{ fontSize: 'clamp(28px, 4.5vw, 52px)', letterSpacing: -1, textTransform: 'uppercase', marginBottom: 20 }}>
            Explore{' '}
            <span style={{ color: 'var(--red)' }}>
              {words[wordIdx].slice(0, charIdx)}
            </span>
            <span className="typewriter-cursor" aria-hidden="true" />{' '}
            Today
          </h2>
          <a href="#register" className="btn alt" style={{ padding: '13px 28px' }}>
            Get Your Pass
          </a>
        </div>
      </section>

      {/* 6. Feedback Section */}
      <section className="block" id="feedback">
        <div className="wrap two">
          <div>
            <h2>Tell us how it went</h2>
            <p className="lead">
              Attended an nConnect event? Your ratings and suggestions shape what we run next.
            </p>
          </div>
          <div>
            {user ? (
              <div>
                <FeedbackForm events={attended} />
              </div>
            ) : (
              <p style={{ marginTop: 8 }}>
                Log in with the account you registered with to share feedback.
                <br />
                <br />
                <Link className="btn alt" href="/login">Log in</Link>
              </p>
            )}
          </div>
        </div>
      </section>

      <Footer />
    </>
  );
}
