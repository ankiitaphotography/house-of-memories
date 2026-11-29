import type { Metadata } from "next";
import { NavigationLoader } from "@/components/common/NavigationLoader";
import { AuthProvider } from "@/components/providers/AuthProvider";
import { FeedbackProvider } from "@/components/providers/FeedbackProvider";
import { ThemeRegistry } from "@/components/providers/ThemeRegistry";
import { WebsiteDataProviders } from "@/components/providers/WebsiteDataProviders";
import "./globals.css";

export const metadata: Metadata = {
  title: "House of Memories",
  description: "Stories that stay forever. Wedding, family, and portrait photography by House of Memories.",
};

export const viewport = {
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          href="https://fonts.googleapis.com/css2?family=Cormorant+Garamond:wght@400;500;600;700&family=Plus+Jakarta+Sans:wght@400;500;600;700;800&display=swap"
          rel="stylesheet"
        />
      </head>
      <body>
        <ThemeRegistry>
          <AuthProvider>
            <FeedbackProvider>
              <WebsiteDataProviders>
                <NavigationLoader />
                {children}
              </WebsiteDataProviders>
            </FeedbackProvider>
          </AuthProvider>
        </ThemeRegistry>
      </body>
    </html>
  );
}
