import { formatINR } from "@/lib/format";
import type { Assignment, Booking, ServicePackage, TeamMember } from "@/types";

export interface TeamCharge {
  basis: "Per day" | "Per hour";
  rateLabel: string;
  amount: number;
}

export function parseDurationHours(duration: string) {
  const match = duration.trim().toLowerCase().match(/([\d.]+)\s*(min|mins|minute|minutes|hour|hours|hr|hrs|day|days)?/);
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

export function offeringForPackage(packages: ServicePackage[], packageName: string) {
  return packages.find((item) => item.name === packageName);
}

export function teamChargeForOffering(member: TeamMember | undefined, offering: ServicePackage | undefined): TeamCharge {
  if (!member) {
    return { basis: "Per day", rateLabel: "—", amount: 0 };
  }
  if (offering?.category === "Service") {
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
  packages: ServicePackage[],
  team: TeamMember[],
) {
  const booking = bookings.find((item) => item.booking_code === assignment.booking_code);
  const offering = offeringForPackage(packages, booking?.package_name ?? "");
  const member = team.find((item) => item.name === assignment.member_name);
  return teamChargeForOffering(member, offering);
}
