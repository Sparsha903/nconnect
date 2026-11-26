'use client';
import Navbar from '../../components/Navbar';
import Footer from '../../components/Footer';

const offers = [
  ['Industry interaction', 'Connect with professionals and gain practical insights from the IT industry.', 'var(--red)'],
  ['Knowledge exchange', 'Learn from real-world experience and emerging practices.', '#d49e12'],
  ['Career insights', 'Understand industry expectations, career pathways and opportunities.', 'var(--navy)'],
  ['Professional networking', 'Build connections with peers, mentors and industry professionals.', 'var(--red)'],
  ['Growth and collaboration', 'Discover opportunities to learn, collaborate and grow.', '#d49e12'],
];


export default function About() {
  return (
    <>
      <Navbar />
      <main className="wrap pad">
        <div className="two" style={{ alignItems: 'center', marginBottom: 48 }}>
          <div>
            <h1>About nConnect</h1>
            <p className="lead" style={{ maxWidth: '60ch' }}>
              nConnect is a professional networking and industry-connect initiative by NammaQA. It bridges the gap between aspiring professionals, students, industry experts and technology enthusiasts.
            </p>
            <p style={{ maxWidth: '62ch', color: 'var(--muted)' }}>
              Participants have meaningful conversations, gain industry perspectives, exchange knowledge, explore career possibilities and build professional connections that support long-term growth.
            </p>
          </div>

          <div style={{ position: 'relative', paddingBottom: '56.25%', height: 0, overflow: 'hidden', borderRadius: 14, boxShadow: '0 12px 32px rgba(16,16,76,.12)' }}>
            <iframe
              src="https://www.youtube.com/embed/zgFzopdTWWc?autoplay=1&mute=1&rel=0&playsinline=1"
              title="NammaQA nConnect Trailer"
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
              allowFullScreen
              style={{
                position: 'absolute',
                top: 0,
                left: 0,
                width: '100%',
                height: '100%',
                border: 0,
              }}
            />
          </div>
        </div>

        <section className="block" style={{ paddingBottom: 16 }}>
          <h2 style={{ marginBottom: 24, textAlign: 'center' }}>What nConnect offers</h2>
          <div className="audience-grid offers-grid">
            {offers.map(([title, desc, accent]) => (
              <div key={title} className="audience-card">
                <div className="audience-circle" style={{ background: accent, fontSize: 15, fontWeight: 700, lineHeight: 1.3 }}>
                  <span>{title}</span>
                </div>
                <p className="offer-desc">{desc}</p>
              </div>
            ))}
          </div>
        </section>

      </main>
      <Footer />
    </>
  );
}
