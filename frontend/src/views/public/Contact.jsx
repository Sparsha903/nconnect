'use client';
import Navbar from '../../components/Navbar';
import Footer from '../../components/Footer';

const contacts = [
  {
    label: '+91 9741900500',
    href: 'tel:+919741900500',
    icon: (
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z" />
      </svg>
    ),
  },
  {
    label: 'contactus@wizzybox.com',
    href: 'mailto:contactus@wizzybox.com',
    icon: (
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <rect width="20" height="16" x="2" y="4" rx="2" />
        <path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7" />
      </svg>
    ),
  },
  {
    label: 'www.wizzybox.com',
    href: 'https://www.wizzybox.com',
    external: true,
    icon: (
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71" />
        <path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71" />
      </svg>
    ),
  },
  {
    label: 'LinkedIn',
    href: 'https://www.linkedin.com/company/wizzybox/',
    external: true,
    icon: (
      <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
        <path d="M19 3a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h14m-.5 15.5v-5.3a3.26 3.26 0 0 0-3.26-3.26c-.85 0-1.84.52-2.28 1.3v-1.11h-2.79v8.37h2.79v-4.93c0-.77.62-1.4 1.39-1.4a1.4 1.4 0 0 1 1.4 1.4v4.93h2.75M6.88 8.56a1.68 1.68 0 0 0 1.68-1.68c0-.93-.75-1.69-1.68-1.69a1.69 1.69 0 0 0-1.69 1.69c0 .93.76 1.68 1.69 1.68m1.39 9.94v-8.37H5.5v8.37h2.77z" />
      </svg>
    ),
  },
];

const locations = [
  {
    city: 'BENGALURU',
    badgeBg: 'var(--navy)',
    badgeColor: 'var(--on-navy)',
    branch: 'Naagarabhaavi branch',
    address: '1st Floor, #940, Above Skanda Interiors, Near Deepa Complex, Papreddy Palya, 2nd Stage, Naagarabhaavi, Bengaluru, Karnataka 560072',
  },
  {
    city: 'MYSURU',
    badgeBg: 'var(--red)',
    badgeColor: '#fff',
    branch: 'Saraswathipuram branch',
    address: '823/D, Sri Jayachamarajendra College of Engineering Rd, Near Ganesh Bhandar, Saraswathipuram, TK Layout, Mysuru, Karnataka 570009 — Opp Andhra Mess, above JN Ayurvedic Hospital',
  },
];

export default function Contact() {
  return (
    <>
      <Navbar />
      <main className="wrap pad">
        <h1>Contact us</h1>
        <p>
          Questions about registration, payments or certificates? Reach the NammaQA / WizzyBox team and include your registration ID.
        </p>

        <div
          style={{
            marginTop: 24,
            paddingBottom: 28,
            borderBottom: '1px solid var(--line)',
            display: 'flex',
            flexWrap: 'wrap',
            gap: '18px 36px',
            alignItems: 'center',
          }}
        >
          {contacts.map((c) => (
            <a
              key={c.label}
              href={c.href}
              target={c.external ? '_blank' : undefined}
              rel={c.external ? 'noopener noreferrer' : undefined}
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: 8,
                fontWeight: 600,
                textDecoration: 'underline',
                textUnderlineOffset: 3,
              }}
            >
              {c.icon}
              <span>{c.label}</span>
            </a>
          ))}
        </div>

        <h2 style={{ marginTop: 36, marginBottom: 20 }}>Our Locations</h2>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: 32 }}>
          {locations.map((loc) => (
            <div key={loc.branch} style={{ paddingLeft: 18, borderLeft: `4px solid ${loc.badgeBg}` }}>
              <span
                style={{
                  display: 'inline-block',
                  background: loc.badgeBg,
                  color: loc.badgeColor,
                  fontSize: 12,
                  fontWeight: 700,
                  letterSpacing: 0.8,
                  padding: '4px 12px',
                  borderRadius: 999,
                  marginBottom: 10,
                }}
              >
                {loc.city}
              </span>
              <h3 style={{ marginBottom: 6 }}>{loc.branch}</h3>
              <p className="muted" style={{ margin: '0 0 10px', fontSize: 15 }}>
                {loc.address}
              </p>
              <a
                href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(loc.address)}`}
                target="_blank"
                rel="noopener noreferrer"
                style={{ fontSize: 14, fontWeight: 600 }}
              >
                Open in Google Maps →
              </a>
            </div>
          ))}
        </div>
      </main>
      <Footer />
    </>
  );
}
