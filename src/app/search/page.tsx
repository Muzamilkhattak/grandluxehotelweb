import { Suspense } from "react";
import { createClient } from "@/utils/supabase/server";
import { cookies } from "next/headers";
import SearchResultsClient, { SearchRoom } from "@/components/search/SearchResultsClient";
import {
  doesRoomFitParty,
  getRoomTotalCapacity,
  getRoomTotalCount,
} from "@/utils/room-inventory";
import { Loader2 } from "lucide-react";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Search Suites & Check Availability | Signature Art Hotel",
  description: "Find and book available luxury rooms and suites matching your exact dates and party size.",
};

export default async function SearchPage({
  searchParams,
}: {
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>;
}) {
  const resolvedParams = await searchParams;

  const today = new Date();
  const year = today.getFullYear();
  const month = String(today.getMonth() + 1).padStart(2, "0");
  const day = String(today.getDate()).padStart(2, "0");
  const defaultCheckIn = `${year}-${month}-${day}`;

  const nextDay = new Date(today);
  nextDay.setDate(nextDay.getDate() + 2);
  const nextYear = nextDay.getFullYear();
  const nextMonth = String(nextDay.getMonth() + 1).padStart(2, "0");
  const nextDate = String(nextDay.getDate()).padStart(2, "0");
  const defaultCheckOut = `${nextYear}-${nextMonth}-${nextDate}`;

  const rawCheckin = (resolvedParams.checkin as string) || "";
  const rawCheckout = (resolvedParams.checkout as string) || "";

  const checkin = (rawCheckin && rawCheckin >= defaultCheckIn) ? rawCheckin : defaultCheckIn;
  const checkout = (rawCheckout && rawCheckout > checkin) ? rawCheckout : defaultCheckOut;
  const parsedAdults = parseInt((resolvedParams.adults as string) || "2", 10);
  const adults = !isNaN(parsedAdults) && parsedAdults > 0 ? parsedAdults : 2;
  const parsedChildren = parseInt((resolvedParams.children as string) || "0", 10);
  const children = !isNaN(parsedChildren) && parsedChildren >= 0 ? parsedChildren : 0;
  const totalGuests = adults + children;

  const cookieStore = await cookies();
  const supabase = await createClient(cookieStore);

  // 1. Fetch all active rooms
  const { data: rawRooms } = await supabase
    .from("rooms")
    .select("*")
    .order("price_per_night", { ascending: false });

  const rooms: SearchRoom[] = rawRooms || [];

  // 2. Fetch overlapping bookings for date range
  const bookedCountsByRoom: Record<string, number> = {};

  if (checkin && checkout && new Date(checkout) > new Date(checkin)) {
    const { data: overlappingBookings } = await supabase
      .from("bookings")
      .select("room_id")
      .neq("status", "cancelled")
      .lt("check_in", checkout)
      .gt("check_out", checkin);

    if (overlappingBookings) {
      overlappingBookings.forEach((b) => {
        bookedCountsByRoom[b.room_id] = (bookedCountsByRoom[b.room_id] || 0) + 1;
      });
    }
  }

  // 3. Classify rooms into Recommended, Other Available, and Booked
  const recommendedRooms: SearchRoom[] = [];
  const otherRooms: SearchRoom[] = [];
  const bookedRooms: SearchRoom[] = [];

  rooms.forEach((room) => {
    const totalRoomsInCategory = getRoomTotalCount(room);
    const bookedCount = bookedCountsByRoom[room.id] || 0;
    const availableRooms = Math.max(0, totalRoomsInCategory - bookedCount);
    const enrichedRoom: SearchRoom = {
      ...room,
      total_rooms: totalRoomsInCategory,
      available_rooms: availableRooms,
    };

    if (availableRooms <= 0) {
      bookedRooms.push(enrichedRoom);
      return;
    }

    if (doesRoomFitParty(enrichedRoom, adults, children)) {
      recommendedRooms.push(enrichedRoom);
    } else {
      otherRooms.push(enrichedRoom);
    }
  });

  // Sort recommended rooms so the closest fit comes first, then by nightly rate
  recommendedRooms.sort((a, b) => {
    const capDiff = getRoomTotalCapacity(a) - getRoomTotalCapacity(b);
    if (capDiff !== 0) return capDiff;
    return Number(a.price_per_night || 0) - Number(b.price_per_night || 0);
  });

  return (
    <main className="min-h-screen bg-[#FDFBF7] text-[#000000]">
      {/* Top Hero Banner */}
      <section className="relative bg-[#0F141C] text-white py-16 sm:py-24 overflow-hidden border-b border-white/10">
        <div className="absolute inset-0 bg-gradient-to-r from-black/80 via-black/60 to-black/80 z-10" />
        <div className="absolute top-1/4 left-1/3 w-[500px] h-[500px] bg-[#d7b56d]/15 rounded-full blur-[140px] pointer-events-none" />

        <div className="max-w-7xl mx-auto px-4 relative z-20 text-center">
          <h1 className="font-marcellus text-3xl sm:text-5xl md:text-6xl text-white font-normal mb-3">
            Welcome to Signature Art Hotel Suites
          </h1>
          <p className="font-jost text-gray-300 text-sm sm:text-base max-w-xl mx-auto">
            Personalized suite recommendations matched to your travel dates and party size with guaranteed best rates.
          </p>
        </div>
      </section>

      {/* Main Search Results Component */}
      <Suspense
        fallback={
          <div className="py-24 flex flex-col items-center justify-center">
            <Loader2 size={36} className="animate-spin text-[#d7b56d] mb-4" />
            <p className="font-jost text-gray-600">Finding the best suites for your stay...</p>
          </div>
        }
      >
        <SearchResultsClient
          initialCheckIn={checkin}
          initialCheckOut={checkout}
          initialAdults={adults}
          initialChildren={children}
          recommendedRooms={recommendedRooms}
          otherRooms={otherRooms}
          bookedRooms={bookedRooms}
        />
      </Suspense>
    </main>
  );
}
