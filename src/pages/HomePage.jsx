import { useEffect, useState } from 'react';
import Navbar from '../components/Navbar';
import Hero from '../components/Hero';
import AboutSection from '../components/AboutSection';
import ServicesSection from '../components/ServicesSection';
import TestimonialsSection from '../components/TestimonialsSection';
import ContactSection from '../components/ContactSection';
import Footer from '../components/Footer';
import BookingModal from '../components/BookingModal';

export default function HomePage() {
  const [bookingOpen, setBookingOpen] = useState(false);
  const [selectedServiceId, setSelectedServiceId] = useState(null);

  useEffect(() => {
    const revealEls = document.querySelectorAll('.reveal');
    if (!('IntersectionObserver' in window)) {
      revealEls.forEach((el) => el.classList.add('is-visible'));
      return undefined;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.14, rootMargin: '0px 0px -30px 0px' }
    );

    revealEls.forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, []);

  const openBooking = (serviceId = null) => {
    setSelectedServiceId(serviceId);
    setBookingOpen(true);
  };

  return (
    <div className="page-shell">
      <Navbar onBookClick={openBooking} />
      <main>
        <Hero onBookClick={openBooking} />
        <AboutSection onBookClick={openBooking} />
        <ServicesSection onBookClick={openBooking} />
        <TestimonialsSection onBookClick={openBooking} />
        <ContactSection onBookClick={openBooking} />
      </main>
      <Footer onBookClick={openBooking} />
      {bookingOpen && (
        <BookingModal
          key={selectedServiceId || 'default'}
          initialServiceId={selectedServiceId}
          onClose={() => setBookingOpen(false)}
        />
      )}
    </div>
  );
}
