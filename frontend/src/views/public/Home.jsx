'use client';
import { useEffect, useState } from 'react';
import Link from 'next/link';
import Navbar from '../../components/Navbar';
import Footer from '../../components/Footer';
import FeedbackForm from '../../components/FeedbackForm';
import VideoTestimonials from '../../components/VideoTestimonials';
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
  const [regs, setRegs] = useState([]);
  const [attended, setAttended] = useState([]);
  const [loadErr, setLoadErr] = useState('');

  // Typewriter state
  const [wordIdx, setWordIdx] = useState(0);
  const [charIdx, setCharIdx] = useState(0);
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    getEvents('upcoming')
      .then((e) => setEvents(e))
      .catch(() => setLoadErr('Could not load events. Please refresh.'));
  }, []);

  useEffect(() => {
    if (user) {
      myRegistrations()
        .then((r) => {
          setRegs(r.filter((x) => x.status !== 'cancelled'));
          setAttended(r.filter((x) => x.status === 'confirmed' && x.event).map((x) => x.event));
        })
        .catch(() => {});
    } else {
      setRegs([]);
      setAttended([]);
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

  const ev = events[0];
  const isRegistered = Boolean(user && ev && regs.some((r) => (r.event?._id || r.event) === ev._id));

  return (
    <>
      <Navbar />

      {/* 1. Hero: Headline */}
      <section style={{ paddingTop: 28, paddingBottom: 24, overflow: 'hidden' }}>
        <div className="wrap" style={{ textAlign: 'center' }}>
          <h1 style={{ maxWidth: '18ch', margin: '0 auto 12px' }}>
            Turn conversations into opportunities.
          </h1>
          <p className="lead" style={{ margin: '0 auto', maxWidth: '58ch' }}>
            Bringing students, working professionals, and industry experts into one room in Bengaluru.
          </p>
        </div>
      </section>

      {/* 2. Event Info (Left) + Join Event (Right) */}
      <section className="block" id="events" style={{ paddingTop: 12, borderTop: 0 }}>
        <div className="wrap hero" style={{ paddingTop: 0, paddingBottom: 0, alignItems: 'center' }}>
          <div>
            <p style={{ fontSize: 12, fontWeight: 700, letterSpacing: 1.6, textTransform: 'uppercase', color: 'var(--red)', margin: '0 0 8px' }}>
              What to Expect
            </p>
            <h2>One room. Real conversations.</h2>
            <ul className="offers" style={{ marginTop: 18 }}>
              <li><b>Industry interaction</b><span>Insights straight from people working in IT.</span></li>
              <li><b>Career insights</b><span>What hiring teams expect and real paths taken.</span></li>
              <li><b>Professional networking</b><span>Meet peers, mentors, and industry leaders.</span></li>
            </ul>
            <p style={{ marginTop: 18 }}>
              <Link href="/about" style={{ fontWeight: 700, color: 'var(--navy)', textDecoration: 'underline', textUnderlineOffset: 4 }}>
                More about nConnect
              </Link>
            </p>
          </div>

          <div style={{ padding: '8px 0 8px 16px' }}>
            <p style={{ fontSize: 11, fontWeight: 700, letterSpacing: 1.6, textTransform: 'uppercase', color: 'var(--muted)', margin: '0 0 10px' }}>
              Next Edition
            </p>
            {loadErr ? (
              <div className="err">{loadErr}</div>
            ) : ev ? (
              <div style={{ display: 'grid', gap: 14, justifyItems: 'start' }}>
                <span className="date">{fmtDate(ev.date)} · 10:00 AM</span>
                <h2 style={{ color: 'var(--navy)', fontSize: 'clamp(22px, 2.4vw, 28px)', margin: 0, lineHeight: 1.25 }}>
                  {ev.title}
                </h2>
                <p style={{ margin: 0, color: 'var(--muted)', fontWeight: 600, fontSize: 15 }}>
                  {ev.venue} &nbsp;·&nbsp; {inr(ev.fee)} &nbsp;·&nbsp; ~{ev.capacity || 500} seats
                </p>
                {isRegistered && ev.date && <Countdown date={ev.date} />}
                <Link className="btn" href={isRegistered ? '/dashboard/passes' : '/register'} style={{ marginTop: 4 }}>
                  {isRegistered ? 'View Pass' : 'Join Event'}
                </Link>
              </div>
            ) : (
              <p style={{ color: 'var(--muted)', margin: 0 }}>New events will be announced here soon.</p>
            )}
          </div>
        </div>
      </section>

      {/* 3. Scrolling Marquee */}
      <div className="marquee-wrap" aria-hidden="true">
        <div className="marquee-track">
          {[...marqueeText, ...marqueeText, ...marqueeText].map((item, i) => (
            <span key={i} className="marquee-item">
              {item} <span className="marquee-dot">•</span>
            </span>
          ))}
        </div>
      </div>

      {/* 4. Past Attendee Video Feedback */}
      <VideoTestimonials />

      {/* 4. Typewriter Take Action Banner */}
      <section className="block" style={{ textAlign: 'center', padding: '56px 0', borderTop: 0 }}>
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
          <Link href={isRegistered ? '/dashboard/passes' : '/register'} className="btn alt" style={{ padding: '13px 28px' }}>
            {isRegistered ? 'View Pass' : 'Get Your Pass'}
          </Link>
        </div>
      </section>

      {/* 6. Feedback Section */}
      <section className="block" id="feedback" style={{ borderTop: 0 }}>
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
