"use client";

import { CategoriesProvider } from "@/components/providers/CategoriesProvider";
import { PackageOfferingsProvider } from "@/components/providers/PackageOfferingsProvider";
import { PortfolioProvider } from "@/components/providers/PortfolioProvider";
import { WebsiteContentProvider } from "@/components/providers/WebsiteContentProvider";

export function WebsiteDataProviders({ children }: { children: React.ReactNode }) {
  return (
    <PackageOfferingsProvider>
      <PortfolioProvider>
        <WebsiteContentProvider>
          <CategoriesProvider>{children}</CategoriesProvider>
        </WebsiteContentProvider>
      </PortfolioProvider>
    </PackageOfferingsProvider>
  );
}
