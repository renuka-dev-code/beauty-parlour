import emailjs from '@emailjs/browser';

const PLACEHOLDER_PREFIX = 'your_emailjs_';

function getEmailJsConfig() {
  const serviceId = (import.meta.env.VITE_EMAILJS_SERVICE_ID || '').trim();
  const templateId = (import.meta.env.VITE_EMAILJS_TEMPLATE_ID || '').trim();
  const publicKey = (import.meta.env.VITE_EMAILJS_PUBLIC_KEY || '').trim();

  const isMissing =
    !serviceId ||
    !templateId ||
    !publicKey ||
    serviceId.startsWith(PLACEHOLDER_PREFIX) ||
    templateId.startsWith(PLACEHOLDER_PREFIX) ||
    publicKey.startsWith(PLACEHOLDER_PREFIX);

  if (isMissing) {
    throw new Error(
      'EmailJS is not configured yet. Please add your VITE_EMAILJS_SERVICE_ID, VITE_EMAILJS_TEMPLATE_ID, and VITE_EMAILJS_PUBLIC_KEY to the .env file and restart the dev server.'
    );
  }

  return { serviceId, templateId, publicKey };
}

function buildEmailContent(booking, statusType) {
  const serviceName = booking.serviceTitle || 'Studio Appointment';
  const refCode = booking.id ? ` (Reference #${booking.id})` : '';

  if (statusType === 'Confirmed') {
    return {
      status: 'Confirmed',
      subject: 'Your Beauty Parlour Appointment is Confirmed!',
      message: `Great news! Your slot is confirmed at Glamour Glow Beauty Studio${refCode} for ${serviceName} on ${booking.date} at ${booking.time} (Location: ${booking.location}, Phone: ${booking.phone}). We look forward to welcoming you!`,
    };
  }

  if (statusType === 'Cancelled') {
    return {
      status: 'Cancelled',
      subject: 'Glamour Glow Beauty Studio — Appointment Cancelled',
      message: `We regret to inform you that your appointment request${refCode} for ${serviceName} on ${booking.date} at ${booking.time} has been cancelled. Please visit our website to book another convenient slot or call us if you would like to reschedule.`,
    };
  }

  return {
    status: 'Pending',
    subject: 'Glamour Glow Beauty Studio — Booking Request Received',
    message: `Thank you for choosing Glamour Glow Beauty Studio! We have received your appointment request${refCode} for ${serviceName} on ${booking.date} at ${booking.time} (Location: ${booking.location}, Phone: ${booking.phone}). Your booking status is currently Pending and we will send you a confirmation email once our studio reviews your slot.`,
  };
}

/**
 * Sends a booking lifecycle email via EmailJS using the existing configured credentials.
 *
 * Template variables sent:
 *   to_name, to_email, phone, place, service_title, appointment_date, appointment_time,
 *   booking_ref, status, subject, message
 */
async function sendAppointmentStatusEmail(booking, statusType) {
  const { serviceId, templateId, publicKey } = getEmailJsConfig();
  const { status, subject, message } = buildEmailContent(booking, statusType);

  const templateParams = {
    to_name: booking.fullName,
    to_email: booking.email,
    phone: booking.phone,
    place: booking.location,
    service_title: booking.serviceTitle || 'Studio Appointment',
    appointment_date: booking.date,
    appointment_time: booking.time,
    booking_ref: booking.id || '',
    status,
    subject,
    message,
  };

  try {
    const response = await emailjs.send(serviceId, templateId, templateParams, {
      publicKey,
    });

    if (response.status !== 200) {
      throw new Error('Email service returned an unexpected response.');
    }

    return response;
  } catch (error) {
    const detail = error?.text || error?.message;
    throw new Error(
      detail
        ? `Unable to send email: ${detail}`
        : 'Unable to send email. Please check your internet connection or EmailJS settings and try again.'
    );
  }
}

export function sendBookingReceivedEmail(booking) {
  return sendAppointmentStatusEmail(booking, 'Pending');
}

export function sendBookingConfirmedEmail(booking) {
  return sendAppointmentStatusEmail(booking, 'Confirmed');
}

export function sendBookingCancelledEmail(booking) {
  return sendAppointmentStatusEmail(booking, 'Cancelled');
}
