import { useState } from 'react';
import { Clock, Mail, MapPin, Phone, Send, CheckCircle2 } from 'lucide-react';
import { STUDIO_INFO } from '../data/salonData';

export default function ContactSection({ onBookClick }) {
  const [sent, setSent] = useState(false);
  const [inquiry, setInquiry] = useState({ name: '', email: '', message: '' });

  const handleInquirySubmit = (event) => {
    event.preventDefault();
    setSent(true);
    setInquiry({ name: '', email: '', message: '' });
  };

  return (
    <section id="contact" className="contact section-padding">
      <div className="container contact__grid">
        <div className="contact__info reveal">
          <span className="eyebrow">Visit &amp; Connect</span>
          <h2 className="section-heading">
            Step Into <em>{STUDIO_INFO.shortName}</em>
          </h2>
          <p className="section-lead">
            Have a question about bridal packages, skin consultations, or group bookings? Reach
            out to our concierge or reserve your slot directly.
          </p>

          <div className="contact__cards">
            <div className="contact__detail">
              <span className="contact__icon" aria-hidden="true">
                <MapPin size={19} />
              </span>
              <div>
                <strong>Studio Address</strong>
                <p>{STUDIO_INFO.address}</p>
              </div>
            </div>

            <div className="contact__detail">
              <span className="contact__icon" aria-hidden="true">
                <Phone size={19} />
              </span>
              <div>
                <strong>Concierge Line</strong>
                <p>{STUDIO_INFO.phone}</p>
              </div>
            </div>

            <div className="contact__detail">
              <span className="contact__icon" aria-hidden="true">
                <Mail size={19} />
              </span>
              <div>
                <strong>Email Us</strong>
                <p>{STUDIO_INFO.email}</p>
              </div>
            </div>

            <div className="contact__detail">
              <span className="contact__icon" aria-hidden="true">
                <Clock size={19} />
              </span>
              <div>
                <strong>Studio Hours</strong>
                <ul className="contact__hours">
                  {STUDIO_INFO.hours.map((item) => (
                    <li key={item.days}>
                      <span>{item.days}:</span> <strong>{item.time}</strong>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </div>
        </div>

        <div className="contact__form-card reveal reveal-delay-1">
          {sent ? (
            <div className="contact__sent">
              <CheckCircle2 size={36} aria-hidden="true" />
              <h3>Message Received</h3>
              <p>
                Thank you for reaching out to Glamour Glow Beauty Studio. Our concierge will reply
                within a few hours.
              </p>
              <div className="contact__sent-actions">
                <button type="button" className="btn-primary" onClick={() => onBookClick()}>
                  Book Your Slot
                </button>
                <button type="button" className="btn-secondary" onClick={() => setSent(false)}>
                  Send Another Note
                </button>
              </div>
            </div>
          ) : (
            <form onSubmit={handleInquirySubmit} className="contact__form">
              <h3>Send a Quick Inquiry</h3>
              <p>Ask about bridal trials, custom packages, or availability.</p>

              <div className="form-group">
                <label htmlFor="contact-name">Your Name</label>
                <input
                  id="contact-name"
                  type="text"
                  required
                  placeholder="Enter your name"
                  value={inquiry.name}
                  onChange={(e) => setInquiry({ ...inquiry, name: e.target.value })}
                />
              </div>

              <div className="form-group">
                <label htmlFor="contact-email">Email Address</label>
                <input
                  id="contact-email"
                  type="email"
                  required
                  placeholder="you@example.com"
                  value={inquiry.email}
                  onChange={(e) => setInquiry({ ...inquiry, email: e.target.value })}
                />
              </div>

              <div className="form-group">
                <label htmlFor="contact-message">How Can We Help?</label>
                <textarea
                  id="contact-message"
                  rows="4"
                  required
                  placeholder="Tell us about your event date or preferred treatment..."
                  value={inquiry.message}
                  onChange={(e) => setInquiry({ ...inquiry, message: e.target.value })}
                />
              </div>

              <button type="submit" className="btn-primary contact__submit">
                <Send size={16} aria-hidden="true" />
                <span>Send Message</span>
              </button>
            </form>
          )}
        </div>
      </div>
    </section>
  );
}
