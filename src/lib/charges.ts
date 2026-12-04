import { formatINR } from "@/lib/format";
import type { Assignment, Booking, PackageEvent, PackageTier, TeamMember } from "@/types";

export interface TeamCharge {
  basis: "Per day" | "Per hour";
  rateLabel: string;
  amount: number;
}

export interface BookingOffering {
  name: string;
  duration: string;
  price: number;
  hourly: boolean;
}

export function parseDurationHours(duration: string) {
  const match = duration
    .trim()
    .toLowerCase()
    .match(/([\d.]+)\s*(min|mins|minute|minutes|hour|hours|hr|hrs|day|days)?/);
  if (!match) return 1;
  const value = Number(match[1]);
  if (!Number.isFinite(value) || value <= 0) return 1;
  const unit = match[2] ?? "hour";
  if (unit.startsWith("min")) return value / 60;
  if (unit.startsWith("day")) return value * 8;
  return value;
}

export function formatHours(hours: number) {
  const rounded = Number.isInteger(hours) ? String(hours) : hours.toFixed(1).replace(/\.0$/, "");
  return `${rounded} hr${hours === 1 ? "" : "s"}`;
}

function isHourlyDuration(duration: string) {
  return /hour|hr|min/i.test(duration) && !/day/i.test(duration);
}

export function offeringForBooking(
  events: PackageEvent[],
  tiers: PackageTier[],
  booking: Pick<Booking, "event_type" | "package_name"> | undefined,
): BookingOffering | undefined {
  if (!booking?.package_name) return undefined;
  const event = events.find((item) => item.name === booking.event_type);
  if (!event) return undefined;
  const tier = tiers.find(
    (item) => item.event_id === event.id && item.name === booking.package_name && item.active,
  );
  if (!tier) {
    const anyTier = tiers.find((item) => item.name === booking.package_name);
    if (!anyTier) return undefined;
    return {
      name: anyTier.name,
      duration: anyTier.duration,
      price: anyTier.price,
      hourly: isHourlyDuration(anyTier.duration),
    };
  }
  return {
    name: tier.name,
    duration: tier.duration,
    price: tier.price,
    hourly: isHourlyDuration(tier.duration),
  };
}

export function teamChargeForOffering(
  member: TeamMember | undefined,
  offering: BookingOffering | undefined,
): TeamCharge {
  if (!member) {
    return { basis: "Per day", rateLabel: "—", amount: 0 };
  }
  if (offering?.hourly) {
    const hours = parseDurationHours(offering.duration);
    return {
      basis: "Per hour",
      rateLabel: `${formatINR(member.per_hour_charge)} × ${formatHours(hours)}`,
      amount: Math.round(member.per_hour_charge * hours),
    };
  }
  return {
    basis: "Per day",
    rateLabel: formatINR(member.per_day_charge),
    amount: member.per_day_charge,
  };
}

export function teamChargeForAssignment(
  assignment: Assignment,
  bookings: Booking[],
  events: PackageEvent[],
  tiers: PackageTier[],
  team: TeamMember[],
) {
  const booking = bookings.find((item) => item.booking_code === assignment.booking_code);
  const offering = offeringForBooking(events, tiers, booking);
  const member = team.find((item) => item.name === assignment.member_name);
  return teamChargeForOffering(member, offering);
}
