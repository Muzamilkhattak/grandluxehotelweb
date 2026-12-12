const SYSTEM_TAG_PREFIXES = [
  "total_rooms:",
  "ical_url:",
  "max_adults:",
  "max_children:",
] as const;

/**
 * Returns true if an amenity entry is an internal system metadata tag
 * rather than a public-facing room amenity.
 */
export function isSystemRoomTag(item: unknown): boolean {
  if (typeof item !== "string") return false;
  return SYSTEM_TAG_PREFIXES.some((prefix) => item.startsWith(prefix));
}

function getAmenityTagInt(room: any, prefix: string): number | null {
  if (!Array.isArray(room?.amenities)) return null;
  const tag = room.amenities.find(
    (a: unknown) => typeof a === "string" && a.startsWith(prefix)
  );
  if (!tag) return null;
  const parsed = parseInt(tag.slice(prefix.length), 10);
  return isNaN(parsed) ? null : parsed;
}

export function getRoomTotalCount(room: any): number {
  if (typeof room?.total_rooms === "number" && room.total_rooms > 0) {
    return room.total_rooms;
  }
  if (typeof room?.quantity === "number" && room.quantity > 0) {
    return room.quantity;
  }
  const tagCount = getAmenityTagInt(room, "total_rooms:");
  if (tagCount !== null && tagCount > 0) {
    return tagCount;
  }
  return 1;
}

export function hasExplicitAdultsChildren(room: any): boolean {
  return (
    typeof room?.max_adults === "number" ||
    getAmenityTagInt(room, "max_adults:") !== null
  );
}

export function getRoomMaxAdults(room: any): number {
  if (typeof room?.max_adults === "number" && room.max_adults > 0) {
    return room.max_adults;
  }
  const tagAdults = getAmenityTagInt(room, "max_adults:");
  if (tagAdults !== null && tagAdults > 0) {
    return tagAdults;
  }
  const fallback = Number(room?.capacity ?? room?.capacity_guests ?? 2);
  return fallback > 0 ? fallback : 2;
}

export function getRoomMaxChildren(room: any): number {
  if (typeof room?.max_children === "number" && room.max_children >= 0) {
    return room.max_children;
  }
  const tagChildren = getAmenityTagInt(room, "max_children:");
  if (tagChildren !== null && tagChildren >= 0) {
    return tagChildren;
  }
  return 0;
}

export function getRoomTotalCapacity(room: any): number {
  if (hasExplicitAdultsChildren(room)) {
    return getRoomMaxAdults(room) + getRoomMaxChildren(room);
  }
  const fallback = Number(room?.capacity ?? room?.capacity_guests ?? 2);
  return fallback > 0 ? fallback : 2;
}

export function doesRoomFitParty(
  room: any,
  adults: number,
  children: number
): boolean {
  if (hasExplicitAdultsChildren(room)) {
    return (
      getRoomMaxAdults(room) >= adults &&
      getRoomMaxChildren(room) >= children
    );
  }
  return getRoomTotalCapacity(room) >= adults + children;
}

export function formatRoomCapacity(room: any): string {
  const adults = getRoomMaxAdults(room);
  const children = getRoomMaxChildren(room);
  const adultLabel = `${adults} ${adults === 1 ? "Adult" : "Adults"}`;
  const childLabel = `${children} ${children === 1 ? "Child" : "Children"}`;
  return `${adultLabel}, ${childLabel}`;
}
