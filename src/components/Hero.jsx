import { ArrowRight, Award, CalendarHeart, Flower2, Sparkles, Star } from 'lucide-react';
import heroSalonImg from '../assets/images/hero-salon.jpg';

export default function Hero({ onBookClick }) {
  return (
    <section id="home" className="hero">
      <div className="hero__media" aria-hidden="true">
        <img
          src={heroSalonImg}
          alt="Glamour Glow Beauty Studio luxury salon interior with arched vanity mirrors and blush velvet chairs"
          className="hero__bg-image"
        />
        <div className="hero__overlay" />
        <div className="hero__glow-orb hero__glow-orb--top" />
        <div className="hero__glow-orb hero__glow-orb--bottom" />
      </div>

      <div className="container hero__content-wrap">
        <div className="hero__content hero-animate">
          <span className="eyebrow hero__eyebrow">
            <Sparkles size={14} aria-hidden="true" />
            Luxury Beauty &amp; Wellness Sanctuary
          </span>

          <h1 className="hero__title">Glamour Glow Beauty Studio</h1>

          <p className="hero__tagline">Enhance Your Beauty, Embrace Your Confidence</p>

          <p className="hero__description">
            Step into a serene haven of rose-gold warmth, botanical skincare, and bespoke bridal
            and hair artistry crafted around your natural radiance.
          </p>

          <div className="hero__actions">
            <button type="button" className="btn-primary hero__cta" onClick={() => onBookClick()}>
              <CalendarHeart size={18} aria-hidden="true" />
              <span>Book Your Slot</span>
              <ArrowRight size={17} aria-hidden="true" />
            </button>

            <a href="#services" className="btn-secondary">
              <span>Explore Services</span>
            </a>
          </div>

          <div className="hero__highlights" aria-label="Studio highlights">
            <div className="hero__stat">
              <Star size={17} className="hero__stat-icon" aria-hidden="true" />
              <div>
                <strong>4.9 / 5 Rating</strong>
                <span>1,400+ Happy Clients</span>
              </div>
            </div>
            <div className="hero__stat">
              <Award size={17} className="hero__stat-icon" aria-hidden="true" />
              <div>
                <strong>Master Artists</strong>
                <span>Certified Bridal &amp; Skin Experts</span>
              </div>
            </div>
            <div className="hero__stat">
              <Flower2 size={17} className="hero__stat-icon" aria-hidden="true" />
              <div>
                <strong>Clean Botanicals</strong>
                <span>Cruelty-Free Luxury Care</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
