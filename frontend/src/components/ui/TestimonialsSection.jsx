'use client';
import { TestimonialCard } from './TestimonialCard';

export function TestimonialsSection({ title, description, testimonials, bottomTestimonials }) {
  const rowTwo = bottomTestimonials && bottomTestimonials.length ? bottomTestimonials : [...testimonials].reverse();

  return (
    <section className="greview-section" aria-label="Google reviews of NammaQA">
      <div className="wrap greview-top">
        <h2>{title}</h2>
        <p className="lead" style={{ maxWidth: '54ch', margin: '0 auto' }}>
          {description}
        </p>
      </div>

      <div className="greview-marquee-wrap">
        <div className="greview-marquee-rows">
          {/* Row 1: Right to Left */}
          <div className="greview-marquee-track">
            {[0, 1].map((setIdx) => (
              <div key={setIdx} className="greview-marquee-set" aria-hidden={setIdx === 1}>
                {testimonials.map((t, i) => (
                  <TestimonialCard key={`r1-${setIdx}-${i}`} {...t} />
                ))}
              </div>
            ))}
          </div>

          {/* Row 2: Left to Right */}
          <div className="greview-marquee-track reverse">
            {[0, 1].map((setIdx) => (
              <div key={setIdx} className="greview-marquee-set" aria-hidden={setIdx === 1}>
                {rowTwo.map((t, i) => (
                  <TestimonialCard key={`r2-${setIdx}-${i}`} {...t} />
                ))}
              </div>
            ))}
          </div>
        </div>

        <div className="greview-fade-left" aria-hidden="true" />
        <div className="greview-fade-right" aria-hidden="true" />
      </div>
    </section>
  );
}
