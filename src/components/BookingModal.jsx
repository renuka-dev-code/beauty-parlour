import { useEffect, useState } from 'react';
import {
  AlertCircle,
  Calendar,
  CheckCircle2,
  Clock,
  Loader2,
  Mail,
  MapPin,
  Phone,
  Sparkles,
  User,
  X,
} from 'lucide-react';
import { SALON_SERVICES, TIME_SLOTS } from '../data/salonData';
import { fetchBookedSlots, saveBookingToSupabase } from '../services/bookingService';
import { sendBookingReceivedEmail } from '../services/emailService';

function getTodayLocalDate() {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, '0');
  const day = String(now.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

const TODAY_LOCAL = getTodayLocalDate();
const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const INDIAN_MOBILE_REGEX = /^[6-9]\d{9}$/;

function validateBookingForm(values) {
  const errors = {};

  if (!values.fullName.trim()) {
    errors.fullName = 'Full name is required.';
  } else if (values.fullName.trim().length < 2) {
    errors.fullName = 'Please enter at least 2 characters for your full name.';
  }

  const email = values.email.trim();
  if (!email) {
    errors.email = 'Gmail address is required.';
  } else if (!EMAIL_REGEX.test(email)) {
    errors.email = 'Please enter a valid email address (e.g. name@gmail.com).';
  }

  const phone = values.phone.trim();
  if (!phone) {
    errors.phone = '10-digit Indian mobile number is required.';
  } else if (!INDIAN_MOBILE_REGEX.test(phone)) {
    errors.phone = 'Enter a valid 10-digit Indian mobile number starting with 6, 7, 8, or 9.';
  }

  if (!values.location.trim()) {
    errors.location = 'Place / location is required.';
  } else if (values.location.trim().length < 2) {
    errors.location = 'Please enter your area or city.';
  }

  if (!values.date) {
    errors.date = 'Appointment date is required.';
  } else if (values.date < TODAY_LOCAL) {
    errors.date = 'Past dates are not allowed. Please select today or a future date.';
  }

  if (!values.time) {
    errors.time = 'Please choose an appointment time.';
  }

  return errors;
}

export default function BookingModal({ initialServiceId, onClose }) {
  const [formData, setFormData] = useState({
    fullName: '',
    email: '',
    phone: '',
    location: '',
    date: '',
    time: '',
  });
  const [errors, setErrors] = useState({});
  const [bookedSlots, setBookedSlots] = useState([]);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState('');
  const [confirmedBooking, setConfirmedBooking] = useState(null);
  const [emailWarning, setEmailWarning] = useState('');

  const selectedService = initialServiceId
    ? SALON_SERVICES.find((item) => item.id === initialServiceId) || null
    : null;

  useEffect(() => {
    const handleKeyDown = (event) => {
      if (event.key === 'Escape' && !isSubmitting) onClose();
    };
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      document.body.style.overflow = '';
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [isSubmitting, onClose]);

  useEffect(() => {
    let active = true;
    if (!formData.date) {
      return undefined;
    }

    fetchBookedSlots(formData.date).then((slots) => {
      if (!active) return;
      setBookedSlots(slots);
      setFormData((prev) => (slots.includes(prev.time) ? { ...prev, time: '' } : prev));
    });

    return () => {
      active = false;
    };
  }, [formData.date]);

  const handleFieldChange = (field, value) => {
    const nextValue = field === 'phone' ? value.replace(/\D/g, '').slice(0, 10) : value;
    setFormData((prev) => ({ ...prev, [field]: nextValue }));

    if (field === 'date' && !nextValue) {
      setBookedSlots([]);
    }

    if (submitError) {
      setSubmitError('');
    }

    if (errors[field]) {
      setErrors((prev) => {
        const updated = { ...prev };
        delete updated[field];
        return updated;
      });
    }
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (isSubmitting) return;

    const validationErrors = validateBookingForm(formData);
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      return;
    }

    const record = {
      id: `GG-${Math.floor(1000 + Math.random() * 9000)}`,
      fullName: formData.fullName.trim(),
      email: formData.email.trim(),
      phone: `+91 ${formData.phone.trim()}`,
      location: formData.location.trim(),
      date: formData.date,
      time: formData.time,
      serviceTitle: selectedService ? selectedService.title : 'Studio Appointment',
      createdAt: new Date().toISOString(),
    };

    setIsSubmitting(true);
    setSubmitError('');
    setEmailWarning('');

    try {
      // 1. Save booking to Supabase first (prevents duplicate slots before sending email)
      await saveBookingToSupabase(record);

      // 2. Keep local history backup
      try {
        const existing = JSON.parse(localStorage.getItem('glamour_glow_bookings') || '[]');
        localStorage.setItem('glamour_glow_bookings', JSON.stringify([record, ...existing]));
      } catch {
        // Ignore storage errors if private mode blocks localStorage
      }

      // 3. Send initial booking-received email (status: Pending) after DB insert succeeds
      try {
        await sendBookingReceivedEmail(record);
      } catch (emailError) {
        setEmailWarning(
          emailError?.message ||
            'Your booking request was saved, but we could not send the acknowledgment email right now.'
        );
      }

      setConfirmedBooking(record);
    } catch (dbError) {
      setSubmitError(
        dbError?.message || 'We could not save your booking right now. Please try again.'
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleBackdropClick = (event) => {
    if (event.target === event.currentTarget && !isSubmitting) {
      onClose();
    }
  };

  return (
    <div
      className="modal-backdrop"
      role="dialog"
      aria-modal="true"
      aria-labelledby="booking-modal-title"
      onClick={handleBackdropClick}
    >
      <div className="modal-card">
        <button
          type="button"
          className="modal-close"
          aria-label="Close booking dialog"
          disabled={isSubmitting}
          onClick={onClose}
        >
          <X size={20} />
        </button>

        {confirmedBooking ? (
          <div className="booking-success" role="status" aria-live="polite">
            <div className="booking-success__icon" aria-hidden="true">
              <CheckCircle2 size={42} />
            </div>
            <span className="eyebrow">Booking Request Received</span>
            <h3 id="booking-modal-title" className="booking-success__title">
              Thank You, {confirmedBooking.fullName}!
            </h3>
            {emailWarning ? (
              <div className="booking-alert booking-alert--inline" role="alert">
                <AlertCircle size={18} aria-hidden="true" />
                <span>{emailWarning}</span>
              </div>
            ) : (
              <p className="booking-success__subtitle">
                Your slot request is currently <strong>Pending</strong>. We have sent an
                acknowledgment email to <strong>{confirmedBooking.email}</strong> and will confirm
                shortly.
              </p>
            )}
            <p className="booking-success__code">Reference ID: #{confirmedBooking.id}</p>

            <div className="booking-summary-box">
              <div>
                <span>Status</span>
                <strong>Pending Studio Approval</strong>
              </div>
              {selectedService && (
                <div>
                  <span>Service</span>
                  <strong>{confirmedBooking.serviceTitle}</strong>
                </div>
              )}
              <div>
                <span>Gmail</span>
                <strong>{confirmedBooking.email}</strong>
              </div>
              <div>
                <span>Mobile</span>
                <strong>{confirmedBooking.phone}</strong>
              </div>
              <div>
                <span>Location</span>
                <strong>{confirmedBooking.location}</strong>
              </div>
              <div>
                <span>Date &amp; Time</span>
                <strong>
                  {confirmedBooking.date} at {confirmedBooking.time}
                </strong>
              </div>
            </div>

            <div className="booking-success__actions">
              <button type="button" className="btn-primary" onClick={onClose}>
                Done
              </button>
            </div>
          </div>
        ) : (
          <>
            <div className="modal-header">
              <span className="eyebrow">
                <Sparkles size={14} aria-hidden="true" /> Book Your Slot
              </span>
              <h3 id="booking-modal-title" className="modal-title">
                Reserve Your Beauty Appointment
              </h3>
              <p className="modal-subtitle">
                Fill in your details below to request your slot and receive an email update.
              </p>
              {selectedService && (
                <div className="modal-selected-service">
                  <span>Selected Treatment:</span>
                  <strong>
                    {selectedService.title} ({selectedService.price})
                  </strong>
                </div>
              )}
            </div>

            <form className="booking-form" onSubmit={handleSubmit} noValidate>
              <div className={`form-group ${errors.fullName ? 'form-group--error' : ''}`}>
                <label htmlFor="booking-fullname">
                  <User size={14} aria-hidden="true" /> Full Name *
                </label>
                <input
                  id="booking-fullname"
                  type="text"
                  required
                  disabled={isSubmitting}
                  placeholder="e.g. Ananya Sharma"
                  value={formData.fullName}
                  aria-invalid={Boolean(errors.fullName)}
                  aria-describedby={errors.fullName ? 'err-fullname' : undefined}
                  onChange={(e) => handleFieldChange('fullName', e.target.value)}
                />
                {errors.fullName && (
                  <span id="err-fullname" className="form-error">
                    {errors.fullName}
                  </span>
                )}
              </div>

              <div className={`form-group ${errors.email ? 'form-group--error' : ''}`}>
                <label htmlFor="booking-email">
                  <Mail size={14} aria-hidden="true" /> Gmail Address *
                </label>
                <input
                  id="booking-email"
                  type="email"
                  required
                  disabled={isSubmitting}
                  placeholder="e.g. ananya.sharma@gmail.com"
                  value={formData.email}
                  aria-invalid={Boolean(errors.email)}
                  aria-describedby={errors.email ? 'err-email' : undefined}
                  onChange={(e) => handleFieldChange('email', e.target.value)}
                />
                {errors.email && (
                  <span id="err-email" className="form-error">
                    {errors.email}
                  </span>
                )}
              </div>

              <div className="form-row">
                <div className={`form-group ${errors.phone ? 'form-group--error' : ''}`}>
                  <label htmlFor="booking-phone">
                    <Phone size={14} aria-hidden="true" /> Phone Number *
                  </label>
                  <div className="phone-input-wrap">
                    <span className="phone-prefix" aria-hidden="true">
                      +91
                    </span>
                    <input
                      id="booking-phone"
                      type="tel"
                      inputMode="numeric"
                      maxLength={10}
                      required
                      disabled={isSubmitting}
                      placeholder="9876543210"
                      value={formData.phone}
                      aria-invalid={Boolean(errors.phone)}
                      aria-describedby={errors.phone ? 'err-phone' : undefined}
                      onChange={(e) => handleFieldChange('phone', e.target.value)}
                    />
                  </div>
                  {errors.phone && (
                    <span id="err-phone" className="form-error">
                      {errors.phone}
                    </span>
                  )}
                </div>

                <div className={`form-group ${errors.location ? 'form-group--error' : ''}`}>
                  <label htmlFor="booking-location">
                    <MapPin size={14} aria-hidden="true" /> Place / Location *
                  </label>
                  <input
                    id="booking-location"
                    type="text"
                    required
                    disabled={isSubmitting}
                    placeholder="e.g. Indiranagar, Bengaluru"
                    value={formData.location}
                    aria-invalid={Boolean(errors.location)}
                    aria-describedby={errors.location ? 'err-location' : undefined}
                    onChange={(e) => handleFieldChange('location', e.target.value)}
                  />
                  {errors.location && (
                    <span id="err-location" className="form-error">
                      {errors.location}
                    </span>
                  )}
                </div>
              </div>

              <div className="form-row">
                <div className={`form-group ${errors.date ? 'form-group--error' : ''}`}>
                  <label htmlFor="booking-date">
                    <Calendar size={14} aria-hidden="true" /> Appointment Date *
                  </label>
                  <input
                    id="booking-date"
                    type="date"
                    min={TODAY_LOCAL}
                    required
                    disabled={isSubmitting}
                    value={formData.date}
                    aria-invalid={Boolean(errors.date)}
                    aria-describedby={errors.date ? 'err-date' : undefined}
                    onChange={(e) => handleFieldChange('date', e.target.value)}
                  />
                  {errors.date && (
                    <span id="err-date" className="form-error">
                      {errors.date}
                    </span>
                  )}
                </div>

                <div className={`form-group ${errors.time ? 'form-group--error' : ''}`}>
                  <label htmlFor="booking-time">
                    <Clock size={14} aria-hidden="true" /> Appointment Time *
                  </label>
                  <select
                    id="booking-time"
                    required
                    disabled={isSubmitting}
                    value={formData.time}
                    aria-invalid={Boolean(errors.time)}
                    aria-describedby={errors.time ? 'err-time' : undefined}
                    onChange={(e) => handleFieldChange('time', e.target.value)}
                  >
                    <option value="">-- Select Time --</option>
                    {TIME_SLOTS.map((slot) => {
                      const isBooked = bookedSlots.includes(slot);
                      return (
                        <option key={slot} value={slot} disabled={isBooked}>
                          {isBooked ? `${slot} (Booked)` : slot}
                        </option>
                      );
                    })}
                  </select>
                  {errors.time && (
                    <span id="err-time" className="form-error">
                      {errors.time}
                    </span>
                  )}
                </div>
              </div>

              {submitError && (
                <div className="booking-alert" role="alert">
                  <AlertCircle size={18} aria-hidden="true" />
                  <span>{submitError}</span>
                </div>
              )}

              <div className="booking-actions">
                <button
                  type="button"
                  className="btn-secondary booking-cancel"
                  disabled={isSubmitting}
                  onClick={onClose}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="btn-primary booking-submit"
                  disabled={isSubmitting}
                >
                  {isSubmitting ? (
                    <>
                      <Loader2 size={17} className="btn-spinner" aria-hidden="true" />
                      <span>Booking Your Slot...</span>
                    </>
                  ) : (
                    <>
                      <Sparkles size={17} aria-hidden="true" />
                      <span>Book Your Slot</span>
                    </>
                  )}
                </button>
              </div>
            </form>
          </>
        )}
      </div>
    </div>
  );
}
