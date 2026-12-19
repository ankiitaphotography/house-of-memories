"use client";

import { createContext, useCallback, useContext, useMemo } from "react";
import { websiteHomeContent as seed } from "@/data/website";
import { useDbDocument } from "@/hooks/useDbCollection";
import type { WebsiteHomeAbout, WebsiteHomeContent, WebsiteHomePackages, WebsiteHomeReview } from "@/types";

interface WebsiteContentContextValue {
  home: WebsiteHomeContent | null;
  ready: boolean;
  refresh: () => Promise<void>;
  updateHome: (patch: Partial<WebsiteHomeContent> | ((prev: WebsiteHomeContent) => WebsiteHomeContent)) => void;
  replaceHome: (next: WebsiteHomeContent) => void;
}

const WebsiteContentContext = createContext<WebsiteContentContextValue | undefined>(undefined);

function normalizeAbout(about: Partial<WebsiteHomeAbout> | undefined): WebsiteHomeAbout {
  return {
    ...seed.about,
    ...about,
    eyebrow: about?.eyebrow ?? seed.about.eyebrow,
    title: about?.title ?? seed.about.title,
    copy: about?.copy ?? seed.about.copy,
    button_label: about?.button_label ?? seed.about.button_label,
    button_url: about?.button_url ?? seed.about.button_url,
    image: about?.image ?? seed.about.image,
    still: about?.still ?? seed.about.still,
  };
}

function normalizePackages(section: Partial<WebsiteHomePackages> | undefined): WebsiteHomePackages {
  return {
    ...seed.packages,
    ...section,
    highlights: section?.highlights?.length ? section.highlights : seed.packages.highlights,
  };
}

function normalizeReviews(reviews: WebsiteHomeReview[] | undefined): WebsiteHomeReview[] {
  const source = reviews?.length ? reviews : seed.reviews;
  return source.map((item, index) => ({
    id: item.id ?? index + 1,
    name: item.name ?? "",
    event: item.event ?? "",
    quote: item.quote ?? "",
    rating: Math.min(5, Math.max(1, Number(item.rating) || 5)),
    active: item.active !== false,
  }));
}

function normalizeHome(data: WebsiteHomeContent): WebsiteHomeContent {
  return {
    ...seed,
    ...data,
    hero: { ...seed.hero, ...data.hero },
    services: data.services?.length
      ? data.services.map((service) => ({
          ...service,
          video_url: service.video_url ?? "",
        }))
      : seed.services,
    stories: data.stories?.length ? data.stories : seed.stories,
    about: normalizeAbout(data.about),
    contact: { ...seed.contact, ...data.contact },
    packages: normalizePackages(data.packages),
    reviews: normalizeReviews(data.reviews),
  };
}

export function WebsiteContentProvider({ children }: { children: React.ReactNode }) {
  const { data, ready, refresh, replace } = useDbDocument("website_home", seed);
  const home = useMemo(() => (ready && data !== null ? normalizeHome(data) : null), [data, ready]);

  const updateHome = useCallback(
    (patch: Partial<WebsiteHomeContent> | ((prev: WebsiteHomeContent) => WebsiteHomeContent)) => {
      replace((prev) => {
        const base = normalizeHome(prev);
        return normalizeHome(typeof patch === "function" ? patch(base) : { ...base, ...patch });
      });
    },
    [replace],
  );

  const replaceHome = useCallback(
    (next: WebsiteHomeContent) => {
      replace(normalizeHome(next));
    },
    [replace],
  );

  const value = useMemo(
    () => ({
      home,
      ready,
      refresh,
      updateHome,
      replaceHome,
    }),
    [home, ready, refresh, replaceHome, updateHome],
  );

  return <WebsiteContentContext.Provider value={value}>{children}</WebsiteContentContext.Provider>;
}

export function useWebsiteContent() {
  const ctx = useContext(WebsiteContentContext);
  if (!ctx) throw new Error("useWebsiteContent must be used within WebsiteContentProvider");
  return ctx;
}
