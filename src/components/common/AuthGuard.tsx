"use client";

import { useEffect } from "react";
import { usePathname, useRouter } from "next/navigation";
import { AppSplash } from "@/components/common/AppSplash";
import { useAuth } from "@/components/providers/AuthProvider";

export function AuthGuard({ children }: { children: React.ReactNode }) {
  const { user, ready } = useAuth();
  const router = useRouter();
  const pathname = usePathname();

  useEffect(() => {
    if (ready && !user) {
      router.replace("/login");
    }
  }, [ready, user, router, pathname]);

  if (!ready || !user) {
    return <AppSplash />;
  }

  return children;
}
