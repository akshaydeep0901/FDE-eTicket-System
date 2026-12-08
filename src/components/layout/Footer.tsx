import Link from "next/link";
import { Ticket } from "lucide-react";

export function Footer() {
  return (
    <footer className="no-print border-t border-slate-200 bg-white">
      <div className="mx-auto flex max-w-7xl flex-col gap-4 px-4 py-8 text-sm text-slate-600 sm:flex-row sm:items-center sm:justify-between sm:px-6 lg:px-8">
        <div className="flex items-center gap-2 font-semibold text-slate-900">
          <Ticket className="h-4 w-4 text-indigo-700" aria-hidden="true" />
          <span>TicketMint</span>
          <span className="font-normal text-slate-500">
            &mdash; Event &amp; Numbered-Draw E-Ticketing
          </span>
        </div>
        <div className="flex flex-wrap items-center gap-6">
          <Link href="/" className="hover:text-slate-900">
            Catalogue
          </Link>
          <Link href="/orders" className="hover:text-slate-900">
            My Orders
          </Link>
          <Link href="/login" className="hover:text-slate-900">
            Sign in
          </Link>
          <span className="text-xs text-slate-600">Backend-ready REST contracts + MSW</span>
        </div>
      </div>
    </footer>
  );
}
