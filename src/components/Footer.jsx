import { Heart, Sparkles } from 'lucide-react';
import { Link } from 'react-router-dom';
import { STUDIO_INFO } from '../data/salonData';

const CURRENT_YEAR = new Date().getFullYear();

export default function Footer({ onBookClick }) {
  return (
    <footer className="footer">
      <div className="container footer__inner">
        <div className="footer__brand">
          <div className="navbar__brand">
            <span className="navbar__monogram" aria-hidden="true">
              GG
            </span>
            <span className="navbar__brand-text">
              <span className="navbar__title">{STUDIO_INFO.name}</span>
              <span className="navbar__subtitle">{STUDIO_INFO.tagline}</span>
            </span>
          </div>
          <p className="footer__about">
            A calm pink, cream, and rose-gold sanctuary dedicated to luminous skin, effortless
            hair, and unforgettable bridal artistry.
          </p>
        </div>

        <div className="footer__links">
          <h4>Explore</h4>
          <a href="#home">Home</a>
          <a href="#about">About</a>
          <a href="#services">Services</a>
          <a href="#contact">Contact</a>
          <Link to="/admin">Admin Portal</Link>
        </div>

        <div className="footer__cta-col">
          <h4>Appointments</h4>
          <p>{STUDIO_INFO.address}</p>
          <p>{STUDIO_INFO.phone}</p>
          <button type="button" className="btn-primary footer__btn" onClick={() => onBookClick()}>
            <Sparkles size={15} aria-hidden="true" />
            <span>Book Your Slot</span>
          </button>
        </div>
      </div>

      <div className="footer__bottom">
        <div className="container footer__bottom-inner">
          <p>© {CURRENT_YEAR} {STUDIO_INFO.name}. All rights reserved.</p>
          <p className="footer__love">
            Crafted with <Heart size={13} fill="currentColor" aria-hidden="true" /> for timeless
            confidence
          </p>
        </div>
      </div>
    </footer>
  );
}
