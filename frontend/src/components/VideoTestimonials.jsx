'use client';
import { useRef } from 'react';

// Replace `video: ''` with your video file path (e.g. '/videos/feedback-1.mp4') or URL when ready.
const TESTIMONIALS = [
  {
    name: 'Aarav Mehta',
    role: 'QA Engineer, Bengaluru',
    quote: 'The conversations at nConnect gave me clarity on what hiring managers actually look for in automation and testing.',
    video: '',
  },
  {
    name: 'Sneha Kulkarni',
    role: 'Final Year CS Student',
    quote: 'I met two mentors in one afternoon who reviewed my resume and helped me prepare for my first technical interview.',
    video: '',
  },
  {
    name: 'Rohan Nair',
    role: 'SDET II, FinTech',
    quote: 'No fluff, just real people sharing honest experiences from the industry. Easily one of the most useful tech meetups in the city.',
    video: '',
  },
  {
    name: 'Divya Krishnan',
    role: 'Software Developer',
    quote: 'Came alone, left with a solid circle of peers and practical ideas I could apply at work on Monday.',
    video: '',
  },
  {
    name: 'Karthik Rao',
    role: 'Engineering Lead',
    quote: 'Seeing students and experienced engineers in the same room asking sharp questions is what makes nConnect special.',
    video: '',
  },
];

export default function VideoTestimonials() {
  const trackRef = useRef(null);

  const slide = (dir) => {
    const el = trackRef.current;
    if (!el) return;
    el.scrollBy({ left: dir * 320, behavior: 'smooth' });
  };

  return (
    <section className="block" aria-label="Attendee video feedback" style={{ borderTop: 0 }}>
      <div className="wrap">
        <div className="testimonials-head">
          <h2>Voices from nConnect</h2>
          <div className="testimonials-nav">
            <button type="button" className="testimonials-btn" onClick={() => slide(-1)} aria-label="Scroll left">
              &#8592;
            </button>
            <button type="button" className="testimonials-btn" onClick={() => slide(1)} aria-label="Scroll right">
              &#8594;
            </button>
          </div>
        </div>

        <div className="testimonials-track" ref={trackRef}>
          {TESTIMONIALS.map((item, i) => (
            <article key={i} className="testimonial-card">
              <div className="testimonial-media">
                {item.video ? (
                  <video src={item.video} controls playsInline preload="metadata" />
                ) : (
                  <div className="testimonial-placeholder">
                    <span className="testimonial-play" aria-hidden="true">
                      <svg width="22" height="22" viewBox="0 0 24 24" fill="currentColor">
                        <path d="M8 5v14l11-7z" />
                      </svg>
                    </span>
                    <span className="testimonial-soon">Video coming soon</span>
                  </div>
                )}
                <div className="testimonial-overlay">
                  <strong>{item.name}</strong>
                  <span>{item.role}</span>
                </div>
              </div>

              <div className="testimonial-body">
                <span className="testimonial-quote-mark" aria-hidden="true">&ldquo;</span>
                <p>{item.quote}</p>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
