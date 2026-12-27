import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  AlertCircle,
  ArrowLeft,
  Calendar,
  CalendarCheck2,
  CalendarClock,
  CalendarX2,
  Check,
  CheckCircle2,
  Clock,
  Eye,
  Loader2,
  LogOut,
  Mail,
  MapPin,
  Phone,
  RefreshCw,
  Search,
  Sparkles,
  User,
  X,
} from 'lucide-react';
import { STUDIO_INFO } from '../data/salonData';
import {
  fetchAllAppointments,
  signOutAdmin,
  updateAppointmentStatus,
} from '../services/bookingService';
import {
  sendBookingCancelledEmail,
  sendBookingConfirmedEmail,
} from '../services/emailService';

const STATUS_FILTERS = ['All', 'Pending', 'Confirmed', 'Cancelled'];

function formatDateTimeLabel(isoValue) {
  if (!isoValue) return '—';
  const parsed = new Date(isoValue);
  if (Number.isNaN(parsed.getTime())) return isoValue;
  return parsed.toLocaleString('en-IN', {
    dateStyle: 'medium',
    timeStyle: 'short',
  });
}

export default function AdminDashboard({ adminEmail, onSignedOut }) {
  const [appointments, setAppointments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [feedback, setFeedback] = useState(null);
  const [statusFilter, setStatusFilter] = useState('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [updatingId, setUpdatingId] = useState(null);
  const [selectedBooking, setSelectedBooking] = useState(null);
  const [signingOut, setSigningOut] = useState(false);

  const inFlightIdsRef = useRef(new Set());
  const sentEmailKeysRef = useRef(new Set());

  const handleRefresh = useCallback(async () => {
    setLoading(true);
    setFeedback(null);
    try {
      const rows = await fetchAllAppointments();
      setAppointments(rows);
    } catch (err) {
      setFeedback({
        type: 'error',
        message: err?.message || 'Unable to load customer appointments.',
      });
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    let active = true;

    fetchAllAppointments()
      .then((rows) => {
        if (!active) return;
        setAppointments(rows);
        setFeedback(null);
      })
      .catch((err) => {
        if (!active) return;
        setFeedback({
          type: 'error',
          message: err?.message || 'Unable to load customer appointments.',
        });
      })
      .finally(() => {
        if (!active) return;
        setLoading(false);
      });

    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    if (!selectedBooking) return undefined;
    const handleKeyDown = (event) => {
      if (event.key === 'Escape') setSelectedBooking(null);
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [selectedBooking]);

  const stats = useMemo(() => {
    const counts = { total: appointments.length, Pending: 0, Confirmed: 0, Cancelled: 0 };
    for (const item of appointments) {
      if (item.status === 'Pending') counts.Pending += 1;
      else if (item.status === 'Confirmed') counts.Confirmed += 1;
      else if (item.status === 'Cancelled') counts.Cancelled += 1;
    }
    return counts;
  }, [appointments]);

  const filteredAppointments = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    return appointments.filter((item) => {
      const matchesStatus = statusFilter === 'All' || item.status === statusFilter;
      if (!matchesStatus) return false;
      if (!query) return true;

      return [
        item.customer_name,
        item.customer_email,
        item.customer_phone,
        item.service_title,
        item.place,
        item.booking_ref,
        item.appointment_date,
      ]
        .filter(Boolean)
        .some((field) => String(field).toLowerCase().includes(query));
    });
  }, [appointments, searchQuery, statusFilter]);

  const handleStatusChange = async (bookingItem, nextStatus) => {
    if (!bookingItem?.id) return;
    if (updatingId || inFlightIdsRef.current.has(bookingItem.id)) return;
    if (bookingItem.status === nextStatus) return;

    inFlightIdsRef.current.add(bookingItem.id);
    setUpdatingId(bookingItem.id);
    setFeedback(null);

    try {
      // 1. Update status in Supabase first
      const updated = await updateAppointmentStatus(bookingItem.id, nextStatus);

      // 2. Keep UI synchronized with the persisted database status
      setAppointments((prev) =>
        prev.map((row) => (row.id === bookingItem.id ? { ...row, status: updated.status } : row))
      );
      setSelectedBooking((prev) =>
        prev && prev.id === bookingItem.id ? { ...prev, status: updated.status } : prev
      );

      // 3. Send status email only after DB update succeeds, preventing duplicate sends
      const emailKey = `${bookingItem.id}:${nextStatus}`;
      if (sentEmailKeysRef.current.has(emailKey)) {
        setFeedback({
          type: 'success',
          message: `Booking #${bookingItem.booking_ref} updated to ${updated.status}.`,
        });
        return;
      }

      const emailPayload = {
        id: bookingItem.booking_ref,
        fullName: bookingItem.customer_name,
        email: bookingItem.customer_email,
        phone: bookingItem.customer_phone,
        location: bookingItem.place,
        serviceTitle: bookingItem.service_title,
        date: bookingItem.appointment_date,
        time: bookingItem.appointment_time,
      };

      try {
        if (nextStatus === 'Confirmed') {
          await sendBookingConfirmedEmail(emailPayload);
        } else if (nextStatus === 'Cancelled') {
          await sendBookingCancelledEmail(emailPayload);
        }

        sentEmailKeysRef.current.add(emailKey);
        setFeedback({
          type: 'success',
          message: `Booking #${bookingItem.booking_ref} updated to ${updated.status} and ${nextStatus === 'Confirmed' ? 'confirmation' : 'cancellation'} email sent to ${bookingItem.customer_email}.`,
        });
      } catch (emailErr) {
        // EmailJS failure never reverts or falsifies the already-saved Supabase status
        setFeedback({
          type: 'warning',
          message: `Booking #${bookingItem.booking_ref} is now ${updated.status} in Supabase, but the email failed to send: ${emailErr?.message || 'Unknown email error.'}`,
        });
      }
    } catch (dbErr) {
      setFeedback({
        type: 'error',
        message: dbErr?.message || 'Failed to update booking status.',
      });
    } finally {
      inFlightIdsRef.current.delete(bookingItem.id);
      setUpdatingId(null);
    }
  };

  const handleSignOut = async () => {
    if (signingOut) return;
    setSigningOut(true);
    try {
      await signOutAdmin();
      onSignedOut();
    } catch (err) {
      setFeedback({
        type: 'error',
        message: err?.message || 'Could not sign out cleanly.',
      });
      setSigningOut(false);
    }
  };

  return (
    <div className="admin-shell">
      <header className="admin-topbar">
        <div className="container admin-topbar__inner">
          <div className="admin-topbar__brand">
            <span className="navbar__monogram" aria-hidden="true">
              GG
            </span>
            <div>
              <span className="admin-topbar__title">{STUDIO_INFO.shortName} Admin</span>
              <span className="admin-topbar__email">{adminEmail}</span>
            </div>
          </div>

          <div className="admin-topbar__actions">
            <Link to="/" className="btn-secondary admin-topbar__btn">
              <ArrowLeft size={15} aria-hidden="true" />
              <span>View Website</span>
            </Link>
            <button
              type="button"
              className="btn-secondary admin-topbar__btn"
              onClick={handleRefresh}
              disabled={loading}
            >
              <RefreshCw size={15} className={loading ? 'btn-spinner' : ''} aria-hidden="true" />
              <span>Refresh</span>
            </button>
            <button
              type="button"
              className="btn-primary admin-topbar__btn"
              onClick={handleSignOut}
              disabled={signingOut}
            >
              <LogOut size={15} aria-hidden="true" />
              <span>{signingOut ? 'Signing Out...' : 'Sign Out'}</span>
            </button>
          </div>
        </div>
      </header>

      <main className="container admin-main">
        <div className="admin-heading-row">
          <div>
            <span className="eyebrow">
              <Sparkles size={14} aria-hidden="true" /> Appointment Management
            </span>
            <h1 className="admin-page-title">Glamour Glow Bookings</h1>
            <p className="admin-page-subtitle">
              Review incoming customer slots, inspect appointment details, and confirm or cancel
              bookings in real time.
            </p>
          </div>
        </div>

        {/* Statistics Cards */}
        <section className="admin-stats" aria-label="Booking statistics">
          <div className="stat-card stat-card--total">
            <div className="stat-card__icon" aria-hidden="true">
              <Calendar size={21} />
            </div>
            <div>
              <span className="stat-card__label">Total Bookings</span>
              <strong className="stat-card__value">{stats.total}</strong>
            </div>
          </div>

          <div className="stat-card stat-card--pending">
            <div className="stat-card__icon" aria-hidden="true">
              <CalendarClock size={21} />
            </div>
            <div>
              <span className="stat-card__label">Pending</span>
              <strong className="stat-card__value">{stats.Pending}</strong>
            </div>
          </div>

          <div className="stat-card stat-card--confirmed">
            <div className="stat-card__icon" aria-hidden="true">
              <CalendarCheck2 size={21} />
            </div>
            <div>
              <span className="stat-card__label">Confirmed</span>
              <strong className="stat-card__value">{stats.Confirmed}</strong>
            </div>
          </div>

          <div className="stat-card stat-card--cancelled">
            <div className="stat-card__icon" aria-hidden="true">
              <CalendarX2 size={21} />
            </div>
            <div>
              <span className="stat-card__label">Cancelled</span>
              <strong className="stat-card__value">{stats.Cancelled}</strong>
            </div>
          </div>
        </section>

        {/* Controls: Status Filters + Search */}
        <section className="admin-controls" aria-label="Filter appointments">
          <div className="admin-filters" role="tablist" aria-label="Status filter">
            {STATUS_FILTERS.map((filter) => {
              const count = filter === 'All' ? stats.total : stats[filter];
              const isActive = statusFilter === filter;
              return (
                <button
                  key={filter}
                  type="button"
                  role="tab"
                  aria-selected={isActive}
                  className={`filter-pill ${isActive ? 'filter-pill--active' : ''}`}
                  onClick={() => setStatusFilter(filter)}
                >
                  <span>{filter}</span>
                  <span className="admin-filter-count">{count}</span>
                </button>
              );
            })}
          </div>

          <div className="admin-search">
            <Search size={16} className="admin-search__icon" aria-hidden="true" />
            <input
              type="search"
              placeholder="Search name, email, phone, service, ref..."
              aria-label="Search bookings"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </div>
        </section>

        {feedback && (
          <div
            className={`admin-feedback admin-feedback--${feedback.type}`}
            role={feedback.type === 'success' ? 'status' : 'alert'}
          >
            <div className="admin-feedback__content">
              {feedback.type === 'success' ? (
                <CheckCircle2 size={18} aria-hidden="true" />
              ) : (
                <AlertCircle size={18} aria-hidden="true" />
              )}
              <span>{feedback.message}</span>
            </div>
            <button
              type="button"
              className="admin-feedback__close"
              aria-label="Dismiss notification"
              onClick={() => setFeedback(null)}
            >
              <X size={16} />
            </button>
          </div>
        )}

        {/* Appointments Table */}
        <section className="admin-table-card" aria-label="Customer appointments">
          {loading ? (
            <div className="admin-empty-state">
              <Loader2 size={28} className="btn-spinner" aria-hidden="true" />
              <p>Loading appointments from Supabase...</p>
            </div>
          ) : filteredAppointments.length === 0 ? (
            <div className="admin-empty-state">
              <Sparkles size={28} aria-hidden="true" />
              <h3>No Appointments Found</h3>
              <p>
                {appointments.length === 0
                  ? 'No customer bookings have been submitted yet.'
                  : 'No bookings match your current status filter or search query.'}
              </p>
            </div>
          ) : (
            <div className="admin-table-scroll">
              <table className="admin-table">
                <thead>
                  <tr>
                    <th>Customer</th>
                    <th>Contact</th>
                    <th>Service</th>
                    <th>Date &amp; Time</th>
                    <th>Status</th>
                    <th className="admin-table__actions-col">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredAppointments.map((item) => {
                    const isRowUpdating = updatingId === item.id;
                    const statusClass = `status-badge status-badge--${(item.status || 'Pending').toLowerCase()}`;

                    return (
                      <tr key={item.id}>
                        <td data-label="Customer">
                          <div className="admin-cell-primary">
                            <strong>{item.customer_name}</strong>
                            <span className="admin-ref">
                              #{item.booking_ref || '—'} · {item.place}
                            </span>
                          </div>
                        </td>
                        <td data-label="Contact">
                          <div className="admin-cell-contact">
                            <span>{item.customer_email}</span>
                            <span>{item.customer_phone}</span>
                          </div>
                        </td>
                        <td data-label="Service">
                          <span className="admin-service-name">{item.service_title}</span>
                        </td>
                        <td data-label="Date & Time">
                          <div className="admin-cell-datetime">
                            <strong>{item.appointment_date}</strong>
                            <span>{item.appointment_time}</span>
                          </div>
                        </td>
                        <td data-label="Status">
                          <span className={statusClass}>{item.status}</span>
                        </td>
                        <td data-label="Actions" className="admin-table__actions-col">
                          <div className="admin-row-actions">
                            <button
                              type="button"
                              className="admin-btn admin-btn--confirm"
                              disabled={Boolean(updatingId) || item.status === 'Confirmed'}
                              onClick={() => handleStatusChange(item, 'Confirmed')}
                            >
                              {isRowUpdating ? (
                                <Loader2 size={14} className="btn-spinner" aria-hidden="true" />
                              ) : (
                                <Check size={14} aria-hidden="true" />
                              )}
                              <span>Confirm</span>
                            </button>

                            <button
                              type="button"
                              className="admin-btn admin-btn--cancel"
                              disabled={Boolean(updatingId) || item.status === 'Cancelled'}
                              onClick={() => handleStatusChange(item, 'Cancelled')}
                            >
                              <X size={14} aria-hidden="true" />
                              <span>Cancel</span>
                            </button>

                            <button
                              type="button"
                              className="admin-btn admin-btn--view"
                              aria-label={`View booking details for ${item.customer_name}`}
                              onClick={() => setSelectedBooking(item)}
                            >
                              <Eye size={14} aria-hidden="true" />
                              <span>Details</span>
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </section>
      </main>

      {/* Booking Details Modal */}
      {selectedBooking && (
        <div
          className="modal-backdrop"
          role="dialog"
          aria-modal="true"
          aria-labelledby="admin-detail-title"
          onClick={(e) => {
            if (e.target === e.currentTarget) setSelectedBooking(null);
          }}
        >
          <div className="modal-card admin-detail-modal">
            <button
              type="button"
              className="modal-close"
              aria-label="Close booking details"
              onClick={() => setSelectedBooking(null)}
            >
              <X size={20} />
            </button>

            <span
              className={`status-badge status-badge--${(selectedBooking.status || 'Pending').toLowerCase()}`}
            >
              {selectedBooking.status}
            </span>
            <h2 id="admin-detail-title" className="modal-title">
              Appointment #{selectedBooking.booking_ref}
            </h2>
            <p className="modal-subtitle">
              Submitted on {formatDateTimeLabel(selectedBooking.created_at)}
            </p>

            <div className="admin-detail-list">
              <div>
                <span>
                  <User size={14} aria-hidden="true" /> Customer Name
                </span>
                <strong>{selectedBooking.customer_name}</strong>
              </div>
              <div>
                <span>
                  <Mail size={14} aria-hidden="true" /> Email
                </span>
                <strong>{selectedBooking.customer_email}</strong>
              </div>
              <div>
                <span>
                  <Phone size={14} aria-hidden="true" /> Phone
                </span>
                <strong>{selectedBooking.customer_phone}</strong>
              </div>
              <div>
                <span>
                  <MapPin size={14} aria-hidden="true" /> Place / Location
                </span>
                <strong>{selectedBooking.place}</strong>
              </div>
              <div>
                <span>
                  <Sparkles size={14} aria-hidden="true" /> Service
                </span>
                <strong>{selectedBooking.service_title}</strong>
              </div>
              <div>
                <span>
                  <Calendar size={14} aria-hidden="true" /> Date
                </span>
                <strong>{selectedBooking.appointment_date}</strong>
              </div>
              <div>
                <span>
                  <Clock size={14} aria-hidden="true" /> Time
                </span>
                <strong>{selectedBooking.appointment_time}</strong>
              </div>
            </div>

            <div className="booking-actions">
              <button
                type="button"
                className="btn-secondary booking-cancel"
                disabled={Boolean(updatingId) || selectedBooking.status === 'Cancelled'}
                onClick={() => handleStatusChange(selectedBooking, 'Cancelled')}
              >
                Cancel Booking
              </button>
              <button
                type="button"
                className="btn-primary booking-submit"
                disabled={Boolean(updatingId) || selectedBooking.status === 'Confirmed'}
                onClick={() => handleStatusChange(selectedBooking, 'Confirmed')}
              >
                {updatingId === selectedBooking.id ? (
                  <>
                    <Loader2 size={16} className="btn-spinner" aria-hidden="true" />
                    <span>Updating...</span>
                  </>
                ) : (
                  <>
                    <Check size={16} aria-hidden="true" />
                    <span>Confirm Booking</span>
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
