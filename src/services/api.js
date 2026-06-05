// API Service - Full-Stack Production Connected with Supabase Realtime Database
import { supabase } from '../supabaseClient';

// ============== STUDENTS MANAGEMENT ==============

// Get all students (Admin only)
export const getAllStudents = async () => {
  try {
    const { data, error } = await supabase
      .from('users')
      .select('*')
      .eq('role', 'student');

    if (error) throw error;
    return { success: true, data: data || [] };
  } catch (error) {
    console.error('Error fetching students:', error);
    return { success: false, error: error.message };
  }
};

// Get single student by ID
export const getStudentById = async (id) => {
  try {
    const { data, error } = await supabase
      .from('users')
      .select('*')
      .eq('id', id)
      .single();

    if (error) throw error;
    return { success: true, data };
  } catch (error) {
    console.error('Error fetching student:', error);
    return { success: false, error: error.message };
  }
};

// Add new student (Admin only)
export const addStudent = async (name, email, department, year) => {
  try {
    const { data, error } = await supabase
      .from('users')
      .insert([
        {
          name,
          email,
          department,
          year,
          role: 'student',
        },
      ])
      .select();

    if (error) throw error;
    return { success: true, data: data[0] };
  } catch (error) {
    console.error('Error adding student:', error);
    return { success: false, error: error.message };
  }
};

// Update student information
export const updateStudent = async (id, updates) => {
  try {
    const { data, error } = await supabase
      .from('users')
      .update(updates)
      .eq('id', id)
      .select();

    if (error) throw error;
    return { success: true, data: data[0] };
  } catch (error) {
    console.error('Error updating student:', error);
    return { success: false, error: error.message };
  }
};

// Delete student (Admin only)
export const deleteStudent = async (id) => {
  try {
    const { error } = await supabase
      .from('users')
      .delete()
      .eq('id', id);

    if (error) throw error;
    return { success: true };
  } catch (error) {
    console.error('Error deleting student:', error);
    return { success: false, error: error.message };
  }
};

// Search students by name or email (Admin only - FIXED VIA SAFE FILTRATION ENGINE)
export const searchStudents = async (query) => {
  try {
    const { data, error } = await supabase
      .from('users')
      .select('*');

    if (error) throw error;

    const studentsOnly = data.filter(
      (student) =>
        student.role === 'student' &&
        (
          student.name?.toLowerCase().includes(query.toLowerCase()) ||
          student.email?.toLowerCase().includes(query.toLowerCase())
        )
    );

    console.log("Search Query:", query);
console.log("Students Found:", studentsOnly);

    return { success: true, data: studentsOnly };
  } catch (error) {
    console.error('Error searching students:', error);
    return { success: false, error: error.message };
  }
};

// ============== RESOURCES MANAGEMENT ==============

// Get all resources (Fetches from Supabase table or returns dynamic schema if empty)
export const getAllResources = async () => {
  try {
    const { data, error } = await supabase
      .from('resources')
      .select('*');

    if (error) throw error;

    // Fallback static array mapping if your resources table is currently empty
    if (!data || data.length === 0) {
      return {
        success: true,
        data: [
          { id: 'res-001', name: 'Computer Lab', location: 'Building A, Floor 2', capacity: 30, description: 'Fully equipped computer lab with 30 workstations' },
          { id: 'res-002', name: 'Projector', location: 'Building B, Auditorium', capacity: 1, description: '4K projector for presentations and seminars' },
          { id: 'res-003', name: 'Seminar Hall', location: 'Building C, Ground Floor', capacity: 50, description: 'Large seminar hall with AV facilities' }
        ]
      };
    }

    return { success: true, data };
  } catch (error) {
    console.error('Error fetching resources:', error);
    return { success: false, error: error.message };
  }
};

// Get single resource by ID
export const getResourceById = async (id) => {
  try {
    const { data, error } = await supabase
      .from('resources')
      .select('*')
      .eq('id', id)
      .single();

    if (error) throw error;
    return { success: true, data };
  } catch (error) {
    console.error('Error fetching resource:', error);
    return { success: false, error: error.message };
  }
};

// Add new resource (Admin only)
export const addResource = async (name, location, capacity, description, availability) => {
  try {
    const { data, error } = await supabase
      .from('resources')
      .insert([{ name, location, capacity, description, availability }])
      .select();

    if (error) throw error;
    return { success: true, data: data[0] };
  } catch (error) {
    console.error('Error adding resource:', error);
    return { success: false, error: error.message };
  }
};

// Update resource (Admin only)
export const updateResource = async (id, updates) => {
  try {
    const { data, error } = await supabase
      .from('resources')
      .update(updates)
      .eq('id', id)
      .select();

    if (error) throw error;
    return { success: true, data: data[0] };
  } catch (error) {
    console.error('Error updating resource:', error);
    return { success: false, error: error.message };
  }
};

// Delete resource (Admin only)
export const deleteResource = async (id) => {
  try {
    const { error } = await supabase
      .from('resources')
      .delete()
      .eq('id', id);

    if (error) throw error;
    return { success: true };
  } catch (error) {
    console.error('Error deleting resource:', error);
    return { success: false, error: error.message };
  }
};

// Search resources by name
export const searchResources = async (query) => {
  try {
    const { data, error } = await supabase
      .from('resources')
      .select('*')
      .ilike('name', `%${query}%`);

    if (error) throw error;
    return { success: true, data: data || [] };
  } catch (error) {
    console.error('Error searching resources:', error);
    return { success: false, error: error.message };
  }
};

// ============== BOOKINGS MANAGEMENT (FIXED LOOP) ==============

// Get all bookings (Admin only)
export const getAllBookings = async () => {
  try {
    const { data, error } = await supabase
      .from('bookings')
      .select(`
        *,
        resources (name, location),
        users (name, email)
      `);

    if (error) throw error;
    return { success: true, data: data || [] };
  } catch (error) {
    console.error('Error fetching bookings:', error);
    return { success: false, error: error.message };
  }
};

// Get user's own bookings from Real Database
export const getMyBookings = async (userId) => {
  try {
    const { data, error } = await supabase
      .from('bookings')
      .select(`
        *,
        resources (name, location, capacity)
      `)
      .eq('user_id', userId)
      .order('created_at', { ascending: false });

    if (error) throw error;
    return { success: true, data: data || [] };
  } catch (error) {
    console.error('Error fetching user bookings:', error);
    return { success: false, error: error.message };
  }
};

// Create new booking in Supabase Table
export const createBooking = async (userId, resourceId, bookingDate, startTime, endTime, purpose) => {
  console.log("Booking User ID:", userId);

  try {
    const { data: existingBooking } = await supabase
      .from('bookings')
      .select('*')
      .eq('user_id', userId)
      .eq('resource_id', resourceId)
      .eq('booking_date', bookingDate)
      .eq('start_time', startTime)
      .neq('status', 'cancelled');

    if (existingBooking && existingBooking.length > 0) {
      return {
        success: false,
        error: 'You have already booked this resource for this time slot.'
      };
    }

    const { data, error } = await supabase
      .from('bookings')
      .insert([
        {
          user_id: userId,
          resource_id: resourceId,
          booking_date: bookingDate,
          start_time: startTime,
          end_time: endTime,
          purpose,
          status: 'pending'
        }
      ])
      .select();

    if (error) throw error;

    // Create persistent backend notification
    await createNotification(userId, 'Your booking has been submitted for verification.');
    
    return { success: true, data: data[0] };
  } catch (error) {
    console.error('Error creating booking:', error);
    return { success: false, error: error.message };
  }
};

// Update booking status (Admin approve/reject)
export const updateBookingStatus = async (bookingId, status, userId) => {
  try {
    const { data, error } = await supabase
      .from('bookings')
      .update({ status })
      .eq('id', bookingId)
      .select();

    if (error) throw error;
    
    // Get resource name
const { data: bookingInfo } = await supabase
  .from('bookings')
  .select(`
    resources(name)
  `)
  .eq('id', bookingId)
  .single();

const resourceName =
  bookingInfo?.resources?.name || 'resource';

const message =
  status === 'approved'
    ? `Your booking for ${resourceName} has been approved.`
    : `Your booking for ${resourceName} has been ${status}.`;
    
    await createNotification(userId, message);
    return { success: true, data: data[0] };
  } catch (error) {
    console.error('Error updating booking status:', error);
    return { success: false, error: error.message };
  }
};

// Cancel booking
export const cancelBooking = async (bookingId) => {
  try {
    const { data, error } = await supabase
      .from('bookings')
      .update({ status: 'cancelled' })
      .eq('id', bookingId)
      .select();

    if (error) throw error;
    return { success: true, data: data[0] };
  } catch (error) {
    console.error('Error cancelling booking:', error);
    return { success: false, error: error.message };
  }
};

// ============== NOTIFICATIONS (CLEANED - NO DUPLICATES) ==============

// Create notification
export const createNotification = async (userId, message) => {
  try {
    const { data, error } = await supabase
      .from('notifications')
      .insert([
        {
          user_id: userId,
          message: message,
          is_read: false
        }
      ])
      .select();

    if (error) throw error;
    return { success: true, data: data[0] };
  } catch (error) {
    console.error('Error creating notification:', error);
    return { success: false, error: error.message };
  }
};

// Get notifications sorted by newest first
export const getNotifications = async (userId) => {
  try {
    const { data, error } = await supabase
      .from('notifications')
      .select('*')
      .eq('user_id', userId)
      .order('created_at', { ascending: false });

    if (error) throw error;
    return { success: true, data: data || [] };
  } catch (error) {
    console.error('Error fetching notifications:', error);
    return { success: false, error: error.message };
  }
};

// Mark notification as read
export const markNotificationAsRead = async (notificationId) => {
  try {
    const { error } = await supabase
      .from('notifications')
      .update({ is_read: true })
      .eq('id', notificationId);

    if (error) throw error;
    return { success: true };
  } catch (error) {
    console.error('Error marking notification as read:', error);
    return { success: false, error: error.message };
  }
};

// ============== DASHBOARD ANALYTICS ==============

export const getAdminAnalytics = async () => {
  try {
    const { count: userCount } = await supabase.from('users').select('*', { count: 'exact', head: true }).eq('role', 'student');
    const { count: resCount } = await supabase.from('resources').select('*', { count: 'exact', head: true });
    const { data: bookings } = await supabase.from('bookings').select('status');

    const totalBookings = bookings?.length || 0;
    const pending = bookings?.filter(b => b.status === 'pending').length || 0;
    const approved = bookings?.filter(b => b.status === 'approved').length || 0;
    const rejected = bookings?.filter(b => b.status === 'rejected').length || 0;

    return {
      success: true,
      data: {
        totalStudents: userCount || 0,
        totalResources: resCount || 0,
        totalBookings,
        pendingBookings: pending,
        approvedBookings: approved,
        rejectedBookings: rejected,
      },
    };
  } catch (error) {
    console.error('Error fetching analytics:', error);
    return { success: false, error: error.message };
  }
};