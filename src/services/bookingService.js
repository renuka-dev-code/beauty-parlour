import { getSupabaseClient } from '../lib/supabaseClient';

const ALLOWED_STATUSES = new Set(['Pending', 'Confirmed', 'Cancelled']);

/**
 * Fetches booked time slots for a given date via optional `get_booked_slots` RPC.
 * Returns an empty array if the RPC is not configured so the form continues working smoothly.
 */
export async function fetchBookedSlots(targetDate) {
  if (!targetDate) return [];

  try {
    const supabase = getSupabaseClient();
    const { data, error } = await supabase.rpc('get_booked_slots', {
      target_date: targetDate,
    });

    if (error || !Array.isArray(data)) return [];
    return data.map((row) => row.appointment_time).filter(Boolean);
  } catch {
    return [];
  }
}

/**
 * Inserts a new customer booking into the Supabase `appointments` table.
 * Uses `.insert()` without `.select()` so public RLS policies only require INSERT access.
 */
export async function saveBookingToSupabase(record) {
  const supabase = getSupabaseClient();

  const payload = {
    booking_ref: record.id,
    customer_name: record.fullName,
    customer_email: record.email,
    customer_phone: record.phone,
    place: record.location,
    service_title: record.serviceTitle,
    appointment_date: record.date,
    appointment_time: record.time,
    status: 'Pending',
  };

  const { error } = await supabase.from('appointments').insert([payload]);

  if (error) {
    if (
      error.code === '23505' ||
      /duplicate key|unique constraint|appointments_active_slot_unique/i.test(error.message || '')
    ) {
      throw new Error(
        'This appointment slot is already booked. Please select a different date or time.'
      );
    }

    throw new Error(
      error.message
        ? `Could not save your booking: ${error.message}`
        : 'Could not save your booking right now. Please try again.'
    );
  }
}

/**
 * Verifies whether the signed-in user is listed in `public.admin_users`.
 * If the optional `admin_users` table does not exist, falls back cleanly to Supabase Auth + RLS.
 */
export async function verifyAdminAccess(user) {
  if (!user?.id) return false;

  const supabase = getSupabaseClient();
  const { data, error } = await supabase
    .from('admin_users')
    .select('user_id')
    .eq('user_id', user.id)
    .maybeSingle();

  if (error) {
    const tableMissing =
      error.code === '42P01' ||
      error.code === 'PGRST205' ||
      /could not find the table|relation .*admin_users.* does not exist/i.test(error.message || '');

    if (tableMissing) {
      return true;
    }

    throw new Error(error.message || 'Could not verify admin authorization.');
  }

  return Boolean(data?.user_id);
}

export async function getAdminSessionState() {
  const supabase = getSupabaseClient();
  const { data, error } = await supabase.auth.getSession();

  if (error) {
    throw new Error(error.message || 'Failed to check authentication session.');
  }

  const session = data?.session || null;
  if (!session?.user) {
    return { session: null, isAuthorized: false };
  }

  const isAuthorized = await verifyAdminAccess(session.user);
  return { session, isAuthorized };
}

export function subscribeToAuthChanges(callback) {
  const supabase = getSupabaseClient();
  const { data } = supabase.auth.onAuthStateChange((_event, session) => {
    callback(session);
  });
  return () => data.subscription.unsubscribe();
}

export async function signInAdmin(email, password) {
  const supabase = getSupabaseClient();
  const { data, error } = await supabase.auth.signInWithPassword({
    email: email.trim(),
    password,
  });

  if (error) {
    throw new Error(error.message || 'Invalid email or password.');
  }

  const isAuthorized = await verifyAdminAccess(data.user);
  if (!isAuthorized) {
    await supabase.auth.signOut();
    throw new Error('Access denied: This account is not authorized to view admin bookings.');
  }

  return data.session;
}

export async function signOutAdmin() {
  const supabase = getSupabaseClient();
  const { error } = await supabase.auth.signOut();
  if (error) {
    throw new Error(error.message || 'Failed to sign out.');
  }
}

export async function fetchAllAppointments() {
  const supabase = getSupabaseClient();
  const { data, error } = await supabase
    .from('appointments')
    .select(
      'id, booking_ref, customer_name, customer_email, customer_phone, place, service_title, appointment_date, appointment_time, status, created_at'
    )
    .order('created_at', { ascending: false });

  if (error) {
    throw new Error(
      error.message || 'Could not load appointments. Check your admin permissions.'
    );
  }

  return data || [];
}

export async function updateAppointmentStatus(appointmentId, nextStatus) {
  if (!ALLOWED_STATUSES.has(nextStatus)) {
    throw new Error('Unsupported booking status.');
  }

  const supabase = getSupabaseClient();
  const { data, error } = await supabase
    .from('appointments')
    .update({ status: nextStatus })
    .eq('id', appointmentId)
    .neq('status', nextStatus)
    .select('id, status')
    .maybeSingle();

  if (error) {
    throw new Error(
      error.message || 'Could not update booking status. Check your admin permissions.'
    );
  }

  if (!data) {
    throw new Error(`This appointment is already marked as ${nextStatus}.`);
  }

  return data;
}
