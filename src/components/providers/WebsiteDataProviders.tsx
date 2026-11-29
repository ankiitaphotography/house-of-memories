"use client";

import { PackageOfferingsProvider } from "@/components/providers/PackageOfferingsProvider";
import { PortfolioProvider } from "@/components/providers/PortfolioProvider";

export function WebsiteDataProviders({ children }: { children: React.ReactNode }) {
  return (
    <PackageOfferingsProvider>
      <PortfolioProvider>{children}</PortfolioProvider>
    </PackageOfferingsProvider>
  );
}
