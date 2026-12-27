import { Check, HeartHandshake, Sparkles } from 'lucide-react';
import facialImg from '../assets/images/service-facial.jpg';
import makeupImg from '../assets/images/service-makeup.jpg';
import { STUDIO_PILLARS } from '../data/salonData';

export default function AboutSection({ onBookClick }) {
  return (
    <section id="about" className="about section-padding">
      <div className="container about__grid">
        <div className="about__visuals reveal">
          <div className="about__frame about__frame--main">
            <img
              src={makeupImg}
              alt="Radiant bridal soft-glam makeup artistry at Glamour Glow Beauty Studio"
              loading="lazy"
            />
          </div>
          <div className="about__frame about__frame--accent">
            <img
              src={facialImg}
              alt="Rose quartz facial tools and botanical serums on marble"
              loading="lazy"
            />
          </div>
          <div className="about__badge">
            <Sparkles size={18} aria-hidden="true" />
            <div>
              <strong>10+ Years</strong>
              <span>of Artistry &amp; Care</span>
            </div>
          </div>
        </div>

        <div className="about__copy reveal reveal-delay-1">
          <span className="eyebrow">
            <HeartHandshake size={14} aria-hidden="true" /> Our Philosophy
          </span>
          <h2 className="section-heading">
            Where Quiet Luxury Meets <em>Effortless Radiance</em>
          </h2>
          <p className="section-lead">
            At Glamour Glow Beauty Studio, beauty is never rushed. Every treatment is designed as a
            calming ritual—combining modern aesthetic techniques, gentle botanicals, and attentive
            one-on-one artistry so you leave glowing from the inside out.
          </p>

          <ul className="about__pillars">
            {STUDIO_PILLARS.map((pillar) => (
              <li key={pillar.title} className="about__pillar">
                <span className="about__pillar-icon" aria-hidden="true">
                  <Check size={16} />
                </span>
                <div>
                  <h3>{pillar.title}</h3>
                  <p>{pillar.description}</p>
                </div>
              </li>
            ))}
          </ul>

          <div className="about__cta-row">
            <button type="button" className="btn-primary" onClick={() => onBookClick()}>
              Book Your Slot
            </button>
            <span className="about__note">Complimentary 15-min consultation with every visit</span>
          </div>
        </div>
      </div>
    </section>
  );
}
