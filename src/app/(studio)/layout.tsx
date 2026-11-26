"use client";

import { AuthGuard } from "@/components/common/AuthGuard";
import { AppShell } from "@/components/layout/AppShell";
import { AssignmentsProvider } from "@/components/providers/AssignmentsProvider";
import { BookingsProvider } from "@/components/providers/BookingsProvider";
import { ClientsProvider } from "@/components/providers/ClientsProvider";
import { DeliveriesProvider } from "@/components/providers/DeliveriesProvider";
import { PaymentsProvider } from "@/components/providers/PaymentsProvider";
import { PackageOfferingsProvider } from "@/components/providers/PackageOfferingsProvider";
import { PortfolioProvider } from "@/components/providers/PortfolioProvider";
import { ServicesProvider } from "@/components/providers/ServicesProvider";
import { TeamPaymentsProvider } from "@/components/providers/TeamPaymentsProvider";
import { TeamProvider } from "@/components/providers/TeamProvider";

export default function StudioLayout({ children }: { children: React.ReactNode }) {
  return (
    <AuthGuard>
      <ClientsProvider>
        <ServicesProvider>
          <PackageOfferingsProvider>
            <TeamProvider>
              <BookingsProvider>
                <AssignmentsProvider>
                  <PaymentsProvider>
                    <TeamPaymentsProvider>
                      <DeliveriesProvider>
                        <PortfolioProvider>
                          <AppShell>{children}</AppShell>
                        </PortfolioProvider>
                      </DeliveriesProvider>
                    </TeamPaymentsProvider>
                  </PaymentsProvider>
                </AssignmentsProvider>
              </BookingsProvider>
            </TeamProvider>
          </PackageOfferingsProvider>
        </ServicesProvider>
      </ClientsProvider>
    </AuthGuard>
  );
}
