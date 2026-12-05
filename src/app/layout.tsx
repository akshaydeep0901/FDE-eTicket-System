import type { Metadata } from "next";
import type { ReactNode } from "react";
import { Footer } from "@/components/layout/Footer";
import { Navbar } from "@/components/layout/Navbar";
import { AppProviders } from "@/components/providers/AppProviders";
import { CartDrawer } from "@/features/cart/CartDrawer";
import "./globals.css";

export const metadata: Metadata = {
  title: {
    default: "TicketMint | Event & Numbered-Draw E-Tickets",
    template: "%s | TicketMint",
  },
  description:
    "Browse live events and numbered lucky draws, select your exact available ticket numbers, and manage your digital passes.",
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en" className="h-full antialiased">
      <body className="flex min-h-full flex-col bg-slate-50 text-slate-900">
        <AppProviders>
          <Navbar />
          <main id="main-content" tabIndex={-1} className="flex-1">
            {children}
          </main>
          <Footer />
          <CartDrawer />
        </AppProviders>
      </body>
    </html>
  );
}
