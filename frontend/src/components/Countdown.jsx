'use client';
import { Fragment, useState, useEffect } from 'react';

function pad(n) { return String(n).padStart(2, '0'); }

export default function Countdown({ date, dark = false }) {
  const target = new Date(date).getTime();

  const calc = () => {
    const diff = target - Date.now();
    if (diff <= 0) return null;
    const days    = Math.floor(diff / 86400000);
    const hours   = Math.floor((diff % 86400000) / 3600000);
    const minutes = Math.floor((diff % 3600000)  / 60000);
    const seconds = Math.floor((diff % 60000)    / 1000);
    return { days, hours, minutes, seconds };
  };

  const [t, setT] = useState(calc);

  useEffect(() => {
    const id = setInterval(() => setT(calc()), 1000);
    return () => clearInterval(id);
  }, [date]);

  if (!t) return (
    <div style={{ padding: '12px 0' }}>
      <span style={{ fontSize: 22, fontWeight: 800, color: dark ? 'var(--yellow)' : 'var(--ok)' }}>
        Event is happening today!
      </span>
    </div>
  );

  const units = [['Days', t.days], ['Hours', t.hours], ['Mins', t.minutes], ['Secs', t.seconds]];
  const numColor = dark ? '#fff' : 'var(--navy)';
  const labelColor = dark ? 'rgba(255,255,255,0.68)' : 'var(--muted)';
  const sepColor = dark ? 'var(--yellow)' : 'var(--red)';

  return (
    <div style={{ margin: '12px 0' }}>
      <p style={{
        color: labelColor,
        fontSize: 11,
        margin: '0 0 8px',
        fontWeight: 700,
        letterSpacing: 1.4,
        textTransform: 'uppercase',
      }}>
        Starts in
      </p>
      <div style={{ display: 'inline-flex', alignItems: 'flex-start', gap: 12 }}>
        {units.map(([label, val], i) => (
          <Fragment key={label}>
            <div style={{ textAlign: 'center', minWidth: 44 }}>
              <div style={{
                fontSize: 32,
                fontWeight: 800,
                fontFamily: '"Bricolage Grotesque", sans-serif',
                fontVariantNumeric: 'tabular-nums',
                lineHeight: 1,
                color: numColor,
              }}>
                {pad(val)}
              </div>
              <div style={{
                fontSize: 10,
                marginTop: 6,
                color: labelColor,
                fontWeight: 700,
                letterSpacing: 1.1,
                textTransform: 'uppercase',
              }}>
                {label}
              </div>
            </div>
            {i < units.length - 1 && (
              <span style={{
                fontSize: 26,
                fontWeight: 800,
                lineHeight: 1,
                color: sepColor,
                opacity: 0.75,
                userSelect: 'none',
              }}>
                :
              </span>
            )}
          </Fragment>
        ))}
      </div>
    </div>
  );
}
