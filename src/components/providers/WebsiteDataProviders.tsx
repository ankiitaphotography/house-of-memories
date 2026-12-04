"use client";

import { CategoriesProvider } from "@/components/providers/CategoriesProvider";
import { PackageOfferingsProvider } from "@/components/providers/PackageOfferingsProvider";
import { PortfolioProvider } from "@/components/providers/PortfolioProvider";

export function WebsiteDataProviders({ children }: { children: React.ReactNode }) {
  return (
    <PackageOfferingsProvider>
      <PortfolioProvider>
        <CategoriesProvider>{children}</CategoriesProvider>
      </PortfolioProvider>
    </PackageOfferingsProvider>
  );
}
