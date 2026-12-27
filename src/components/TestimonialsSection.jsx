import { Quote, Sparkles, Star } from 'lucide-react';
import { TESTIMONIALS } from '../data/salonData';

export default function TestimonialsSection({ onBookClick }) {
  return (
    <section className="testimonials section-padding">
      <div className="container">
        <div className="testimonials__top reveal">
          <span className="eyebrow">
            <Star size={14} aria-hidden="true" /> Client Love
          </span>
          <h2 className="section-heading">
            Adored by Our <em>Glowing Community</em>
          </h2>
        </div>

        <div className="testimonials__grid">
          {TESTIMONIALS.map((item, index) => (
            <blockquote
              key={item.name}
              className={`testimonial-card reveal reveal-delay-${index + 1}`}
            >
              <div className="testimonial-card__stars" aria-label="5 out of 5 stars">
                {[...Array(5)].map((_, starIdx) => (
                  <Star key={starIdx} size={15} fill="currentColor" aria-hidden="true" />
                ))}
              </div>
              <Quote size={26} className="testimonial-card__quote-icon" aria-hidden="true" />
              <p className="testimonial-card__text">“{item.quote}”</p>
              <footer className="testimonial-card__author">
                <strong>{item.name}</strong>
                <span>{item.service}</span>
              </footer>
            </blockquote>
          ))}
        </div>

        <div className="cta-banner reveal">
          <div className="cta-banner__text">
            <span className="eyebrow">Ready to Shine?</span>
            <h3>Reserve Your Private Glow Session Today</h3>
            <p>
              Morning, afternoon, and weekend slots fill quickly. Lock in your preferred artist in
              under a minute.
            </p>
          </div>
          <button type="button" className="btn-primary" onClick={() => onBookClick()}>
            <Sparkles size={17} aria-hidden="true" />
            <span>Book Your Slot</span>
          </button>
        </div>
      </div>
    </section>
  );
}
