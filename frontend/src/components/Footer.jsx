'use client';
import Link from 'next/link';

const socials = [
  {
    name: 'X',
    href: 'https://www.wizzybox.com',
    icon: (
      <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
        <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
      </svg>
    ),
  },
  {
    name: 'LinkedIn',
    href: 'https://www.linkedin.com/company/wizzybox/',
    icon: (
      <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
        <path d="M19 3a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h14m-.5 15.5v-5.3a3.26 3.26 0 0 0-3.26-3.26c-.85 0-1.84.52-2.28 1.3v-1.11h-2.79v8.37h2.79v-4.93c0-.77.62-1.4 1.39-1.4a1.4 1.4 0 0 1 1.4 1.4v4.93h2.75M6.88 8.56a1.68 1.68 0 0 0 1.68-1.68c0-.93-.75-1.69-1.68-1.69a1.69 1.69 0 0 0-1.69 1.69c0 .93.76 1.68 1.69 1.68m1.39 9.94v-8.37H5.5v8.37h2.77z" />
      </svg>
    ),
  },
  {
    name: 'Instagram',
    href: 'https://www.wizzybox.com',
    icon: (
      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <rect width="20" height="20" x="2" y="2" rx="5" ry="5" />
        <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
        <line x1="17.5" x2="17.51" y1="6.5" y2="6.5" />
      </svg>
    ),
  },
  {
    name: 'Facebook',
    href: 'https://www.wizzybox.com',
    icon: (
      <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
        <path d="M12 2.04c-5.5 0-10 4.49-10 10.02 0 5 3.66 9.15 8.44 9.9v-7H7.9v-2.9h2.54V9.85c0-2.51 1.49-3.89 3.78-3.89 1.09 0 2.23.19 2.23.19v2.47h-1.26c-1.24 0-1.63.77-1.63 1.56v1.88h2.78l-.45 2.9h-2.33v7a10 10 0 0 0 8.44-9.9c0-5.53-4.5-10.02-10-10.02z" />
      </svg>
    ),
  },
  {
    name: 'YouTube',
    href: 'https://www.wizzybox.com',
    icon: (
      <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
        <path d="M23.5 6.2a3 3 0 0 0-2.1-2.1C19.5 3.5 12 3.5 12 3.5s-7.5 0-9.4.6A3 3 0 0 0 .5 6.2 31.3 31.3 0 0 0 0 12a31.3 31.3 0 0 0 .5 5.8 3 3 0 0 0 2.1 2.1c1.9.6 9.4.6 9.4.6s7.5 0 9.4-.6a3 3 0 0 0 2.1-2.1A31.3 31.3 0 0 0 24 12a31.3 31.3 0 0 0-.5-5.8zM9.6 15.6V8.4l6.3 3.6-6.3 3.6z" />
      </svg>
    ),
  },
  {
    name: 'WhatsApp',
    href: 'tel:+919741900500',
    icon: (
      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d="M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8v.5z" />
      </svg>
    ),
  },
];

export default function Footer() {
  return (
    <footer
      style={{
        background: 'var(--navy)',
        color: '#d4daf2',
        borderTop: '4px solid var(--yellow)',
        padding: '48px 0 24px',
        marginTop: 40,
      }}
    >
      <div className="wrap">
        <div
          style={{
            display: 'flex',
            flexWrap: 'wrap',
            justifyContent: 'space-between',
            gap: 40,
            paddingBottom: 36,
            borderBottom: '1px solid rgba(255,255,255,0.1)',
          }}
        >
          {/* Left: Logo + tagline + socials */}
          <div style={{ maxWidth: 360 }}>
            <Link
              href="/"
              style={{
                display: 'inline-block',
                background: '#fff',
                borderRadius: 999,
                padding: '8px 18px',
                lineHeight: 0,
                marginBottom: 16,
              }}
            >
              <img src="/logo.png" alt="nConnect by NammaQA" style={{ height: 32, display: 'block' }} />
            </Link>
            <p style={{ margin: '0 0 20px', fontSize: 14, lineHeight: 1.6, color: '#a3b1d8' }}>
              Bengaluru&apos;s community-first platform for QA engineers, developers, and future builders.
            </p>
            <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
              {socials.map((s) => (
                <a
                  key={s.name}
                  href={s.href}
                  target={s.href.startsWith('http') ? '_blank' : undefined}
                  rel={s.href.startsWith('http') ? 'noopener noreferrer' : undefined}
                  aria-label={s.name}
                  style={{
                    width: 38,
                    height: 38,
                    borderRadius: 10,
                    background: 'rgba(255,255,255,0.08)',
                    color: '#fff',
                    display: 'inline-flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    textDecoration: 'none',
                  }}
                >
                  {s.icon}
                </a>
              ))}
            </div>
          </div>

          {/* Right: Explore & Company columns */}
          <div style={{ display: 'flex', gap: 64, flexWrap: 'wrap' }}>
            <div>
              <h4 style={{ margin: '0 0 14px', fontSize: 12, letterSpacing: 1.5, color: '#fff', textTransform: 'uppercase' }}>
                Explore
              </h4>
              <ul style={{ listStyle: 'none', padding: 0, margin: 0, display: 'grid', gap: 10, fontSize: 14 }}>
                <li><Link href="/" style={{ color: '#a3b1d8', textDecoration: 'none' }}>Home</Link></li>
                <li><Link href="/#events" style={{ color: '#a3b1d8', textDecoration: 'none' }}>Events</Link></li>
                <li><Link href="/#register" style={{ color: '#a3b1d8', textDecoration: 'none' }}>Register</Link></li>
                <li><Link href="/dashboard" style={{ color: '#a3b1d8', textDecoration: 'none' }}>My Account</Link></li>
              </ul>
            </div>

            <div>
              <h4 style={{ margin: '0 0 14px', fontSize: 12, letterSpacing: 1.5, color: '#fff', textTransform: 'uppercase' }}>
                Company
              </h4>
              <ul style={{ listStyle: 'none', padding: 0, margin: 0, display: 'grid', gap: 10, fontSize: 14 }}>
                <li><Link href="/about" style={{ color: '#a3b1d8', textDecoration: 'none' }}>About</Link></li>
                <li><Link href="/contact" style={{ color: '#a3b1d8', textDecoration: 'none' }}>Reach Out</Link></li>
                <li><a href="https://www.wizzybox.com" target="_blank" rel="noopener noreferrer" style={{ color: '#a3b1d8', textDecoration: 'none' }}>WizzyBox</a></li>
                <li><a href="https://www.linkedin.com/company/wizzybox/" target="_blank" rel="noopener noreferrer" style={{ color: '#a3b1d8', textDecoration: 'none' }}>LinkedIn</a></li>
              </ul>
            </div>
          </div>
        </div>

        {/* Bottom bar */}
        <div
          style={{
            display: 'flex',
            flexWrap: 'wrap',
            justifyContent: 'space-between',
            alignItems: 'center',
            gap: 12,
            paddingTop: 20,
            fontSize: 13,
            color: '#7f8db5',
          }}
        >
          <span>NammaQA · Crafted by Wizzybox · © 2026</span>
          <div style={{ display: 'flex', gap: 20 }}>
            <Link href="/contact" style={{ color: '#7f8db5', textDecoration: 'none' }}>Contact Us</Link>
            <Link href="/about" style={{ color: '#7f8db5', textDecoration: 'none' }}>About</Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
