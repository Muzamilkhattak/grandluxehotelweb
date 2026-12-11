"use server";

import { createClient } from "@/utils/supabase/server";
import { createAdminClient } from "@/utils/supabase/admin";
import { cookies } from "next/headers";
import { revalidatePath } from "next/cache";
import { verifyAdminSessionServer } from "@/app/actions/admin-auth";
import { sendGuestConfirmation, BookingEmailData } from "@/lib/email";

export async function updateBookingStatus(bookingId: string, newStatus: string) {
  const isAdmin = await verifyAdminSessionServer();
  if (!isAdmin) {
    return { success: false, error: "Unauthorized. Admin login required." };
  }

  const cookieStore = await cookies();
  const supabase = await createClient(cookieStore);
  const adminSupabase = createAdminClient();
  const client = adminSupabase || supabase;

  // Use admin client with service role key to bypass RLS and persist update
  const { data: updatedBookings, error } = await client
    .from('bookings')
    .update({ status: newStatus })
    .eq('id', bookingId)
    .select(`
      *,
      rooms ( title )
    `);

  if (error) {
    console.error("Error updating booking status:", error);
    return { success: false, error: error.message };
  }

  if (!updatedBookings || updatedBookings.length === 0) {
    return { success: false, error: "Booking record not found or could not be updated." };
  }

  const bookingData = updatedBookings[0];

  // When admin confirms reservation, automatically send confirmation email with details to guest
  if (newStatus === 'confirmed' && bookingData.guest_email) {
    try {
      const emailData: BookingEmailData = {
        bookingId: bookingData.id,
        guestName: bookingData.guest_name,
        guestEmail: bookingData.guest_email,
        guestPhone: bookingData.guest_phone || '',
        roomName: bookingData.rooms?.title || 'Luxury Suite',
        checkIn: bookingData.check_in,
        checkOut: bookingData.check_out,
        totalNights: bookingData.total_nights,
        totalAmount: bookingData.total_amount || 0,
        notes: bookingData.notes || undefined,
      };

      await sendGuestConfirmation(emailData);
    } catch (emailErr) {
      console.error("Error triggering guest confirmation email on booking status update:", emailErr);
    }
  }

  revalidatePath("/admin/bookings");
  revalidatePath("/admin");
  revalidatePath("/admin/guests");
  return { success: true, booking: bookingData };
}

export async function toggleBookingStatus(bookingId: string, currentStatus: string) {
  const newStatus = currentStatus === 'confirmed' ? 'cancelled' : 'confirmed';
  return updateBookingStatus(bookingId, newStatus);
}

export type UpdateBookingPayload = {
  guest_name: string;
  guest_email: string;
  guest_phone: string;
  check_in: string;
  check_out: string;
  total_amount: number;
  status: string;
  payment_status?: string;
  notes?: string | null;
};

export async function updateBookingDetails(bookingId: string, payload: UpdateBookingPayload) {
  const isAdmin = await verifyAdminSessionServer();
  if (!isAdmin) {
    return { success: false, error: "Unauthorized. Admin login required." };
  }

  if (!payload.guest_name?.trim()) {
    return { success: false, error: "Guest name is required." };
  }
  if (!payload.check_in || !payload.check_out) {
    return { success: false, error: "Check-in and Check-out dates are required." };
  }

  const checkInDate = new Date(payload.check_in);
  const checkOutDate = new Date(payload.check_out);
  if (isNaN(checkInDate.getTime()) || isNaN(checkOutDate.getTime()) || checkOutDate <= checkInDate) {
    return { success: false, error: "Check-out date must be after Check-in date." };
  }

  const totalNights = Math.max(
    1,
    Math.ceil((checkOutDate.getTime() - checkInDate.getTime()) / (1000 * 3600 * 24))
  );

  const cookieStore = await cookies();
  const supabase = await createClient(cookieStore);
  const adminSupabase = createAdminClient();
  const client = adminSupabase || supabase;

  const updateFields: Record<string, any> = {
    guest_name: payload.guest_name.trim(),
    guest_email: payload.guest_email?.trim() || "",
    guest_phone: payload.guest_phone?.trim() || "",
    check_in: payload.check_in,
    check_out: payload.check_out,
    total_nights: totalNights,
    total_amount: Number(payload.total_amount) || 0,
    status: payload.status || "pending",
    notes: payload.notes ?? null,
  };

  if (payload.payment_status) {
    updateFields.payment_status = payload.payment_status;
  }

  const { data: updatedBookings, error } = await client
    .from("bookings")
    .update(updateFields)
    .eq("id", bookingId)
    .select(`
      *,
      rooms ( title, image_url )
    `);

  if (error) {
    console.error("Error updating booking details:", error);
    return { success: false, error: error.message };
  }

  if (!updatedBookings || updatedBookings.length === 0) {
    return { success: false, error: "Booking record not found or could not be updated." };
  }

  revalidatePath("/admin/bookings");
  revalidatePath("/admin");
  revalidatePath("/admin/guests");
  revalidatePath("/profile");
  revalidatePath("/rooms");
  revalidatePath("/search");

  return { success: true, booking: updatedBookings[0] };
}

export async function deleteBookingAction(bookingId: string) {
  const isAdmin = await verifyAdminSessionServer();
  if (!isAdmin) {
    return { success: false, error: "Unauthorized. Admin login required." };
  }

  const cookieStore = await cookies();
  const supabase = await createClient(cookieStore);
  const adminSupabase = createAdminClient();
  const client = adminSupabase || supabase;

  const { error } = await client
    .from("bookings")
    .delete()
    .eq("id", bookingId);

  if (error) {
    console.error("Error deleting booking:", error);
    return { success: false, error: error.message };
  }

  revalidatePath("/admin/bookings");
  revalidatePath("/admin");
  revalidatePath("/admin/guests");
  revalidatePath("/profile");
  revalidatePath("/rooms");
  revalidatePath("/search");

  return { success: true };
}
