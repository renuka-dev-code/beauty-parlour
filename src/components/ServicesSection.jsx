import { useState } from 'react';
import { ArrowUpRight, Clock, Sparkles } from 'lucide-react';
import { SALON_SERVICES, SERVICE_CATEGORIES } from '../data/salonData';
import hairImg from '../assets/images/service-hair.jpg';
import makeupImg from '../assets/images/service-makeup.jpg';
import facialImg from '../assets/images/service-facial.jpg';
import nailsImg from '../assets/images/service-nails.jpg';

const SERVICE_IMAGES = {
  hair: hairImg,
  makeup: makeupImg,
  facial: facialImg,
  nails: nailsImg,
};

export default function ServicesSection({ onBookClick }) {
  const [activeCategory, setActiveCategory] = useState('All');

  const filteredServices =
    activeCategory === 'All'
      ? SALON_SERVICES
      : SALON_SERVICES.filter((service) => service.category === activeCategory);

  return (
    <section id="services" className="services section-padding">
      <div className="container">
        <div className="services__header reveal">
          <div>
            <span className="eyebrow">
              <Sparkles size={14} aria-hidden="true" /> Signature Treatments
            </span>
            <h2 className="section-heading">
              Curated Services for <em>Every Glow</em>
            </h2>
            <p className="section-lead">
              Indulge in bespoke hair styling, luminous bridal makeup, rose-quartz skincare, and
              precision nail artistry.
            </p>
          </div>

          <div className="services__filters" role="tablist" aria-label="Filter salon services">
            {SERVICE_CATEGORIES.map((category) => (
              <button
                key={category}
                type="button"
                role="tab"
                aria-selected={activeCategory === category}
                className={`filter-pill ${activeCategory === category ? 'filter-pill--active' : ''}`}
                onClick={() => setActiveCategory(category)}
              >
                {category}
              </button>
            ))}
          </div>
        </div>

        <div className="services__grid reveal">
          {filteredServices.map((service) => (
            <article key={service.id} className="service-card service-card--enter">
              <div className="service-card__media">
                <img
                  src={SERVICE_IMAGES[service.imageKey]}
                  alt={service.title}
                  loading="lazy"
                />
                <span className="service-card__badge">{service.badge}</span>
                <span className="service-card__category">{service.category}</span>
              </div>

              <div className="service-card__body">
                <div className="service-card__meta">
                  <span className="service-card__duration">
                    <Clock size={14} aria-hidden="true" /> {service.duration}
                  </span>
                  <span className="service-card__price">{service.price}</span>
                </div>

                <h3 className="service-card__title">{service.title}</h3>
                <p className="service-card__desc">{service.description}</p>

                <button
                  type="button"
                  className="service-card__action"
                  onClick={() => onBookClick(service.id)}
                >
                  <span>Book Your Slot</span>
                  <ArrowUpRight size={16} aria-hidden="true" />
                </button>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
