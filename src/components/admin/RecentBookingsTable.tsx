"use client";

import { useState, useEffect } from "react";
import { Search, CheckCircle2, Receipt, ExternalLink, X, Edit3, Trash2, Loader2, AlertTriangle } from "lucide-react";
import {
  updateBookingStatus,
  updateBookingDetails,
  deleteBookingAction,
} from "@/app/actions/admin-bookings";

function extractReceiptUrl(booking: any): string | null {
  if (booking?.receipt_url) return booking.receipt_url;
  if (!booking?.notes || typeof booking.notes !== "string") return null;
  const match = booking.notes.match(/Payment Receipt:\s*(https?:\/\/[^\s\n]+|\/[^\s\n]+)/i);
  return match ? match[1].trim() : null;
}

export default function RecentBookingsTable({ initialBookings }: { initialBookings: any[] }) {
  const [bookings, setBookings] = useState(initialBookings);
  const [filter, setFilter] = useState("All");
  const [searchQuery, setSearchQuery] = useState("");
  const [processingId, setProcessingId] = useState<string | null>(null);
  const [toast, setToast] = useState<string | null>(null);
  const [previewSlip, setPreviewSlip] = useState<{ url: string; guestName: string; amount: number; roomTitle: string } | null>(null);
  const [editingBooking, setEditingBooking] = useState<any | null>(null);
  const [editForm, setEditForm] = useState({
    guest_name: "",
    guest_email: "",
    guest_phone: "",
    check_in: "",
    check_out: "",
    total_amount: 0,
    status: "pending",
    payment_status: "pay_on_arrival",
    notes: "",
  });
  const [savingEdit, setSavingEdit] = useState(false);
  const [editError, setEditError] = useState("");
  const [deletingBooking, setDeletingBooking] = useState<any | null>(null);
  const [confirmingDelete, setConfirmingDelete] = useState(false);

  const openEditModal = (booking: any) => {
    setEditingBooking(booking);
    setEditError("");
    setEditForm({
      guest_name: booking.guest_name || "",
      guest_email: booking.guest_email || "",
      guest_phone: booking.guest_phone || "",
      check_in: booking.check_in ? String(booking.check_in).slice(0, 10) : "",
      check_out: booking.check_out ? String(booking.check_out).slice(0, 10) : "",
      total_amount: Number(booking.total_amount || 0),
      status: booking.status || "pending",
      payment_status: booking.payment_status || "pay_on_arrival",
      notes: booking.notes || "",
    });
  };

  const handleSaveEdit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingBooking) return;
    setSavingEdit(true);
    setEditError("");

    const res = await updateBookingDetails(editingBooking.id, editForm);
    setSavingEdit(false);

    if (res.success && res.booking) {
      setBookings((prev) =>
        prev.map((b) => (b.id === editingBooking.id ? res.booking : b))
      );
      setEditingBooking(null);
      setToast("Reservation updated successfully");
      setTimeout(() => setToast(null), 3000);
    } else {
      setEditError(res.error || "Failed to update reservation.");
    }
  };

  const handleConfirmDelete = async () => {
    if (!deletingBooking) return;
    setConfirmingDelete(true);
    const res = await deleteBookingAction(deletingBooking.id);
    setConfirmingDelete(false);

    if (res.success) {
      setBookings((prev) => prev.filter((b) => b.id !== deletingBooking.id));
      setDeletingBooking(null);
      setToast("Reservation deleted");
      setTimeout(() => setToast(null), 3000);
    } else {
      setToast(`Error: ${res.error || "Failed to delete reservation"}`);
      setDeletingBooking(null);
      setTimeout(() => setToast(null), 4000);
    }
  };

  useEffect(() => {
    setBookings(initialBookings);
  }, [initialBookings]);

  const tabs = ["All", "Confirmed", "Pending", "Cancelled"];

  const filteredBookings = bookings.filter((b) => {
    if (filter !== "All" && b.status.toLowerCase() !== filter.toLowerCase() && !(filter === "Pending" && b.status === "pending")) return false;
    if (searchQuery) {
      const q = searchQuery.toLowerCase();
      const matchName = b.guest_name.toLowerCase().includes(q);
      const matchRoom = b.rooms?.title?.toLowerCase().includes(q);
      const matchId = b.id.toLowerCase().includes(q);
      if (!matchName && !matchRoom && !matchId) return false;
    }
    return true;
  });

  const handleStatusChange = async (id: string, newStatus: string) => {
    setProcessingId(id);
    const result = await updateBookingStatus(id, newStatus);
    if (result.success) {
      setBookings(prev => prev.map(b => b.id === id ? { ...b, status: newStatus } : b));
      setToast(`Booking status updated to ${newStatus}`);
      setTimeout(() => setToast(null), 3000);
    } else {
      setToast(`Error: ${result.error || "Failed to update status"}`);
      setTimeout(() => setToast(null), 4000);
    }
    setProcessingId(null);
  };

  return (
    <div className="space-y-4">
      {/* Toast Alert */}
      {toast && (
        <div className="fixed top-16 right-6 z-50 bg-white border border-emerald-200 text-emerald-800 px-4 py-2.5 rounded-lg shadow-lg text-xs font-medium flex items-center gap-2">
          <CheckCircle2 size={15} className="text-emerald-600" />
          <span>{toast}</span>
        </div>
      )}

      {/* Toolbar: Segmented Controls & Search */}
      <div className="flex flex-col sm:flex-row justify-between items-stretch sm:items-center gap-3">
        {/* Segmented Filter Pills */}
        <div className="inline-flex p-1 bg-zinc-100 rounded-lg self-start">
          {tabs.map((tab) => (
            <button
              key={tab}
              type="button"
              onClick={() => setFilter(tab)}
              className={`px-3 py-1.5 rounded-md text-xs font-medium transition-all ${
                filter === tab
                  ? "bg-white text-zinc-900 shadow-xs"
                  : "text-zinc-600 hover:text-zinc-900"
              }`}
            >
              {tab}
            </button>
          ))}
        </div>

        {/* Search Bar */}
        <div className="relative w-full sm:w-64">
          <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-zinc-400" />
          <input 
            type="text" 
            placeholder="Search guests or suites..." 
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full h-9 bg-white border border-zinc-200 rounded-lg pl-9 pr-3 text-xs text-zinc-900 placeholder:text-zinc-400 focus:outline-none focus:border-zinc-400 focus:ring-1 focus:ring-zinc-400 transition-all"
          />
        </div>
      </div>

      {/* Table Container */}
      <div className="border border-zinc-200/80 rounded-lg overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-zinc-50/80 border-b border-zinc-200/80 text-zinc-500 font-medium">
              <tr>
                <th className="px-4 py-3">Guest details</th>
                <th className="px-4 py-3">Accommodation</th>
                <th className="px-4 py-3">Dates</th>
                <th className="px-4 py-3 text-right">Total</th>
                <th className="px-4 py-3">Payment Slip</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-zinc-200/80 bg-white">
              {filteredBookings.map((booking) => {
                const checkIn = new Date(booking.check_in);
                const checkOut = new Date(booking.check_out);
                const nights = Math.max(1, Math.ceil((checkOut.getTime() - checkIn.getTime()) / (1000 * 3600 * 24)));
                
                const statusStyle = 
                  booking.status === 'confirmed' 
                    ? 'bg-emerald-50 text-emerald-700 border-emerald-200/60' 
                    : booking.status === 'pending'
                    ? 'bg-amber-50 text-amber-700 border-amber-200/60'
                    : 'bg-zinc-100 text-zinc-600 border-zinc-200/60';

                return (
                  <tr key={booking.id} className="hover:bg-zinc-50/50 transition-colors">
                    {/* Guest Name & Phone */}
                    <td className="px-4 py-3.5">
                      <div className="flex items-center gap-2.5">
                        <div className="w-7 h-7 rounded-full bg-zinc-100 border border-zinc-200 flex items-center justify-center text-zinc-600 text-[11px] font-semibold shrink-0">
                          {booking.guest_name ? booking.guest_name.charAt(0).toUpperCase() : "G"}
                        </div>
                        <div className="min-w-0">
                          <div className="font-medium text-zinc-900 truncate">{booking.guest_name}</div>
                          <div className="text-[11px] text-zinc-500 tabular-nums">{booking.guest_phone || booking.guest_email || "Direct Booking"}</div>
                        </div>
                      </div>
                    </td>

                    {/* Suite Booked */}
                    <td className="px-4 py-3.5 text-zinc-700">
                      <div className="font-medium text-zinc-900">{booking.rooms?.title || "Luxury Suite"}</div>
                      <div className="text-[11px] text-zinc-500">{booking.guests_count || 2} Guests</div>
                    </td>

                    {/* Dates */}
                    <td className="px-4 py-3.5 text-zinc-600">
                      <div className="font-medium text-zinc-900 tabular-nums">
                        {checkIn.toLocaleDateString('en-GB', { day: '2-digit', month: 'short' })} – {checkOut.toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' })}
                      </div>
                      <div className="text-[11px] text-zinc-500 tabular-nums">{nights} {nights === 1 ? 'night' : 'nights'}</div>
                    </td>

                    {/* Revenue Total */}
                    <td className="px-4 py-3.5 text-right font-medium text-zinc-900 tabular-nums">
                      PKR {Number(booking.total_amount || 0).toLocaleString()}
                    </td>

                    {/* Payment Slip / Receipt */}
                    <td className="px-4 py-3.5">
                      {(() => {
                        const slipUrl = extractReceiptUrl(booking);
                        if (!slipUrl) {
                          return (
                            <span className="inline-flex items-center px-2 py-0.5 rounded text-[11px] font-medium bg-zinc-100 text-zinc-500">
                              {booking.payment_status === "pay_on_arrival" ? "Pay on Arrival" : "No Slip"}
                            </span>
                          );
                        }
                        return (
                          <button
                            type="button"
                            onClick={() =>
                              setPreviewSlip({
                                url: slipUrl,
                                guestName: booking.guest_name || "Guest",
                                amount: Number(booking.total_amount || 0),
                                roomTitle: booking.rooms?.title || "Luxury Suite",
                              })
                            }
                            className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-[11px] font-medium bg-amber-50 hover:bg-amber-100 text-amber-800 border border-amber-200/80 transition-colors cursor-pointer"
                          >
                            <Receipt size={13} className="text-amber-600 shrink-0" />
                            <span>View Slip</span>
                          </button>
                        );
                      })()}
                    </td>

                    {/* Status Badge */}
                    <td className="px-4 py-3.5">
                      <span className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-md text-[11px] font-medium border capitalize ${statusStyle}`}>
                        <span className={`w-1.5 h-1.5 rounded-full ${
                          booking.status === 'confirmed' ? 'bg-emerald-500' : booking.status === 'pending' ? 'bg-amber-500' : 'bg-zinc-400'
                        }`} />
                        {booking.status}
                      </span>
                    </td>

                    {/* Quick Status, Edit & Delete Actions */}
                    <td className="px-4 py-3.5 text-right">
                      <div className="inline-flex items-center justify-end gap-1.5">
                        <select
                          value={booking.status}
                          disabled={processingId === booking.id}
                          onChange={(e) => handleStatusChange(booking.id, e.target.value)}
                          className="h-7 text-xs bg-white border border-zinc-200 rounded-md px-2 text-zinc-700 focus:outline-none focus:border-zinc-400 cursor-pointer disabled:opacity-50"
                        >
                          <option value="confirmed">Confirmed</option>
                          <option value="pending">Pending</option>
                          <option value="cancelled">Cancelled</option>
                        </select>
                        <button
                          type="button"
                          onClick={() => openEditModal(booking)}
                          title="Edit reservation"
                          className="h-7 w-7 inline-flex items-center justify-center rounded-md border border-zinc-200 bg-white hover:bg-zinc-100 text-zinc-600 hover:text-zinc-900 transition-colors cursor-pointer"
                        >
                          <Edit3 size={13} />
                        </button>
                        <button
                          type="button"
                          onClick={() => setDeletingBooking(booking)}
                          title="Delete reservation"
                          className="h-7 w-7 inline-flex items-center justify-center rounded-md border border-rose-200 bg-rose-50/70 hover:bg-rose-100 text-rose-600 hover:text-rose-700 transition-colors cursor-pointer"
                        >
                          <Trash2 size={13} />
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}

              {filteredBookings.length === 0 && (
                <tr>
                  <td colSpan={7} className="px-4 py-12 text-center text-zinc-400 text-xs">
                    No reservations found matching the current filters.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Payment Slip Preview Modal */}
      {previewSlip && (
        <div
          className="fixed inset-0 z-50 bg-black/75 backdrop-blur-xs flex items-center justify-center p-4"
          onClick={() => setPreviewSlip(null)}
        >
          <div
            className="bg-white rounded-2xl max-w-lg w-full overflow-hidden shadow-2xl border border-zinc-200"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="px-5 py-4 border-b border-zinc-200 flex items-center justify-between">
              <div>
                <h3 className="text-sm font-semibold text-zinc-900">
                  Payment Receipt — {previewSlip.guestName}
                </h3>
                <p className="text-xs text-zinc-500 mt-0.5">
                  {previewSlip.roomTitle} • PKR {previewSlip.amount.toLocaleString()}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setPreviewSlip(null)}
                className="text-zinc-400 hover:text-zinc-700 p-1 rounded-lg cursor-pointer"
              >
                <X size={18} />
              </button>
            </div>

            <div className="p-4 bg-zinc-50 flex items-center justify-center max-h-[65vh] overflow-auto">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={previewSlip.url}
                alt={`Payment slip for ${previewSlip.guestName}`}
                className="max-w-full max-h-[58vh] object-contain rounded-lg border border-zinc-200 shadow-xs"
              />
            </div>

            <div className="px-5 py-3.5 border-t border-zinc-200 bg-white flex items-center justify-end gap-3">
              <a
                href={previewSlip.url}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 text-xs font-medium text-zinc-700 hover:text-zinc-900 bg-zinc-100 hover:bg-zinc-200 px-3.5 py-2 rounded-lg transition-colors"
              >
                <ExternalLink size={13} />
                <span>Open Full Image</span>
              </a>
              <button
                type="button"
                onClick={() => setPreviewSlip(null)}
                className="px-4 py-2 text-xs font-medium bg-zinc-900 hover:bg-zinc-800 text-white rounded-lg cursor-pointer"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Edit Reservation Modal */}
      {editingBooking && (
        <div
          className="fixed inset-0 z-50 bg-black/70 backdrop-blur-xs flex items-center justify-center p-4"
          onClick={() => !savingEdit && setEditingBooking(null)}
        >
          <div
            className="bg-white rounded-2xl max-w-lg w-full overflow-hidden shadow-2xl border border-zinc-200"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="px-5 py-4 border-b border-zinc-200 flex items-center justify-between">
              <div>
                <h3 className="text-sm font-semibold text-zinc-900">
                  Edit Reservation
                </h3>
                <p className="text-xs text-zinc-500 mt-0.5">
                  {editingBooking.rooms?.title || "Luxury Suite"}
                </p>
              </div>
              <button
                type="button"
                disabled={savingEdit}
                onClick={() => setEditingBooking(null)}
                className="text-zinc-400 hover:text-zinc-700 p-1 rounded-lg cursor-pointer"
              >
                <X size={18} />
              </button>
            </div>

            <form onSubmit={handleSaveEdit} className="p-5 space-y-4 max-h-[75vh] overflow-y-auto">
              {editError && (
                <div className="p-3 bg-rose-50 border border-rose-200 rounded-lg text-rose-700 text-xs font-medium">
                  {editError}
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                <div className="sm:col-span-2">
                  <label className="block text-[11px] font-semibold uppercase tracking-wider text-zinc-600 mb-1">
                    Guest Name *
                  </label>
                  <input
                    type="text"
                    required
                    value={editForm.guest_name}
                    onChange={(e) => setEditForm((p) => ({ ...p, guest_name: e.target.value }))}
                    className="w-full px-3 py-2 text-xs border border-zinc-200 rounded-lg focus:outline-none focus:border-zinc-900"
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-semibold uppercase tracking-wider text-zinc-600 mb-1">
                    Email Address
                  </label>
                  <input
                    type="email"
                    value={editForm.guest_email}
                    onChange={(e) => setEditForm((p) => ({ ...p, guest_email: e.target.value }))}
                    className="w-full px-3 py-2 text-xs border border-zinc-200 rounded-lg focus:outline-none focus:border-zinc-900"
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-semibold uppercase tracking-wider text-zinc-600 mb-1">
                    Phone Number
                  </label>
                  <input
                    type="text"
                    value={editForm.guest_phone}
                    onChange={(e) => setEditForm((p) => ({ ...p, guest_phone: e.target.value }))}
                    className="w-full px-3 py-2 text-xs border border-zinc-200 rounded-lg focus:outline-none focus:border-zinc-900"
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-semibold uppercase tracking-wider text-zinc-600 mb-1">
                    Check-in Date *
                  </label>
                  <input
                    type="date"
                    required
                    value={editForm.check_in}
                    onChange={(e) => setEditForm((p) => ({ ...p, check_in: e.target.value }))}
                    className="w-full px-3 py-2 text-xs border border-zinc-200 rounded-lg focus:outline-none focus:border-zinc-900"
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-semibold uppercase tracking-wider text-zinc-600 mb-1">
                    Check-out Date *
                  </label>
                  <input
                    type="date"
                    required
                    value={editForm.check_out}
                    onChange={(e) => setEditForm((p) => ({ ...p, check_out: e.target.value }))}
                    className="w-full px-3 py-2 text-xs border border-zinc-200 rounded-lg focus:outline-none focus:border-zinc-900"
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-semibold uppercase tracking-wider text-zinc-600 mb-1">
                    Total Amount (PKR) *
                  </label>
                  <input
                    type="number"
                    required
                    min={0}
                    value={editForm.total_amount}
                    onChange={(e) =>
                      setEditForm((p) => ({ ...p, total_amount: Number(e.target.value) || 0 }))
                    }
                    className="w-full px-3 py-2 text-xs border border-zinc-200 rounded-lg focus:outline-none focus:border-zinc-900"
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-semibold uppercase tracking-wider text-zinc-600 mb-1">
                    Reservation Status
                  </label>
                  <select
                    value={editForm.status}
                    onChange={(e) => setEditForm((p) => ({ ...p, status: e.target.value }))}
                    className="w-full px-3 py-2 text-xs border border-zinc-200 rounded-lg bg-white focus:outline-none focus:border-zinc-900"
                  >
                    <option value="confirmed">Confirmed</option>
                    <option value="pending">Pending</option>
                    <option value="cancelled">Cancelled</option>
                  </select>
                </div>

                <div className="sm:col-span-2">
                  <label className="block text-[11px] font-semibold uppercase tracking-wider text-zinc-600 mb-1">
                    Payment Status
                  </label>
                  <select
                    value={editForm.payment_status}
                    onChange={(e) => setEditForm((p) => ({ ...p, payment_status: e.target.value }))}
                    className="w-full px-3 py-2 text-xs border border-zinc-200 rounded-lg bg-white focus:outline-none focus:border-zinc-900"
                  >
                    <option value="paid">Paid / Slip Uploaded</option>
                    <option value="pay_on_arrival">Pay on Arrival</option>
                  </select>
                </div>

                <div className="sm:col-span-2">
                  <label className="block text-[11px] font-semibold uppercase tracking-wider text-zinc-600 mb-1">
                    Notes &amp; Special Requests
                  </label>
                  <textarea
                    rows={3}
                    value={editForm.notes}
                    onChange={(e) => setEditForm((p) => ({ ...p, notes: e.target.value }))}
                    className="w-full px-3 py-2 text-xs border border-zinc-200 rounded-lg focus:outline-none focus:border-zinc-900 resize-y"
                  />
                </div>
              </div>

              <div className="pt-3 border-t border-zinc-100 flex items-center justify-end gap-2.5">
                <button
                  type="button"
                  disabled={savingEdit}
                  onClick={() => setEditingBooking(null)}
                  className="px-4 py-2 text-xs font-medium text-zinc-600 hover:bg-zinc-100 rounded-lg cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={savingEdit}
                  className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-medium bg-zinc-900 hover:bg-zinc-800 text-white rounded-lg cursor-pointer disabled:opacity-60"
                >
                  {savingEdit && <Loader2 size={13} className="animate-spin" />}
                  <span>Save Changes</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Delete Reservation Confirmation Modal */}
      {deletingBooking && (
        <div
          className="fixed inset-0 z-50 bg-black/70 backdrop-blur-xs flex items-center justify-center p-4"
          onClick={() => !confirmingDelete && setDeletingBooking(null)}
        >
          <div
            className="bg-white rounded-2xl max-w-sm w-full p-6 shadow-2xl border border-zinc-200 space-y-4"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start gap-3">
              <div className="w-9 h-9 rounded-full bg-rose-100 text-rose-600 flex items-center justify-center shrink-0">
                <AlertTriangle size={18} />
              </div>
              <div>
                <h3 className="text-sm font-semibold text-zinc-900">Delete Reservation?</h3>
                <p className="text-xs text-zinc-500 mt-1 leading-relaxed">
                  Are you sure you want to permanently delete the reservation for{" "}
                  <strong className="text-zinc-800">{deletingBooking.guest_name}</strong>? This action cannot be undone.
                </p>
              </div>
            </div>

            <div className="flex items-center justify-end gap-2.5 pt-2">
              <button
                type="button"
                disabled={confirmingDelete}
                onClick={() => setDeletingBooking(null)}
                className="px-4 py-2 text-xs font-medium text-zinc-600 hover:bg-zinc-100 rounded-lg cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={confirmingDelete}
                onClick={handleConfirmDelete}
                className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-medium bg-rose-600 hover:bg-rose-700 text-white rounded-lg cursor-pointer disabled:opacity-60"
              >
                {confirmingDelete && <Loader2 size={13} className="animate-spin" />}
                <span>Delete Reservation</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
