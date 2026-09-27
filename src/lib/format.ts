export function formatINR(amount: number) {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(amount);
}

export function formatINRCompact(amount: number) {
  if (amount >= 10000000) {
    return `₹${trimDecimal(amount / 10000000)} Cr`;
  }
  if (amount >= 100000) {
    return `₹${trimDecimal(amount / 100000)} L`;
  }
  return formatINR(amount);
}

function trimDecimal(value: number) {
  return Number.isInteger(value) ? value.toString() : value.toFixed(1).replace(/\.0$/, "");
}

export function formatNumber(value: number) {
  return new Intl.NumberFormat("en-IN").format(value);
}

export function formatDate(value: string, options?: Intl.DateTimeFormatOptions) {
  return new Date(value).toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    ...options,
  });
}

export function formatDateRange(from: string, to: string) {
  if (!from) return "—";
  if (!to || from === to) return formatDate(from);
  return `${formatDate(from)} – ${formatDate(to)}`;
}

export function formatDates(dates: string[]) {
  if (!dates.length) return "—";
  return dates.map((date) => formatDate(date)).join(", ");
}

export function formatDayMonth(value: string) {
  return new Date(value).toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
  });
}

export function todayKey(date = new Date()) {
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;
}

export function isPastDate(value: string) {
  return value < todayKey();
}

export function parseDateList(value: string) {
  return value
    .split(",")
    .map((date) => date.trim())
    .filter(Boolean)
    .sort();
}

export function formatLongDate(date = new Date()) {
  return date.toLocaleDateString("en-IN", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
  });
}

export function greetingForHour(hour = new Date().getHours()) {
  if (hour < 12) return "Good morning";
  if (hour < 17) return "Good afternoon";
  return "Good evening";
}
