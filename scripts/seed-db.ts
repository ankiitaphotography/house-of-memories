import { config } from "dotenv";
import path from "path";
import { createRequire } from "module";

config({ path: path.resolve(process.cwd(), ".env.local") });

// Resolve @/* the same way as the Next app.
const require = createRequire(import.meta.url);
try {
  require("tsconfig-paths/register");
} catch {
  // optional
}

async function main() {
  const {
    assignments,
    bookingStatusSlices,
    bookings,
    clients,
    dashboardStats,
    deliveries,
    DUMMY_LOGIN,
    dummySessionUser,
    enquiries,
    monthlyBookings,
    payments,
    reportMonthlyRevenue,
    servicePackages,
    teamMembers,
    teamPayments,
  } = await import("../src/data/dummy");
  const {
    packageAddons,
    packageCompareRows,
    packageEvents,
    packageSiteMeta,
    packageTiers,
  } = await import("../src/data/packages");
  const { portfolioCategories, portfolioEntries } = await import("../src/data/portfolio");
  const { websiteHomeContent } = await import("../src/data/website");
  const { execute } = await import("../src/lib/db");
  const { ensureStoreTable, listTables, pingDatabase, setCollection } = await import("../src/lib/store");

  console.log("Connecting to MySQL…");
  await pingDatabase();
  console.log("Connected. Creating all web app tables…");
  await ensureStoreTable();

  const payload = {
    clients,
    bookings,
    services: servicePackages,
    team: teamMembers,
    assignments,
    payments,
    team_payments: teamPayments,
    deliveries,
    enquiries,
    portfolio_categories: portfolioCategories,
    portfolio_entries: portfolioEntries,
    package_events: packageEvents,
    package_tiers: packageTiers,
    package_compare: packageCompareRows,
    package_addons: packageAddons,
    package_meta: packageSiteMeta,
    website_home: websiteHomeContent,
    dashboard_stats: dashboardStats,
    monthly_bookings: monthlyBookings,
    booking_status_slices: bookingStatusSlices,
    report_monthly_revenue: reportMonthlyRevenue,
  } as const;

  for (const [collection, data] of Object.entries(payload)) {
    await setCollection(collection as keyof typeof payload, data as never);
    const size = Array.isArray(data) ? data.length : 1;
    console.log(`  seeded ${collection} (${size})`);
  }

  await execute("DELETE FROM studio_users");
  await execute(
    `
      INSERT INTO studio_users (id, name, email, password, role, initials)
      VALUES (?, ?, ?, ?, ?, ?)
    `,
    [
      dummySessionUser.id,
      dummySessionUser.name,
      DUMMY_LOGIN.email,
      DUMMY_LOGIN.password,
      dummySessionUser.role,
      dummySessionUser.initials,
    ],
  );
  console.log("  seeded studio_users (1)");

  const tables = await listTables();
  console.log("\nTables in database:");
  for (const table of tables) console.log(`  - ${table}`);
  console.log("\nDone. All web app tables are ready with dummy data.");
  process.exit(0);
}

main().catch((error) => {
  console.error("Seed failed:", error);
  process.exit(1);
});
