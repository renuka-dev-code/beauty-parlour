import { useEffect, useState } from 'react';
import { Menu, Sparkles, X } from 'lucide-react';
import { STUDIO_INFO } from '../data/salonData';

const NAV_LINKS = [
  { label: 'Home', href: '#home' },
  { label: 'About', href: '#about' },
  { label: 'Services', href: '#services' },
  { label: 'Contact', href: '#contact' },
];

export default function Navbar({ onBookClick }) {
  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [activeSection, setActiveSection] = useState('home');

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 24);

      const sections = ['home', 'about', 'services', 'contact'];
      const offset = 140;
      for (let i = sections.length - 1; i >= 0; i -= 1) {
        const el = document.getElementById(sections[i]);
        if (el && window.scrollY + offset >= el.offsetTop) {
          setActiveSection(sections[i]);
          break;
        }
      }
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    handleScroll();
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const handleNavClick = (href) => {
    setMenuOpen(false);
    const id = href.replace('#', '');
    setActiveSection(id);
  };

  return (
    <header className={`navbar ${scrolled ? 'navbar--scrolled' : ''}`}>
      <div className="container navbar__inner">
        <a href="#home" className="navbar__brand" onClick={() => handleNavClick('#home')}>
          <span className="navbar__monogram" aria-hidden="true">
            GG
          </span>
          <span className="navbar__brand-text">
            <span className="navbar__title">{STUDIO_INFO.shortName}</span>
            <span className="navbar__subtitle">Beauty Studio</span>
          </span>
        </a>

        <nav className="navbar__links" aria-label="Primary navigation">
          {NAV_LINKS.map((link) => {
            const isActive = activeSection === link.href.slice(1);
            return (
              <a
                key={link.href}
                href={link.href}
                onClick={() => handleNavClick(link.href)}
                className={`navbar__link ${isActive ? 'navbar__link--active' : ''}`}
              >
                {link.label}
              </a>
            );
          })}
        </nav>

        <div className="navbar__actions">
          <button type="button" className="btn-primary navbar__cta" onClick={() => onBookClick()}>
            <Sparkles size={16} aria-hidden="true" />
            <span>Book Your Slot</span>
          </button>

          <button
            type="button"
            className="navbar__toggle"
            aria-label={menuOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={menuOpen}
            onClick={() => setMenuOpen((prev) => !prev)}
          >
            {menuOpen ? <X size={22} /> : <Menu size={22} />}
          </button>
        </div>
      </div>

      {/* Mobile Drawer */}
      <div className={`mobile-drawer ${menuOpen ? 'mobile-drawer--open' : ''}`}>
        <nav className="mobile-drawer__nav" aria-label="Mobile navigation">
          {NAV_LINKS.map((link) => (
            <a
              key={link.href}
              href={link.href}
              className="mobile-drawer__link"
              onClick={() => handleNavClick(link.href)}
            >
              {link.label}
            </a>
          ))}
          <button
            type="button"
            className="btn-primary mobile-drawer__cta"
            onClick={() => {
              setMenuOpen(false);
              onBookClick();
            }}
          >
            <Sparkles size={16} aria-hidden="true" />
            <span>Book Your Slot</span>
          </button>
        </nav>
      </div>
    </header>
  );
}
