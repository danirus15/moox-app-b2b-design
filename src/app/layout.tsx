import type { Metadata, Viewport } from "next";
import { Poppins } from "next/font/google";
import { Suspense } from "react";
import "./globals.css";
import BottomNav from "@/components/BottomNav";
import { ThemeProvider } from "@/components/ThemeProvider";
import { DeviceProvider } from "@/components/DeviceProvider";
import ServiceWorkerRegister from "@/components/ServiceWorkerRegister";
import PageNav from "@/components/PageNav";

const themeScript = `(function(){try{var t=localStorage.getItem('theme');if(t==='dark'){document.documentElement.classList.add('dark');}}catch(e){}})();`;

const poppins = Poppins({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700", "800"],
  variable: "--font-poppins",
});

export const metadata: Metadata = {
  title: "MOO — Kacamatamoo",
  description:
    "Smart glasses that combine elegant style, real-time navigation, and an AI assistant.",
  applicationName: "MOO",
  manifest: "/manifest.webmanifest",
  appleWebApp: {
    capable: true,
    statusBarStyle: "black-translucent",
    title: "MOO",
  },
  // Favicon + apple-touch-icon come from src/app/icon.png and src/app/apple-icon.png
  // (Next file conventions); PWA icons are defined in manifest.ts.
};

export const viewport: Viewport = {
  viewportFit: "cover",
  themeColor: "#ffffff",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={`${poppins.variable} h-full antialiased`} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
      </head>
      <body className="font-sans sm:bg-neutral-200 sm:dark:bg-neutral-950">
        <ServiceWorkerRegister />
        <Suspense fallback={null}>
          <PageNav />
        </Suspense>
        {/* App screen — full-screen on mobile, centered mobile-width column on larger screens */}
        <ThemeProvider>
          <div className="relative mx-auto h-screen w-full max-w-[402px] overflow-hidden bg-card">
            <div className="no-scrollbar absolute inset-0 overflow-y-auto overflow-x-hidden">
              <DeviceProvider>{children}</DeviceProvider>
            </div>
            <BottomNav />
          </div>
        </ThemeProvider>
      </body>
    </html>
  );
}
