"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";

/** Booking Catalog removed — packages now live under Website Events. */
export default function ServicesRedirectPage() {
  const router = useRouter();
  useEffect(() => {
    router.replace("/offerings");
  }, [router]);
  return null;
}
