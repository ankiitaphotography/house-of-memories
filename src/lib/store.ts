import type { RowDataPacket } from "mysql2";
import { execute, getPool, queryRows } from "@/lib/db";
import { SCHEMA_MIGRATIONS, SCHEMA_STATEMENTS } from "@/lib/schema";
import type {
  Assignment,
  Booking,
  Client,
  DashboardStats,
  Delivery,
  Enquiry,
  MonthlyBooking,
  PackageAddon,
  PackageCompareRow,
  PackageEvent,
  PackageSiteMeta,
  PackageTier,
  Payment,
  PortfolioCategory,
  PortfolioEntry,
  ServicePackage,
  StatusSlice,
  TeamMember,
  TeamPayment,
  WebsiteHomeContent,
} from "@/types";

export const STORE_COLLECTIONS = [
  "clients",
  "bookings",
  "services",
  "team",
  "assignments",
  "payments",
  "team_payments",
  "deliveries",
  "enquiries",
  "portfolio_categories",
  "portfolio_entries",
  "package_events",
  "package_tiers",
  "package_compare",
  "package_addons",
  "package_meta",
  "website_home",
  "dashboard_stats",
  "monthly_bookings",
  "booking_status_slices",
  "report_monthly_revenue",
] as const;

export type StoreCollection = (typeof STORE_COLLECTIONS)[number];

export function isStoreCollection(value: string): value is StoreCollection {
  return (STORE_COLLECTIONS as readonly string[]).includes(value);
}

function asJson<T>(value: unknown, fallback: T): T {
  if (value == null) return fallback;
  if (typeof value === "string") {
    try {
      return JSON.parse(value) as T;
    } catch {
      return fallback;
    }
  }
  return value as T;
}

function bool(value: unknown) {
  return value === true || value === 1 || value === "1";
}

function num(value: unknown) {
  return Number(value ?? 0);
}

function dateStr(value: unknown) {
  if (value instanceof Date) return value.toISOString().slice(0, 10);
  return String(value ?? "").slice(0, 10);
}

export async function ensureStoreTable() {
  for (const statement of SCHEMA_STATEMENTS) {
    await execute(statement);
  }
  for (const statement of SCHEMA_MIGRATIONS) {
    try {
      await execute(statement);
    } catch {
      // Column/table may already exist on upgraded databases.
    }
  }
}

const tableLocks = new Map<string, Promise<void>>();

/** Runs table rewrites one at a time so overlapping saves can't interleave DELETE/INSERT. */
async function withTableLock(table: string, task: () => Promise<void>) {
  const previous = tableLocks.get(table) ?? Promise.resolve();
  const current = previous.catch(() => undefined).then(task);
  tableLocks.set(table, current);
  try {
    await current;
  } finally {
    if (tableLocks.get(table) === current) tableLocks.delete(table);
  }
}

async function replaceTable(table: string, rows: Record<string, unknown>[], columns: string[]) {
  await withTableLock(table, async () => {
    const connection = await (await getPool()).getConnection();
    try {
      await connection.beginTransaction();
      await connection.execute(`DELETE FROM ${table}`);
      if (rows.length) {
        const placeholders = `(${columns.map(() => "?").join(", ")})`;
        const sql = `INSERT INTO ${table} (${columns.join(", ")}) VALUES ${placeholders}`;
        for (const row of rows) {
          await connection.execute(
            sql,
            columns.map((column) => row[column] ?? null) as never,
          );
        }
      }
      await connection.commit();
    } catch (error) {
      await connection.rollback().catch(() => undefined);
      throw error;
    } finally {
      connection.release();
    }
  });
}

async function getClients(): Promise<Client[]> {
  const rows = await queryRows<RowDataPacket[]>("SELECT * FROM clients ORDER BY id");
  return rows.map((row) => ({
    id: num(row.id),
    name: String(row.name),
    email: String(row.email),
    phone: String(row.phone),
    venue: String(row.venue),
    events: num(row.events),
    created_at: dateStr(row.created_at),
  }));
}

async function setClients(data: Client[]) {
  await replaceTable(
    "clients",
    data.map((row) => ({ ...row })),
    ["id", "name", "email", "phone", "venue", "events", "created_at"],
  );
}

async function getBookings(): Promise<Booking[]> {
  const rows = await queryRows<RowDataPacket[]>("SELECT * FROM bookings ORDER BY id");
  return rows.map((row) => ({
    id: num(row.id),
    booking_code: String(row.booking_code),
    client_id: num(row.client_id),
    client_name: String(row.client_name),
    event_type: String(row.event_type),
    event_dates: asJson<string[]>(row.event_dates, []),
    venue: String(row.venue),
    package_name: String(row.package_name),
    addons: asJson<string[]>(row.addons, []),
    booking_type: row.booking_type as Booking["booking_type"],
    referred_by: String(row.referred_by ?? ""),
    status: row.status as Booking["status"],
    amount: num(row.amount),
    created_at: dateStr(row.created_at),
  }));
}

async function setBookings(data: Booking[]) {
  await replaceTable(
    "bookings",
    data.map((row) => ({
      ...row,
      event_dates: JSON.stringify(row.event_dates ?? []),
      addons: JSON.stringify(row.addons ?? []),
    })),
    [
      "id",
      "booking_code",
      "client_id",
      "client_name",
      "event_type",
      "event_dates",
      "venue",
      "package_name",
      "addons",
      "booking_type",
      "referred_by",
      "status",
      "amount",
      "created_at",
    ],
  );
}

async function getServices(): Promise<ServicePackage[]> {
  const rows = await queryRows<RowDataPacket[]>("SELECT * FROM services ORDER BY id");
  return rows.map((row) => ({
    id: num(row.id),
    name: String(row.name),
    category: row.category as ServicePackage["category"],
    event_type: String(row.event_type),
    duration: String(row.duration),
    price: num(row.price),
    bookings: num(row.bookings),
    active: bool(row.active),
  }));
}

async function setServices(data: ServicePackage[]) {
  await replaceTable(
    "services",
    data.map((row) => ({ ...row, active: row.active ? 1 : 0 })),
    ["id", "name", "category", "event_type", "duration", "price", "bookings", "active"],
  );
}

async function getTeam(): Promise<TeamMember[]> {
  const rows = await queryRows<RowDataPacket[]>("SELECT * FROM team_members ORDER BY id");
  return rows.map((row) => ({
    id: num(row.id),
    name: String(row.name),
    role: row.role as TeamMember["role"],
    email: String(row.email),
    phone: String(row.phone),
    per_day_charge: num(row.per_day_charge),
    per_hour_charge: num(row.per_hour_charge),
    assignments: num(row.assignments),
    status: row.status as TeamMember["status"],
  }));
}

async function setTeam(data: TeamMember[]) {
  await replaceTable(
    "team_members",
    data.map((row) => ({ ...row })),
    [
      "id",
      "name",
      "role",
      "email",
      "phone",
      "per_day_charge",
      "per_hour_charge",
      "assignments",
      "status",
    ],
  );
}

async function getAssignments(): Promise<Assignment[]> {
  const rows = await queryRows<RowDataPacket[]>("SELECT * FROM assignments ORDER BY id");
  return rows.map((row) => ({
    id: num(row.id),
    booking_code: String(row.booking_code),
    event_type: String(row.event_type),
    event_date: dateStr(row.event_date),
    member_name: String(row.member_name),
    role: String(row.role),
    location: String(row.location),
    status: row.status as Assignment["status"],
  }));
}

async function setAssignments(data: Assignment[]) {
  await replaceTable(
    "assignments",
    data.map((row) => ({ ...row })),
    ["id", "booking_code", "event_type", "event_date", "member_name", "role", "location", "status"],
  );
}

async function getPayments(): Promise<Payment[]> {
  const rows = await queryRows<RowDataPacket[]>("SELECT * FROM payments ORDER BY id");
  return rows.map((row) => ({
    id: num(row.id),
    invoice_no: String(row.invoice_no),
    client_name: String(row.client_name),
    booking_code: String(row.booking_code),
    amount: num(row.amount),
    paid: num(row.paid),
    status: row.status as Payment["status"],
    due_date: dateStr(row.due_date),
    history: asJson(row.history, []),
  }));
}

async function setPayments(data: Payment[]) {
  await replaceTable(
    "payments",
    data.map((row) => ({ ...row, history: JSON.stringify(row.history ?? []) })),
    ["id", "invoice_no", "client_name", "booking_code", "amount", "paid", "status", "due_date", "history"],
  );
}

async function getTeamPayments(): Promise<TeamPayment[]> {
  const rows = await queryRows<RowDataPacket[]>("SELECT * FROM team_payments ORDER BY id");
  return rows.map((row) => ({
    id: num(row.id),
    payout_no: String(row.payout_no),
    member_name: String(row.member_name),
    booking_code: String(row.booking_code),
    event_date: dateStr(row.event_date),
    basis: row.basis as TeamPayment["basis"],
    amount: num(row.amount),
    paid: num(row.paid),
    status: row.status as TeamPayment["status"],
    due_date: dateStr(row.due_date),
    history: asJson(row.history, []),
  }));
}

async function setTeamPayments(data: TeamPayment[]) {
  await replaceTable(
    "team_payments",
    data.map((row) => ({ ...row, history: JSON.stringify(row.history ?? []) })),
    [
      "id",
      "payout_no",
      "member_name",
      "booking_code",
      "event_date",
      "basis",
      "amount",
      "paid",
      "status",
      "due_date",
      "history",
    ],
  );
}

async function getDeliveries(): Promise<Delivery[]> {
  const rows = await queryRows<RowDataPacket[]>("SELECT * FROM deliveries ORDER BY id");
  return rows.map((row) => ({
    id: num(row.id),
    booking_code: String(row.booking_code),
    client_name: String(row.client_name),
    items: String(row.items),
    editor: String(row.editor ?? ""),
    due_date: dateStr(row.due_date),
    status: row.status as Delivery["status"],
    steps: asJson(row.steps, []),
  }));
}

async function setDeliveries(data: Delivery[]) {
  await replaceTable(
    "deliveries",
    data.map((row) => ({ ...row, steps: JSON.stringify(row.steps ?? []) })),
    ["id", "booking_code", "client_name", "items", "editor", "due_date", "status", "steps"],
  );
}

async function getEnquiries(): Promise<Enquiry[]> {
  const rows = await queryRows<RowDataPacket[]>("SELECT * FROM enquiries ORDER BY id");
  return rows.map((row) => ({
    id: num(row.id),
    name: String(row.name),
    email: String(row.email),
    phone: String(row.phone),
    event_type: String(row.event_type),
    event_dates: asJson<string[]>(row.event_dates, []),
    venue: String(row.venue),
    package_name: String(row.package_name),
    amount: num(row.amount),
    booking_type: row.booking_type as Enquiry["booking_type"],
    referred_by: String(row.referred_by ?? ""),
    source: String(row.source),
    status: row.status as Enquiry["status"],
  }));
}

async function setEnquiries(data: Enquiry[]) {
  await replaceTable(
    "enquiries",
    data.map((row) => ({ ...row, event_dates: JSON.stringify(row.event_dates) })),
    [
      "id",
      "name",
      "email",
      "phone",
      "event_type",
      "event_dates",
      "venue",
      "package_name",
      "amount",
      "booking_type",
      "referred_by",
      "source",
      "status",
    ],
  );
}

async function getPortfolioCategories(): Promise<PortfolioCategory[]> {
  const rows = await queryRows<RowDataPacket[]>(
    "SELECT * FROM portfolio_categories ORDER BY display_order, id",
  );
  return rows.map((row) => ({
    id: num(row.id),
    name: String(row.name),
    slug: String(row.slug),
    cover: String(row.cover),
    description: String(row.description),
    display_order: num(row.display_order),
  }));
}

async function setPortfolioCategories(data: PortfolioCategory[]) {
  await replaceTable(
    "portfolio_categories",
    data.map((row) => ({ ...row })),
    ["id", "name", "slug", "cover", "description", "display_order"],
  );
}

async function getPortfolioEntries(): Promise<PortfolioEntry[]> {
  const rows = await queryRows<RowDataPacket[]>("SELECT * FROM portfolio_entries ORDER BY id");
  return rows.map((row) => ({
    id: num(row.id),
    title: String(row.title),
    slug: String(row.slug),
    category_id: num(row.category_id),
    category: String(row.category),
    event_date: dateStr(row.event_date),
    location: String(row.location),
    cover: String(row.cover),
    description: String(row.description),
    featured: bool(row.featured),
    status: row.status as PortfolioEntry["status"],
    photography_team: String(row.photography_team ?? ""),
    cinematography_team: String(row.cinematography_team ?? ""),
    drone: bool(row.drone),
    album_type: String(row.album_type ?? ""),
    sections: asJson(row.sections, []),
  }));
}

async function setPortfolioEntries(data: PortfolioEntry[]) {
  await replaceTable(
    "portfolio_entries",
    data.map((row) => ({
      ...row,
      featured: row.featured ? 1 : 0,
      drone: row.drone ? 1 : 0,
      sections: JSON.stringify(row.sections ?? []),
    })),
    [
      "id",
      "title",
      "slug",
      "category_id",
      "category",
      "event_date",
      "location",
      "cover",
      "description",
      "featured",
      "status",
      "photography_team",
      "cinematography_team",
      "drone",
      "album_type",
      "sections",
    ],
  );
}

async function getPackageEvents(): Promise<PackageEvent[]> {
  const rows = await queryRows<RowDataPacket[]>(
    "SELECT * FROM package_events ORDER BY display_order, id",
  );
  return rows.map((row) => ({
    id: num(row.id),
    name: String(row.name),
    slug: String(row.slug),
    icon: String(row.icon),
    description: String(row.description),
    cover: String(row.cover),
    headline: String(row.headline),
    display_order: num(row.display_order),
    active: bool(row.active),
  }));
}

async function setPackageEvents(data: PackageEvent[]) {
  await replaceTable(
    "package_events",
    data.map((row) => ({ ...row, active: row.active ? 1 : 0 })),
    ["id", "name", "slug", "icon", "description", "cover", "headline", "display_order", "active"],
  );
}

async function getPackageTiers(): Promise<PackageTier[]> {
  const rows = await queryRows<RowDataPacket[]>(
    "SELECT * FROM package_tiers ORDER BY display_order, id",
  );
  return rows.map((row) => ({
    id: num(row.id),
    event_id: num(row.event_id),
    name: String(row.name),
    slug: String(row.slug),
    subtitle: String(row.subtitle),
    price: num(row.price),
    duration: String(row.duration),
    features: asJson(row.features, []),
    included: asJson(row.included, []),
    popular: bool(row.popular),
    display_order: num(row.display_order),
    active: bool(row.active),
  }));
}

async function setPackageTiers(data: PackageTier[]) {
  await replaceTable(
    "package_tiers",
    data.map((row) => ({
      ...row,
      features: JSON.stringify(row.features ?? []),
      included: JSON.stringify(row.included ?? []),
      popular: row.popular ? 1 : 0,
      active: row.active ? 1 : 0,
    })),
    [
      "id",
      "event_id",
      "name",
      "slug",
      "subtitle",
      "price",
      "duration",
      "features",
      "included",
      "popular",
      "display_order",
      "active",
    ],
  );
}

async function getPackageCompare(): Promise<PackageCompareRow[]> {
  const rows = await queryRows<RowDataPacket[]>(
    "SELECT * FROM package_compare ORDER BY display_order, id",
  );
  return rows.map((row) => ({
    id: num(row.id),
    event_id: num(row.event_id),
    label: String(row.label),
    values: asJson(row.values_json, {}),
    display_order: num(row.display_order),
  }));
}

async function setPackageCompare(data: PackageCompareRow[]) {
  await replaceTable(
    "package_compare",
    data.map((row) => ({
      id: row.id,
      event_id: row.event_id,
      label: row.label,
      values_json: JSON.stringify(row.values ?? {}),
      display_order: row.display_order,
    })),
    ["id", "event_id", "label", "values_json", "display_order"],
  );
}

async function getPackageAddons(): Promise<PackageAddon[]> {
  const rows = await queryRows<RowDataPacket[]>(
    "SELECT * FROM package_addons ORDER BY display_order, id",
  );
  return rows.map((row) => ({
    id: num(row.id),
    name: String(row.name),
    icon: String(row.icon),
    price_label: String(row.price_label),
    display_order: num(row.display_order),
    active: bool(row.active),
  }));
}

async function setPackageAddons(data: PackageAddon[]) {
  await replaceTable(
    "package_addons",
    data.map((row) => ({ ...row, active: row.active ? 1 : 0 })),
    ["id", "name", "icon", "price_label", "display_order", "active"],
  );
}

async function getPackageMeta(): Promise<PackageSiteMeta | null> {
  const rows = await queryRows<RowDataPacket[]>("SELECT * FROM package_meta WHERE id = 1 LIMIT 1");
  if (!rows.length) return null;
  const row = rows[0];
  return {
    hero_title: String(row.hero_title),
    hero_copy: String(row.hero_copy),
    hero_image: String(row.hero_image),
    payment_note: String(row.payment_note),
    delivery_photos: String(row.delivery_photos),
    delivery_video: String(row.delivery_video),
    customizable_note: String(row.customizable_note),
    process_steps: asJson(row.process_steps, []),
  };
}

async function setPackageMeta(data: PackageSiteMeta) {
  await execute("DELETE FROM package_meta");
  await execute(
    `
      INSERT INTO package_meta
        (id, hero_title, hero_copy, hero_image, payment_note, delivery_photos, delivery_video, customizable_note, process_steps)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
    `,
    [
      1,
      data.hero_title,
      data.hero_copy,
      data.hero_image,
      data.payment_note,
      data.delivery_photos,
      data.delivery_video,
      data.customizable_note,
      JSON.stringify(data.process_steps ?? []),
    ],
  );
}

async function getWebsiteHome(): Promise<WebsiteHomeContent | null> {
  const rows = await queryRows<RowDataPacket[]>("SELECT payload FROM website_home WHERE id = 1 LIMIT 1");
  if (!rows.length) return null;
  return asJson<WebsiteHomeContent>(rows[0].payload, null as never);
}

async function setWebsiteHome(data: WebsiteHomeContent) {
  await execute("DELETE FROM website_home");
  await execute("INSERT INTO website_home (id, payload) VALUES (1, ?)", [JSON.stringify(data)]);
}

async function getDashboardStats(): Promise<DashboardStats | null> {
  const rows = await queryRows<RowDataPacket[]>("SELECT payload FROM dashboard_stats WHERE id = 1 LIMIT 1");
  if (!rows.length) return null;
  return asJson<DashboardStats>(rows[0].payload, null as never);
}

async function setDashboardStats(data: DashboardStats) {
  await execute("DELETE FROM dashboard_stats");
  await execute("INSERT INTO dashboard_stats (id, payload) VALUES (1, ?)", [JSON.stringify(data)]);
}

async function getMonthlyBookings(): Promise<MonthlyBooking[]> {
  const rows = await queryRows<RowDataPacket[]>("SELECT month, bookings FROM monthly_bookings ORDER BY id");
  return rows.map((row) => ({ month: String(row.month), bookings: num(row.bookings) }));
}

async function setMonthlyBookings(data: MonthlyBooking[]) {
  await execute("DELETE FROM monthly_bookings");
  if (!data.length) return;
  await replaceTable(
    "monthly_bookings",
    data.map((row, index) => ({ id: index + 1, month: row.month, bookings: row.bookings })),
    ["id", "month", "bookings"],
  );
}

async function getBookingStatusSlices(): Promise<StatusSlice[]> {
  const rows = await queryRows<RowDataPacket[]>(
    "SELECT name, value, color FROM booking_status_slices ORDER BY id",
  );
  return rows.map((row) => ({
    name: row.name as StatusSlice["name"],
    value: num(row.value),
    color: String(row.color),
  }));
}

async function setBookingStatusSlices(data: StatusSlice[]) {
  await execute("DELETE FROM booking_status_slices");
  if (!data.length) return;
  await replaceTable(
    "booking_status_slices",
    data.map((row, index) => ({ id: index + 1, name: row.name, value: row.value, color: row.color })),
    ["id", "name", "value", "color"],
  );
}

async function getReportMonthlyRevenue(): Promise<{ month: string; revenue: number }[]> {
  const rows = await queryRows<RowDataPacket[]>(
    "SELECT month, revenue FROM report_monthly_revenue ORDER BY id",
  );
  return rows.map((row) => ({ month: String(row.month), revenue: num(row.revenue) }));
}

async function setReportMonthlyRevenue(data: { month: string; revenue: number }[]) {
  await execute("DELETE FROM report_monthly_revenue");
  if (!data.length) return;
  await replaceTable(
    "report_monthly_revenue",
    data.map((row, index) => ({ id: index + 1, month: row.month, revenue: row.revenue })),
    ["id", "month", "revenue"],
  );
}

export async function getCollection<T>(collection: StoreCollection): Promise<T | null> {
  switch (collection) {
    case "clients":
      return (await getClients()) as T;
    case "bookings":
      return (await getBookings()) as T;
    case "services":
      return (await getServices()) as T;
    case "team":
      return (await getTeam()) as T;
    case "assignments":
      return (await getAssignments()) as T;
    case "payments":
      return (await getPayments()) as T;
    case "team_payments":
      return (await getTeamPayments()) as T;
    case "deliveries":
      return (await getDeliveries()) as T;
    case "enquiries":
      return (await getEnquiries()) as T;
    case "portfolio_categories":
      return (await getPortfolioCategories()) as T;
    case "portfolio_entries":
      return (await getPortfolioEntries()) as T;
    case "package_events":
      return (await getPackageEvents()) as T;
    case "package_tiers":
      return (await getPackageTiers()) as T;
    case "package_compare":
      return (await getPackageCompare()) as T;
    case "package_addons":
      return (await getPackageAddons()) as T;
    case "package_meta":
      return (await getPackageMeta()) as T;
    case "website_home":
      return (await getWebsiteHome()) as T;
    case "dashboard_stats":
      return (await getDashboardStats()) as T;
    case "monthly_bookings":
      return (await getMonthlyBookings()) as T;
    case "booking_status_slices":
      return (await getBookingStatusSlices()) as T;
    case "report_monthly_revenue":
      return (await getReportMonthlyRevenue()) as T;
    default:
      return null;
  }
}

export async function setCollection<T>(collection: StoreCollection, data: T) {
  switch (collection) {
    case "clients":
      await setClients(data as Client[]);
      return;
    case "bookings":
      await setBookings(data as Booking[]);
      return;
    case "services":
      await setServices(data as ServicePackage[]);
      return;
    case "team":
      await setTeam(data as TeamMember[]);
      return;
    case "assignments":
      await setAssignments(data as Assignment[]);
      return;
    case "payments":
      await setPayments(data as Payment[]);
      return;
    case "team_payments":
      await setTeamPayments(data as TeamPayment[]);
      return;
    case "deliveries":
      await setDeliveries(data as Delivery[]);
      return;
    case "enquiries":
      await setEnquiries(data as Enquiry[]);
      return;
    case "portfolio_categories":
      await setPortfolioCategories(data as PortfolioCategory[]);
      return;
    case "portfolio_entries":
      await setPortfolioEntries(data as PortfolioEntry[]);
      return;
    case "package_events":
      await setPackageEvents(data as PackageEvent[]);
      return;
    case "package_tiers":
      await setPackageTiers(data as PackageTier[]);
      return;
    case "package_compare":
      await setPackageCompare(data as PackageCompareRow[]);
      return;
    case "package_addons":
      await setPackageAddons(data as PackageAddon[]);
      return;
    case "package_meta":
      await setPackageMeta(data as PackageSiteMeta);
      return;
    case "website_home":
      await setWebsiteHome(data as WebsiteHomeContent);
      return;
    case "dashboard_stats":
      await setDashboardStats(data as DashboardStats);
      return;
    case "monthly_bookings":
      await setMonthlyBookings(data as MonthlyBooking[]);
      return;
    case "booking_status_slices":
      await setBookingStatusSlices(data as StatusSlice[]);
      return;
    case "report_monthly_revenue":
      await setReportMonthlyRevenue(data as { month: string; revenue: number }[]);
      return;
    default:
      throw new Error(`Unknown collection: ${collection}`);
  }
}

export async function pingDatabase() {
  const pool = await getPool();
  const connection = await pool.getConnection();
  try {
    await connection.ping();
    return true;
  } finally {
    connection.release();
  }
}

export async function listTables() {
  const rows = await queryRows<RowDataPacket[]>("SHOW TABLES");
  return rows.map((row) => Object.values(row)[0] as string);
}
