// app/layout.tsx
import "./globals.css";
import { Inter } from "next/font/google";
import Sidebar from "../components/Sidebar"; // Import the sidebar component
import { AppContextProvider } from "../context/ContextProvider"; // Import the provider
import { SupabaseAuthProvider } from "@/components/SupabaseAuthProvider";
import TawkTo from "@/components/TawkTo";
import CookieConsentBanner from "@/components/CookieConsentBanner";
const inter = Inter({ subsets: ["latin"] });
import { Toaster } from "@/components/ui/toaster"
import { PostHogProvider } from './providers'
import Script from 'next/script'

export const metadata = {
  title: "Direct Studio",
  description: "Create professional tutorial videos with AI-powered cursor tracking, automatic slide generation, and smart editing tools. Turn screen recordings into engaging educational content.",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html className="h-screen bg-white" lang="en">
      <body className={`${inter.className}`}>
        {/* Preload Calendly script for faster dialog opening */}
        <Script
          src="https://assets.calendly.com/assets/external/widget.js"
          strategy="lazyOnload"
        />

        <AppContextProvider>

          <SupabaseAuthProvider>
            {process.env.NODE_ENV !== 'development' ? (
              <PostHogProvider>
                {children}
              </PostHogProvider>
            ) : (
              children
            )}
          </SupabaseAuthProvider>
          <Toaster />
          <CookieConsentBanner />
          {process.env.NODE_ENV !== 'development' && <TawkTo />}
        </AppContextProvider>
      </body>
    </html>
  );
}
