"use client";

import { AuthGuard } from "@/components/common/AuthGuard";
import { AppShell } from "@/components/layout/AppShell";
import { AnalyticsProvider } from "@/components/providers/AnalyticsProvider";
import { AssignmentsProvider } from "@/components/providers/AssignmentsProvider";
import { BookingsProvider } from "@/components/providers/BookingsProvider";
import { ClientsProvider } from "@/components/providers/ClientsProvider";
import { DeliveriesProvider } from "@/components/providers/DeliveriesProvider";
import { EnquiriesProvider } from "@/components/providers/EnquiriesProvider";
import { PaymentsProvider } from "@/components/providers/PaymentsProvider";
import { ServicesProvider } from "@/components/providers/ServicesProvider";
import { TeamPaymentsProvider } from "@/components/providers/TeamPaymentsProvider";
import { TeamProvider } from "@/components/providers/TeamProvider";

export default function StudioLayout({ children }: { children: React.ReactNode }) {
  return (
    <AuthGuard>
      <AnalyticsProvider>
        <ClientsProvider>
          <ServicesProvider>
            <TeamProvider>
              <BookingsProvider>
                <AssignmentsProvider>
                  <PaymentsProvider>
                    <TeamPaymentsProvider>
                      <DeliveriesProvider>
                        <EnquiriesProvider>
                          <AppShell>{children}</AppShell>
                        </EnquiriesProvider>
                      </DeliveriesProvider>
                    </TeamPaymentsProvider>
                  </PaymentsProvider>
                </AssignmentsProvider>
              </BookingsProvider>
            </TeamProvider>
          </ServicesProvider>
        </ClientsProvider>
      </AnalyticsProvider>
    </AuthGuard>
  );
}
