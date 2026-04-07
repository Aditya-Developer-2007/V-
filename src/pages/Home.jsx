import React from 'react';
import { Link } from 'react-router-dom';
import { MapPin, FileSearch, TrendingUp, Shield, Zap, Users, ArrowRight, CheckCircle } from 'lucide-react';
import './Home.css';

const features = [
  {
    icon: MapPin,
    color: '#0EA5E9',
    bg: '#E0F2FE',
    title: 'Map View',
    desc: 'Find pharmacies within 500m with live stock and cash prices on an interactive map.',
    link: '/map',
    bullets: ['Live stock nearby', 'Cash price pins', '500m radius scan', 'Compare instantly'],
  },
  {
    icon: FileSearch,
    color: '#10B981',
    bg: '#D1FAE5',
    title: 'Bill-Check Audit',
    desc: 'Scan your hospital bill via OCR. We flag overcharges against NPPA legal ceilings.',
    link: '/bill-audit',
    bullets: ['OCR camera scan', 'Over-MRP flagged red', 'Legal ceiling check', 'NPPA price verify'],
  },
  {
    icon: TrendingUp,
    color: '#8B5CF6',
    bg: '#EDE9FE',
    title: 'Savings Wall',
    desc: 'Track your monthly savings, switch to generics, and share your wins.',
    link: '/savings',
    bullets: ['Monthly savings dash', 'Generic alternatives', '₹5,200 saved proof', 'Share your savings'],
  },
];

const stats = [
  { number: '8.5L+', label: 'Pharmacies Indexed' },
  { number: '2.5L+', label: 'Medicine SKUs' },
  { number: '50–80%', label: 'Avg. Cost Reduction' },
  { number: '<100ms', label: 'Search Latency' },
];

export default function Home() {
  return (
    <div className="home">
      {/* Hero */}
      <section className="hero">
        <div className="hero-inner">
          <div className="hero-badge">
            <span>🇮🇳</span> India's First Hyper-Local Price &amp; Bill Watchdog
          </div>
          <h1 className="hero-title">
            Know the <span className="highlight">Real Price</span> of<br />
            Every Medicine. Every Time.
          </h1>
          <p className="hero-subtitle">
            Mr. Sharma pays ₹3,000 for brands while a ₹400 generic sits 500m away — invisible to him.
            Vedyam changes that, powered by NPPA data &amp; real-time pharmacy prices.
          </p>
          <div className="hero-actions">
            <Link to="/map" className="btn btn-primary btn-lg">
              <MapPin size={18} /> Find Pharmacies Nearby
            </Link>
            <Link to="/bill-audit" className="btn btn-outline btn-lg">
              <FileSearch size={18} /> Audit My Bill
            </Link>
          </div>
          <div className="hero-trust">
            <span><Shield size={14} /> Section 79, IT Act Compliant</span>
            <span><CheckCircle size={14} /> NPPA Price Verified</span>
            <span><Zap size={14} /> MERN Stack Powered</span>
          </div>
        </div>
        <div className="hero-visual">
          <div className="price-card floating">
            <div className="price-card-label">💊 Azithromycin 500mg</div>
            <div className="price-row brand">
              <span>Brand (Zithromax)</span>
              <span className="price-bad">₹480</span>
            </div>
            <div className="price-row generic">
              <span>Generic (Azee – Cipla)</span>
              <span className="price-good">₹140</span>
            </div>
            <div className="price-savings">You save ₹340 · 71% less</div>
          </div>
          <div className="alert-card floating-slow">
            <span className="alert-icon">🚨</span>
            <div>
              <div className="alert-title">Bill Overcharge Detected</div>
              <div className="alert-sub">Pantoprazole charged ₹200 vs NPPA ceiling ₹140</div>
            </div>
          </div>
        </div>
      </section>

      {/* Stats */}
      <section className="stats-section">
        <div className="page-container">
          <div className="stats-grid">
            {stats.map((s, i) => (
              <div key={i} className="stat-card">
                <div className="stat-number">{s.number}</div>
                <div className="stat-label">{s.label}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Features */}
      <section className="features-section">
        <div className="page-container">
          <div className="section-header">
            <h2>Transparency as a Service</h2>
            <p>Three high-fidelity product experiences that turn opacity into insight.</p>
          </div>
          <div className="features-grid">
            {features.map((f, i) => (
              <div key={i} className="feature-card">
                <div className="feature-icon" style={{ background: f.bg, color: f.color }}>
                  <f.icon size={26} />
                </div>
                <h3>{f.title}</h3>
                <p>{f.desc}</p>
                <ul className="feature-bullets">
                  {f.bullets.map((b, j) => (
                    <li key={j}><CheckCircle size={14} color={f.color} /> {b}</li>
                  ))}
                </ul>
                <Link to={f.link} className="feature-link" style={{ color: f.color }}>
                  Try it now <ArrowRight size={15} />
                </Link>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Track Alignment */}
      <section className="mission-section">
        <div className="page-container">
          <div className="mission-inner">
            <div className="mission-text">
              <div className="mission-tag">🎯 Built for Bharat's Goals</div>
              <h2>Vedyam is not just a product — it is a policy instrument.</h2>
              <p>Aligned with India's digital health mission, NPPA regulations, and the Digital India initiative.</p>
              <div className="mission-points">
                <div className="mission-point">
                  <Users size={20} color="#0EA5E9" />
                  <div>
                    <strong>Democratization</strong>
                    <span>NPPA legal ceiling prices on every smartphone — no pharmacist gatekeeping.</span>
                  </div>
                </div>
                <div className="mission-point">
                  <Shield size={20} color="#10B981" />
                  <div>
                    <strong>Citizen-First</strong>
                    <span>A Patient Advocate that fights overcharging and validates every hospital bill line by line.</span>
                  </div>
                </div>
                <div className="mission-point">
                  <Zap size={20} color="#8B5CF6" />
                  <div>
                    <strong>Affordability</strong>
                    <span>Cuts medicine costs by 50–80% by surfacing generic alternatives instantly.</span>
                  </div>
                </div>
              </div>
            </div>
            <div className="mission-badges">
              <div className="mission-badge"><span>🇮🇳</span><strong>Digital India</strong><small>Aligned</small></div>
              <div className="mission-badge"><span>⚖️</span><strong>NPPA Prices</strong><small>Enforced</small></div>
              <div className="mission-badge"><span>🔒</span><strong>IT Act S.79</strong><small>Compliant</small></div>
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="footer">
        <div className="page-container">
          <div className="footer-inner">
            <div>
              <strong>Vedyam</strong> — Saving Families, One Bill at a Time.
            </div>
            <div className="footer-team">
              Team Logic Labs · Aditya Saini · Krishna Kumar · Arth Rana · Ronak Samal
            </div>
            <div className="footer-tech">Built on MERN Stack · Tesseract.js OCR · MongoDB Atlas</div>
          </div>
        </div>
      </footer>
    </div>
  );
}
