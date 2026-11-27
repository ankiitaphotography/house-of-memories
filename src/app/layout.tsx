import type { Metadata } from "next";
import { Cormorant_Garamond, Plus_Jakarta_Sans } from "next/font/google";
import { NavigationLoader } from "@/components/common/NavigationLoader";
import { AuthProvider } from "@/components/providers/AuthProvider";
import { FeedbackProvider } from "@/components/providers/FeedbackProvider";
import { ThemeRegistry } from "@/components/providers/ThemeRegistry";
import "./globals.css";

const jakarta = Plus_Jakarta_Sans({
  subsets: ["latin"],
  variable: "--font-jakarta",
  weight: ["400", "500", "600", "700", "800"],
});

const cormorant = Cormorant_Garamond({
  subsets: ["latin"],
  variable: "--font-serif",
  weight: ["400", "500", "600", "700"],
});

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
    <html lang="en" className={`${jakarta.variable} ${cormorant.variable}`}>
      <body>
        <ThemeRegistry>
          <AuthProvider>
            <FeedbackProvider>
              <NavigationLoader />
              {children}
            </FeedbackProvider>
          </AuthProvider>
        </ThemeRegistry>
      </body>
    </html>
  );
}
