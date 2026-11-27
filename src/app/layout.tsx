import type { Metadata, Viewport } from "next";
import "./globals.css";
import { Toaster } from "@/components/ui/toaster";
import { ThemeProvider } from "next-themes";

export const metadata: Metadata = {
  title: "VOW & VISION — Luxury Wedding & Event Planning | Every Moment, Beautifully Planned.",
  description:
    "VOW & VISION is a luxury wedding and event planning house crafting destination weddings, corporate galas and private celebrations across South Asia and beyond.",
  keywords: [
    "luxury wedding planner",
    "destination wedding",
    "event management",
    "corporate events",
    "wedding Bangladesh",
    "VOW & VISION",
  ],
  icons: { icon: "/logo.svg" },
  openGraph: {
    title: "VOW & VISION — Luxury Wedding & Event Planning",
    description: "Every Moment, Beautifully Planned.",
    siteName: "VOW & VISION",
    type: "website",
  },
};

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#FBF8F2" },
    { media: "(prefers-color-scheme: dark)", color: "#14100C" },
  ],
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body className="antialiased bg-background text-foreground min-h-screen" suppressHydrationWarning>
        <ThemeProvider attribute="class" defaultTheme="light" enableSystem={false} disableTransitionOnChange>
          {children}
          <Toaster />
        </ThemeProvider>
      </body>
    </html>
  );
}
